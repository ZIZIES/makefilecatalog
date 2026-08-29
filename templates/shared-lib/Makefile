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
	@mkdir -p $(@D)
	$(CC) $(SHARED_LDFLAGS) $(LDFLAGS) -o $@ $(OBJS) $(LDLIBS)

# Relative symlink targets, so the tree stays valid after it is moved or staged.
$(LIB_DIR)/$(SONAME): $(LIB_DIR)/$(REAL)
	ln -sf $(REAL) $@

$(LIB_DIR)/$(LINKER): $(LIB_DIR)/$(SONAME)
	ln -sf $(SONAME) $@

$(OBJ_DIR)/%.o: $(SRC_DIR)/%.c
	@mkdir -p $(@D)
	$(CC) $(CPPFLAGS) $(CFLAGS) -c -o $@ $<

$(DEMO_OBJ): $(TEST_DIR)/demo.c
	@mkdir -p $(@D)
	$(CC) $(CPPFLAGS) $(CFLAGS) -c -o $@ $<

# -L finds it at link time; -rpath finds it at run time, with no
# LD_LIBRARY_PATH / DYLD_LIBRARY_PATH babysitting from the caller.
$(DEMO): $(DEMO_OBJ) $(LIB_DIR)/$(LINKER)
	@mkdir -p $(@D)
	$(CC) $(LDFLAGS) -o $@ $(DEMO_OBJ) \
	      -L$(LIB_DIR) -l$(LIB) -Wl,-rpath,$(CURDIR)/$(LIB_DIR) $(LDLIBS)

run: $(DEMO)
	@$(DEMO)

install: $(TARGETS)
	$(INSTALL) -d $(DESTDIR)$(LIBDIR) $(DESTDIR)$(INCLUDEDIR)
	$(INSTALL) -m 0755 $(LIB_DIR)/$(REAL) $(DESTDIR)$(LIBDIR)/
	ln -sf $(REAL) $(DESTDIR)$(LIBDIR)/$(SONAME)
	ln -sf $(SONAME) $(DESTDIR)$(LIBDIR)/$(LINKER)
	$(INSTALL) -m 0644 $(HEADERS) $(DESTDIR)$(INCLUDEDIR)/

uninstall:
	rm -f $(DESTDIR)$(LIBDIR)/$(REAL) $(DESTDIR)$(LIBDIR)/$(SONAME) $(DESTDIR)$(LIBDIR)/$(LINKER)
	rm -f $(addprefix $(DESTDIR)$(INCLUDEDIR)/,$(notdir $(HEADERS)))

clean:
	$(RM) -r $(BUILD_DIR)

.PHONY: all lib run install uninstall clean

-include $(DEPS)
