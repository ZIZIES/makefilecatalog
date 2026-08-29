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
	@command -v $(CC) >/dev/null 2>&1 || { \
	  echo "error: '$(CC)' not found in PATH"; \
	  echo "hint: set CROSS_COMPILE to your toolchain prefix, e.g."; \
	  echo "      make CROSS_COMPILE=arm-none-eabi-"; \
	  exit 1; }

$(ELF): $(OBJS)
	@mkdir -p $(@D)
	$(LD) $(ALL_LDFLAGS) -o $@ $(OBJS) $(LDLIBS)

# %.c.o / %.S.o keeps C and assembly objects from colliding on a shared stem.
$(OBJ_DIR)/%.c.o: $(SRC_DIR)/%.c
	@mkdir -p $(@D)
	$(CC) $(ALL_CPPFLAGS) $(ALL_CFLAGS) -c -o $@ $<

$(OBJ_DIR)/%.S.o: $(SRC_DIR)/%.S
	@mkdir -p $(@D)
	$(AS) $(ALL_CPPFLAGS) $(MCUFLAGS) -c -o $@ $<

%.bin: %.elf
	$(OBJCOPY) -O binary $< $@

%.hex: %.elf
	$(OBJCOPY) -O ihex $< $@

size: $(ELF)
	@$(SIZE) $(ELF)

disasm: $(ELF)
	@$(OBJDUMP) -d -S $(ELF)

print-%:
	@echo '$* = $($*)'

clean:
	$(RM) -r $(OUT_DIR)

distclean:
	$(RM) -r build

.PHONY: all toolchain-check size disasm clean distclean

-include $(DEPS)
