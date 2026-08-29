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
	@mkdir -p $(@D)
	$(CC) $(ALL_LDFLAGS) -o $@ $(OBJS) $(LDLIBS)

$(OBJ_DIR)/%.o: $(SRC_DIR)/%.c
	@mkdir -p $(@D)
	$(CC) $(ALL_CPPFLAGS) $(ALL_CFLAGS) -c -o $@ $<

run: $(BIN)
	@$(BIN) $(ARGS)

# Ask the Makefile what it thinks a variable is: make print-OBJS
print-%:
	@echo '$* = $($*)'

clean:
	$(RM) -r $(OUT_DIR)

distclean:
	$(RM) -r build

.PHONY: all run clean distclean

# Last line on purpose. The leading - means "no error on first build, when
# no .d files exist yet". Every rebuild after that is header-accurate.
-include $(DEPS)
