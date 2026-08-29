# Single source of truth for every Makefile in the catalog.
# Recipe lines are written with the literal token <TAB> and expanded on write,
# so no editor or heredoc can silently turn a tab into spaces.

MAKEFILES = {}

MAKEFILES["minimal"] = r'''
# Minimal - one translation unit, one binary.
# Layout:  main.c  ->  ./main

CC     = cc
CFLAGS = -std=c11 -Wall -Wextra -O2
TARGET = main

all: $(TARGET)

$(TARGET): main.c
<TAB>$(CC) $(CFLAGS) -o $@ main.c

run: $(TARGET)
<TAB>./$(TARGET)

clean:
<TAB>rm -f $(TARGET)

.PHONY: all run clean
'''

MAKEFILES["auto-discover"] = r'''
# Auto-discover - every .c in THIS directory, binary named after the directory.
# Layout:  foo/{main.c,parse.c,util.c}  ->  foo/foo

CC     := cc
CFLAGS := -std=c11 -Wall -Wextra -O2
LDLIBS :=

# CURDIR is set by make itself; notdir turns /home/you/foo into foo.
TARGET := $(notdir $(CURDIR))

# wildcard is NOT recursive - that is the point of this template.
SRCS := $(wildcard *.c)
OBJS := $(SRCS:.c=.o)

# Header changes are caught by hand here: every object depends on every header.
HDRS := $(wildcard *.h)

all: $(TARGET)

$(TARGET): $(OBJS)
<TAB>$(CC) $(CFLAGS) -o $@ $(OBJS) $(LDLIBS)

%.o: %.c $(HDRS)
<TAB>$(CC) $(CFLAGS) -c -o $@ $<

run: $(TARGET)
<TAB>./$(TARGET)

clean:
<TAB>rm -f $(OBJS) $(TARGET)

.PHONY: all run clean
'''

MAKEFILES["src-build"] = r'''
# src/build layout - sources in src/, everything generated under build/.
# Layout:
#   src/main.c  src/net/socket.c  include/app.h
#   build/obj/main.o  build/obj/net/socket.o  build/app

CC       := cc
CPPFLAGS := -Iinclude
CFLAGS   := -std=c11 -Wall -Wextra -O2
LDFLAGS  :=
LDLIBS   :=

SRC_DIR := src
BIN_DIR := build
OBJ_DIR := $(BIN_DIR)/obj
TARGET  := $(BIN_DIR)/app

# Recurse into src/ so subdirectories come along for the ride.
SRCS := $(shell find $(SRC_DIR) -name '*.c')

# src/net/socket.c -> build/obj/net/socket.o : the object tree mirrors src/.
OBJS := $(patsubst $(SRC_DIR)/%.c,$(OBJ_DIR)/%.o,$(SRCS))

all: $(TARGET)

$(TARGET): $(OBJS)
<TAB>@mkdir -p $(@D)
<TAB>$(CC) $(LDFLAGS) -o $@ $(OBJS) $(LDLIBS)

# $(@D) is the directory part of the target, so nested sources just work.
$(OBJ_DIR)/%.o: $(SRC_DIR)/%.c
<TAB>@mkdir -p $(@D)
<TAB>$(CC) $(CPPFLAGS) $(CFLAGS) -c -o $@ $<

run: $(TARGET)
<TAB>@./$(TARGET)

# One directory holds every generated file, so clean is one rm.
clean:
<TAB>rm -rf $(BIN_DIR)

.PHONY: all run clean
'''

