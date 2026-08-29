# Minimal - one translation unit, one binary.
# Layout:  main.c  ->  ./main

CC     = cc
CFLAGS = -std=c11 -Wall -Wextra -O2
TARGET = main

all: $(TARGET)

$(TARGET): main.c
	$(CC) $(CFLAGS) -o $@ main.c

run: $(TARGET)
	./$(TARGET)

clean:
	rm -f $(TARGET)

.PHONY: all run clean
