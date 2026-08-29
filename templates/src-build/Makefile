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
	@mkdir -p $(@D)
	$(CC) $(LDFLAGS) -o $@ $(OBJS) $(LDLIBS)

# $(@D) is the directory part of the target, so nested sources just work.
$(OBJ_DIR)/%.o: $(SRC_DIR)/%.c
	@mkdir -p $(@D)
	$(CC) $(CPPFLAGS) $(CFLAGS) -c -o $@ $<

run: $(TARGET)
	@./$(TARGET)

# One directory holds every generated file, so clean is one rm.
clean:
	rm -rf $(BIN_DIR)

.PHONY: all run clean