MAKEFILES["install-ready"] = r'''
# Install-ready - the src/build layout plus packaging targets.
#   make
#   make install                       # -> /usr/local/bin/myapp
#   make install PREFIX=$(HOME)/.local # -> ~/.local/bin/myapp
#   make install DESTDIR=/tmp/stage    # staged install, for package builds
#   make dist                          # -> myapp-0.1.0.tar.gz

PACKAGE := myapp
VERSION := 0.1.0

CC       := cc
CPPFLAGS := -Iinclude -DPACKAGE_VERSION=\"$(VERSION)\"
CFLAGS   := -std=c11 -Wall -Wextra -O2
LDFLAGS  :=
LDLIBS   :=

# GNU-style install paths. All of them are overridable, and DESTDIR is
# prefixed at use time only - it must never be baked into the binary.
PREFIX  ?= /usr/local
BINDIR  ?= $(PREFIX)/bin
DATADIR ?= $(PREFIX)/share
MANDIR  ?= $(DATADIR)/man/man1
DESTDIR ?=

INSTALL         ?= install
INSTALL_PROGRAM ?= $(INSTALL) -m 0755
INSTALL_DATA    ?= $(INSTALL) -m 0644

SRC_DIR := src
BIN_DIR := build
OBJ_DIR := $(BIN_DIR)/obj
TARGET  := $(BIN_DIR)/$(PACKAGE)
MANPAGE := doc/$(PACKAGE).1

SRCS := $(shell find $(SRC_DIR) -name '*.c')
OBJS := $(patsubst $(SRC_DIR)/%.c,$(OBJ_DIR)/%.o,$(SRCS))

DISTNAME  := $(PACKAGE)-$(VERSION)
DISTFILES := Makefile README.md LICENSE $(SRC_DIR) include doc

all: $(TARGET)

$(TARGET): $(OBJS)
<TAB>@mkdir -p $(@D)
<TAB>$(CC) $(LDFLAGS) -o $@ $(OBJS) $(LDLIBS)

$(OBJ_DIR)/%.o: $(SRC_DIR)/%.c
<TAB>@mkdir -p $(@D)
<TAB>$(CC) $(CPPFLAGS) $(CFLAGS) -c -o $@ $<

install: $(TARGET)
<TAB>$(INSTALL) -d $(DESTDIR)$(BINDIR)
<TAB>$(INSTALL_PROGRAM) $(TARGET) $(DESTDIR)$(BINDIR)/$(PACKAGE)
ifneq ($(wildcard $(MANPAGE)),)
<TAB>$(INSTALL) -d $(DESTDIR)$(MANDIR)
<TAB>$(INSTALL_DATA) $(MANPAGE) $(DESTDIR)$(MANDIR)/$(notdir $(MANPAGE))
endif

uninstall:
<TAB>rm -f $(DESTDIR)$(BINDIR)/$(PACKAGE)
<TAB>rm -f $(DESTDIR)$(MANDIR)/$(notdir $(MANPAGE))

# Ship the sources, not the build tree. Everything lands in one top-level
# directory so tar xf does not vomit files into the user's cwd.
dist: distclean-tmp
<TAB>mkdir -p $(DISTNAME)
<TAB>cp -R $(DISTFILES) $(DISTNAME)/
<TAB>tar czf $(DISTNAME).tar.gz $(DISTNAME)
<TAB>rm -rf $(DISTNAME)
<TAB>@echo "built $(DISTNAME).tar.gz"

distclean-tmp:
<TAB>rm -rf $(DISTNAME) $(DISTNAME).tar.gz

clean:
<TAB>rm -rf $(BIN_DIR)

distclean: clean distclean-tmp

.PHONY: all install uninstall dist distclean-tmp clean distclean
'''

