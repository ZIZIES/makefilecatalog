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
	$(CC) $(CFLAGS) -o $@ $(OBJS) $(LDLIBS)

%.o: %.c $(HDRS)
	$(CC) $(CFLAGS) -c -o $@ $<

run: $(TARGET)
	./$(TARGET)

clean:
	rm -f $(OBJS) $(TARGET)

.PHONY: all run clean
