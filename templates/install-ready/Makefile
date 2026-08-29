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
	@mkdir -p $(@D)
	$(CC) $(LDFLAGS) -o $@ $(OBJS) $(LDLIBS)

$(OBJ_DIR)/%.o: $(SRC_DIR)/%.c
	@mkdir -p $(@D)
	$(CC) $(CPPFLAGS) $(CFLAGS) -c -o $@ $<

install: $(TARGET)
	$(INSTALL) -d $(DESTDIR)$(BINDIR)
	$(INSTALL_PROGRAM) $(TARGET) $(DESTDIR)$(BINDIR)/$(PACKAGE)
ifneq ($(wildcard $(MANPAGE)),)
	$(INSTALL) -d $(DESTDIR)$(MANDIR)
	$(INSTALL_DATA) $(MANPAGE) $(DESTDIR)$(MANDIR)/$(notdir $(MANPAGE))
endif

uninstall:
	rm -f $(DESTDIR)$(BINDIR)/$(PACKAGE)
	rm -f $(DESTDIR)$(MANDIR)/$(notdir $(MANPAGE))

# Ship the sources, not the build tree. Everything lands in one top-level
# directory so tar xf does not vomit files into the user's cwd.
dist: distclean-tmp
	mkdir -p $(DISTNAME)
	cp -R $(DISTFILES) $(DISTNAME)/
	tar czf $(DISTNAME).tar.gz $(DISTNAME)
	rm -rf $(DISTNAME)
	@echo "built $(DISTNAME).tar.gz"

distclean-tmp:
	rm -rf $(DISTNAME) $(DISTNAME).tar.gz

clean:
	rm -rf $(BIN_DIR)

distclean: clean distclean-tmp

.PHONY: all install uninstall dist distclean-tmp clean distclean