MAKEFILES["builder"] = r'''
# The Builder - configurable, dependency-tracked, override-friendly.
#   make                              # release
#   make BUILD=debug                  # -O0 -g3 + ASan/UBSan
#   make CC=clang                     # different compiler
#   make CFLAGS=-O3 LDLIBS=-lm        # your flags win, profile flags stay
#   make print-ALL_CFLAGS             # see what actually gets passed

TARGET  := app
SRC_DIR := src
INC_DIR := include
BUILD   ?= release

# The four knobs a caller is allowed to touch. Left empty on purpose: the
# template never *replaces* them, only appends its own flags in front.
CC       ?= cc
CPPFLAGS ?=
CFLAGS   ?=
LDFLAGS  ?=
LDLIBS   ?=

STD      := -std=c11
WARNINGS := -Wall -Wextra -Wpedantic -Wshadow -Wcast-align -Wstrict-prototypes \
            -Wmissing-prototypes -Wpointer-arith

ifeq ($(BUILD),debug)
  PROFILE_CPPFLAGS := -DDEBUG
  PROFILE_CFLAGS   := -O0 -g3 -fno-omit-frame-pointer -fsanitize=address,undefined
  PROFILE_LDFLAGS  := -fsanitize=address,undefined
else ifeq ($(BUILD),release)
  PROFILE_CPPFLAGS := -DNDEBUG
  PROFILE_CFLAGS   := -O2 -g
  PROFILE_LDFLAGS  :=
else
  $(error BUILD must be 'debug' or 'release', got '$(BUILD)')
endif

# Each config gets its own tree, so switching BUILD never mixes object files
# compiled with different flags. No rebuild needed when you switch back.
OUT_DIR := build/$(BUILD)
OBJ_DIR := $(OUT_DIR)/obj
BIN     := $(OUT_DIR)/$(TARGET)

# -MMD -MP writes a .d file next to each .o listing the headers it read.
# -MP adds a phony target for each header so a deleted header is not a
# hard error, it is just a rebuild.
DEPFLAGS := -MMD -MP

# User flags come LAST so they override the profile rather than the reverse.
ALL_CPPFLAGS := -I$(INC_DIR) $(DEPFLAGS) $(PROFILE_CPPFLAGS) $(CPPFLAGS)
ALL_CFLAGS   := $(STD) $(WARNINGS) $(PROFILE_CFLAGS) $(CFLAGS)
ALL_LDFLAGS  := $(PROFILE_LDFLAGS) $(LDFLAGS)

SRCS := $(shell find $(SRC_DIR) -name '*.c')
OBJS := $(patsubst $(SRC_DIR)/%.c,$(OBJ_DIR)/%.o,$(SRCS))
DEPS := $(OBJS:.o=.d)

all: $(BIN)

$(BIN): $(OBJS)
<TAB>@mkdir -p $(@D)
<TAB>$(CC) $(ALL_LDFLAGS) -o $@ $(OBJS) $(LDLIBS)

$(OBJ_DIR)/%.o: $(SRC_DIR)/%.c
<TAB>@mkdir -p $(@D)
<TAB>$(CC) $(ALL_CPPFLAGS) $(ALL_CFLAGS) -c -o $@ $<

run: $(BIN)
<TAB>@$(BIN) $(ARGS)

# Ask the Makefile what it thinks a variable is: make print-OBJS
print-%:
<TAB>@echo '$* = $($*)'

clean:
<TAB>$(RM) -r $(OUT_DIR)

distclean:
<TAB>$(RM) -r build

.PHONY: all run clean distclean

# Last line on purpose. The leading - means "no error on first build, when
# no .d files exist yet". Every rebuild after that is header-accurate.
-include $(DEPS)
'''

MAKEFILES["static-lib"] = r'''
# Static library - libfoo.a from src/, plus example programs from test/.
# Layout:
#   include/foo.h  src/foo.c  src/vec.c  test/demo.c
#   build/lib/libfoo.a  build/bin/demo

LIB := foo

SRC_DIR   := src
INC_DIR   := include
TEST_DIR  := test
BUILD_DIR := build
OBJ_DIR   := $(BUILD_DIR)/obj
LIB_DIR   := $(BUILD_DIR)/lib
BIN_DIR   := $(BUILD_DIR)/bin

STATIC := $(LIB_DIR)/lib$(LIB).a

CC       ?= cc
AR       ?= ar
# make's default ARFLAGS is 'rv'. 'rcs' = replace, create quietly, index.
ARFLAGS  := rcs
CPPFLAGS := -I$(INC_DIR) -MMD -MP
CFLAGS   := -std=c11 -Wall -Wextra -O2
LDFLAGS  :=
LDLIBS   :=

PREFIX     ?= /usr/local
LIBDIR     ?= $(PREFIX)/lib
INCLUDEDIR ?= $(PREFIX)/include
DESTDIR    ?=
INSTALL    ?= install

LIB_SRCS := $(wildcard $(SRC_DIR)/*.c)
LIB_OBJS := $(patsubst $(SRC_DIR)/%.c,$(OBJ_DIR)/lib/%.o,$(LIB_SRCS))

TEST_SRCS := $(wildcard $(TEST_DIR)/*.c)
TEST_OBJS := $(patsubst $(TEST_DIR)/%.c,$(OBJ_DIR)/test/%.o,$(TEST_SRCS))
TEST_BINS := $(patsubst $(TEST_DIR)/%.c,$(BIN_DIR)/%,$(TEST_SRCS))

HEADERS := $(wildcard $(INC_DIR)/*.h)
DEPS    := $(LIB_OBJS:.o=.d) $(TEST_OBJS:.o=.d)

# Without this, make treats the test objects as intermediate files of a
# pattern-rule chain and deletes them after linking - so 'make check' would
# recompile them every single time.
.SECONDARY: $(TEST_OBJS)

all: $(STATIC) $(TEST_BINS)

lib: $(STATIC)

# $? is only the prerequisites newer than the target, so ar updates the
# members that actually changed instead of rewriting the whole archive.
$(STATIC): $(LIB_OBJS)
<TAB>@mkdir -p $(@D)
<TAB>$(AR) $(ARFLAGS) $@ $?

$(OBJ_DIR)/lib/%.o: $(SRC_DIR)/%.c
<TAB>@mkdir -p $(@D)
<TAB>$(CC) $(CPPFLAGS) $(CFLAGS) -c -o $@ $<

$(OBJ_DIR)/test/%.o: $(TEST_DIR)/%.c
<TAB>@mkdir -p $(@D)
<TAB>$(CC) $(CPPFLAGS) $(CFLAGS) -c -o $@ $<

# -L/-l rather than naming the .a directly: same line works if you later
# swap in a shared build.
$(BIN_DIR)/%: $(OBJ_DIR)/test/%.o $(STATIC)
<TAB>@mkdir -p $(@D)
<TAB>$(CC) $(LDFLAGS) -o $@ $< -L$(LIB_DIR) -l$(LIB) $(LDLIBS)

check: $(TEST_BINS)
<TAB>@for t in $(TEST_BINS); do echo "== $$t"; ./$$t || exit 1; done

install: $(STATIC)
<TAB>$(INSTALL) -d $(DESTDIR)$(LIBDIR) $(DESTDIR)$(INCLUDEDIR)
<TAB>$(INSTALL) -m 0644 $(STATIC) $(DESTDIR)$(LIBDIR)/
<TAB>$(INSTALL) -m 0644 $(HEADERS) $(DESTDIR)$(INCLUDEDIR)/

uninstall:
<TAB>rm -f $(DESTDIR)$(LIBDIR)/lib$(LIB).a
<TAB>rm -f $(addprefix $(DESTDIR)$(INCLUDEDIR)/,$(notdir $(HEADERS)))

clean:
<TAB>$(RM) -r $(BUILD_DIR)

.PHONY: all lib check install uninstall clean

-include $(DEPS)
'''

