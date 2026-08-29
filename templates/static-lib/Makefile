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
	@mkdir -p $(@D)
	$(AR) $(ARFLAGS) $@ $?

$(OBJ_DIR)/lib/%.o: $(SRC_DIR)/%.c
	@mkdir -p $(@D)
	$(CC) $(CPPFLAGS) $(CFLAGS) -c -o $@ $<

$(OBJ_DIR)/test/%.o: $(TEST_DIR)/%.c
	@mkdir -p $(@D)
	$(CC) $(CPPFLAGS) $(CFLAGS) -c -o $@ $<

# -L/-l rather than naming the .a directly: same line works if you later
# swap in a shared build.
$(BIN_DIR)/%: $(OBJ_DIR)/test/%.o $(STATIC)
	@mkdir -p $(@D)
	$(CC) $(LDFLAGS) -o $@ $< -L$(LIB_DIR) -l$(LIB) $(LDLIBS)

check: $(TEST_BINS)
	@for t in $(TEST_BINS); do echo "== $$t"; ./$$t || exit 1; done

install: $(STATIC)
	$(INSTALL) -d $(DESTDIR)$(LIBDIR) $(DESTDIR)$(INCLUDEDIR)
	$(INSTALL) -m 0644 $(STATIC) $(DESTDIR)$(LIBDIR)/
	$(INSTALL) -m 0644 $(HEADERS) $(DESTDIR)$(INCLUDEDIR)/

uninstall:
	rm -f $(DESTDIR)$(LIBDIR)/lib$(LIB).a
	rm -f $(addprefix $(DESTDIR)$(INCLUDEDIR)/,$(notdir $(HEADERS)))

clean:
	$(RM) -r $(BUILD_DIR)

.PHONY: all lib check install uninstall clean

-include $(DEPS)