MAKEFILES["shared-lib"] = r'''
# Shared library - libfoo.so.1.0.0 with the usual three-name symlink chain.
#   build/lib/libfoo.so          -> libfoo.so.1  (linker name, -lfoo finds this)
#   build/lib/libfoo.so.1        -> libfoo.so.1.0.0  (soname, the loader uses this)
#   build/lib/libfoo.so.1.0.0                        (real file)
# Bump MAJOR on an ABI break, MINOR on additive changes, PATCH on fixes.

LIB   := foo
MAJOR := 1
MINOR := 0
PATCH := 0
VERSION := $(MAJOR).$(MINOR).$(PATCH)

SRC_DIR   := src
INC_DIR   := include
TEST_DIR  := test
BUILD_DIR := build
OBJ_DIR   := $(BUILD_DIR)/obj
LIB_DIR   := $(BUILD_DIR)/lib
BIN_DIR   := $(BUILD_DIR)/bin

CC       ?= cc
# -fPIC is not optional: shared code gets mapped at an arbitrary address.
CPPFLAGS := -I$(INC_DIR) -MMD -MP
CFLAGS   := -std=c11 -Wall -Wextra -O2 -fPIC -fvisibility=hidden
LDFLAGS  :=
LDLIBS   :=

UNAME_S := $(shell uname -s)
ifeq ($(UNAME_S),Darwin)
  REAL   := lib$(LIB).$(VERSION).dylib
  SONAME := lib$(LIB).$(MAJOR).dylib
  LINKER := lib$(LIB).dylib
  # @rpath, not a bare name: dyld only consults the consumer's -rpath when
  # the install_name is @rpath-relative. Bare names are searched for literally.
  SHARED_LDFLAGS := -dynamiclib -install_name @rpath/$(SONAME) \
                    -compatibility_version $(MAJOR).0 -current_version $(VERSION)
else
  REAL   := lib$(LIB).so.$(VERSION)
  SONAME := lib$(LIB).so.$(MAJOR)
  LINKER := lib$(LIB).so
  SHARED_LDFLAGS := -shared -Wl,-soname,$(SONAME)
endif

PREFIX     ?= /usr/local
LIBDIR     ?= $(PREFIX)/lib
INCLUDEDIR ?= $(PREFIX)/include
DESTDIR    ?=
INSTALL    ?= install

SRCS := $(wildcard $(SRC_DIR)/*.c)
OBJS := $(patsubst $(SRC_DIR)/%.c,$(OBJ_DIR)/%.o,$(SRCS))
HEADERS := $(wildcard $(INC_DIR)/*.h)
DEPS := $(OBJS:.o=.d)

TARGETS := $(LIB_DIR)/$(REAL) $(LIB_DIR)/$(SONAME) $(LIB_DIR)/$(LINKER)
DEMO     := $(BIN_DIR)/demo
DEMO_OBJ := $(OBJ_DIR)/test/demo.o
DEPS     += $(DEMO_OBJ:.o=.d)

all: $(TARGETS) $(DEMO)

lib: $(TARGETS)

$(LIB_DIR)/$(REAL): $(OBJS)
<TAB>@mkdir -p $(@D)
<TAB>$(CC) $(SHARED_LDFLAGS) $(LDFLAGS) -o $@ $(OBJS) $(LDLIBS)

# Relative symlink targets, so the tree stays valid after it is moved or staged.
$(LIB_DIR)/$(SONAME): $(LIB_DIR)/$(REAL)
<TAB>ln -sf $(REAL) $@

$(LIB_DIR)/$(LINKER): $(LIB_DIR)/$(SONAME)
<TAB>ln -sf $(SONAME) $@

$(OBJ_DIR)/%.o: $(SRC_DIR)/%.c
<TAB>@mkdir -p $(@D)
<TAB>$(CC) $(CPPFLAGS) $(CFLAGS) -c -o $@ $<

$(DEMO_OBJ): $(TEST_DIR)/demo.c
<TAB>@mkdir -p $(@D)
<TAB>$(CC) $(CPPFLAGS) $(CFLAGS) -c -o $@ $<

# -L finds it at link time; -rpath finds it at run time, with no
# LD_LIBRARY_PATH / DYLD_LIBRARY_PATH babysitting from the caller.
$(DEMO): $(DEMO_OBJ) $(LIB_DIR)/$(LINKER)
<TAB>@mkdir -p $(@D)
<TAB>$(CC) $(LDFLAGS) -o $@ $(DEMO_OBJ) \
<TAB>      -L$(LIB_DIR) -l$(LIB) -Wl,-rpath,$(CURDIR)/$(LIB_DIR) $(LDLIBS)

run: $(DEMO)
<TAB>@$(DEMO)

install: $(TARGETS)
<TAB>$(INSTALL) -d $(DESTDIR)$(LIBDIR) $(DESTDIR)$(INCLUDEDIR)
<TAB>$(INSTALL) -m 0755 $(LIB_DIR)/$(REAL) $(DESTDIR)$(LIBDIR)/
<TAB>ln -sf $(REAL) $(DESTDIR)$(LIBDIR)/$(SONAME)
<TAB>ln -sf $(SONAME) $(DESTDIR)$(LIBDIR)/$(LINKER)
<TAB>$(INSTALL) -m 0644 $(HEADERS) $(DESTDIR)$(INCLUDEDIR)/

uninstall:
<TAB>rm -f $(DESTDIR)$(LIBDIR)/$(REAL) $(DESTDIR)$(LIBDIR)/$(SONAME) $(DESTDIR)$(LIBDIR)/$(LINKER)
<TAB>rm -f $(addprefix $(DESTDIR)$(INCLUDEDIR)/,$(notdir $(HEADERS)))

clean:
<TAB>$(RM) -r $(BUILD_DIR)

.PHONY: all lib run install uninstall clean

-include $(DEPS)
'''

MAKEFILES["cross-compile"] = r'''
# Cross-compile - kernel-style CROSS_COMPILE prefix. Every tool name is
# derived from one variable, so one flag retargets the whole build.
#   make                                          # host build
#   make CROSS_COMPILE=aarch64-linux-gnu-         # cross to arm64 linux
#   make CROSS_COMPILE=arm-none-eabi- \
#        MCUFLAGS='-mcpu=cortex-m4 -mthumb' \
#        LDSCRIPT=board.ld                        # bare metal, emits .bin/.hex

TARGET := firmware

# Empty prefix = the host toolchain, so this Makefile still builds natively.
CROSS_COMPILE ?=

CC      := $(CROSS_COMPILE)gcc
CXX     := $(CROSS_COMPILE)g++
AS      := $(CROSS_COMPILE)gcc -x assembler-with-cpp
AR      := $(CROSS_COMPILE)ar
LD      := $(CROSS_COMPILE)gcc
OBJCOPY := $(CROSS_COMPILE)objcopy
OBJDUMP := $(CROSS_COMPILE)objdump
SIZE    := $(CROSS_COMPILE)size
STRIP   := $(CROSS_COMPILE)strip

# Target-machine flags. They must be identical at compile AND link time or
# the linker will pick the wrong multilib and fail with confusing errors.
MCUFLAGS ?=

SRC_DIR := src
INC_DIR := include
OUT_DIR := build/$(if $(CROSS_COMPILE),$(CROSS_COMPILE:%-=%),host)
OBJ_DIR := $(OUT_DIR)/obj
ELF     := $(OUT_DIR)/$(TARGET).elf

CPPFLAGS ?=
CFLAGS   ?=
LDFLAGS  ?=
LDLIBS   ?=

ALL_CPPFLAGS := -I$(INC_DIR) -MMD -MP $(CPPFLAGS)
ALL_CFLAGS   := -std=c11 -Wall -Wextra -O2 -g $(MCUFLAGS) \
                -ffunction-sections -fdata-sections $(CFLAGS)
# --gc-sections and -Map are GNU binutils features. Apple's ld has neither,
# so drop them when we are linking natively on macOS with no cross prefix.
GNU_LD_FLAGS := -Wl,--gc-sections -Wl,-Map=$(OUT_DIR)/$(TARGET).map
ifeq ($(CROSS_COMPILE),)
  ifeq ($(shell uname -s),Darwin)
    GNU_LD_FLAGS :=
  endif
endif

ALL_LDFLAGS  := $(MCUFLAGS) $(GNU_LD_FLAGS) $(LDFLAGS)

# Freestanding extras switch on only when you actually point at a linker script.
LDSCRIPT ?=
ifneq ($(LDSCRIPT),)
  ALL_LDFLAGS += -T$(LDSCRIPT) -nostartfiles
  ARTIFACTS := $(ELF) $(OUT_DIR)/$(TARGET).bin $(OUT_DIR)/$(TARGET).hex
else
  ARTIFACTS := $(ELF)
endif

SRCS := $(shell find $(SRC_DIR) -name '*.c' -o -name '*.S')
OBJS := $(patsubst $(SRC_DIR)/%,$(OBJ_DIR)/%.o,$(SRCS))
DEPS := $(OBJS:.o=.d)

all: toolchain-check $(ARTIFACTS) size

# Fail early and legibly instead of 300 lines into a broken build.
toolchain-check:
<TAB>@command -v $(CC) >/dev/null 2>&1 || { \
<TAB>  echo "error: '$(CC)' not found in PATH"; \
<TAB>  echo "hint: set CROSS_COMPILE to your toolchain prefix, e.g."; \
<TAB>  echo "      make CROSS_COMPILE=arm-none-eabi-"; \
<TAB>  exit 1; }

$(ELF): $(OBJS)
<TAB>@mkdir -p $(@D)
<TAB>$(LD) $(ALL_LDFLAGS) -o $@ $(OBJS) $(LDLIBS)

# %.c.o / %.S.o keeps C and assembly objects from colliding on a shared stem.
$(OBJ_DIR)/%.c.o: $(SRC_DIR)/%.c
<TAB>@mkdir -p $(@D)
<TAB>$(CC) $(ALL_CPPFLAGS) $(ALL_CFLAGS) -c -o $@ $<

$(OBJ_DIR)/%.S.o: $(SRC_DIR)/%.S
<TAB>@mkdir -p $(@D)
<TAB>$(AS) $(ALL_CPPFLAGS) $(MCUFLAGS) -c -o $@ $<

%.bin: %.elf
<TAB>$(OBJCOPY) -O binary $< $@

%.hex: %.elf
<TAB>$(OBJCOPY) -O ihex $< $@

size: $(ELF)
<TAB>@$(SIZE) $(ELF)

disasm: $(ELF)
<TAB>@$(OBJDUMP) -d -S $(ELF)

print-%:
<TAB>@echo '$* = $($*)'

clean:
<TAB>$(RM) -r $(OUT_DIR)

distclean:
<TAB>$(RM) -r build

.PHONY: all toolchain-check size disasm clean distclean

-include $(DEPS)
'''
