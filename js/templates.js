// GENERATED - do not edit by hand.
// Source of truth: tools/mk_data.py (Makefiles) + tools/meta.py (catalog copy).
// Regenerate with:  python3 tools/gen.py
// Every Makefile here was built and run before being committed.

window.CATALOG = {
  tagOrder: ["beginner", "advanced", "single-file", "multi-file", "wildcard", "pattern-rules", "out-of-tree", "header-deps", "debug-release", "install", "packaging", "library", "versioning", "cross-compile", "embedded"],
  templates: [
{
  slug: "minimal",
  name: "Minimal",
  tagline: "One main.c, one binary, no ceremony.",
  tags: ["beginner", "single-file"],
  targets: ["all", "run", "clean"],
  usage: ["make", "make run", "make clean"],
  layout: "main.c\nMakefile",
  summary: "The smallest Makefile worth writing. It exists so you stop typing the same cc line over and over, and so -Wall is on by default instead of whenever you remember it. There is no dependency tracking here: edit a header and you must run make clean yourself. With one translation unit, that is a fair trade.",
  sections: [
    { title: "CC / CFLAGS as variables", body: "Recursive assignment (=) is fine at this size. Because they are variables and not literals, make CC=clang and make CFLAGS='-O0 -g' work from the command line with no extra plumbing - a command-line assignment beats the one in the file." },
    { title: "$(TARGET): main.c", body: "The rule reads as a sentence: main depends on main.c, and here is how to make one from the other. $@ is the target being built, so renaming TARGET does not require touching the recipe." },
    { title: "run", body: "A convenience target, not a build artifact. It depends on $(TARGET), so make run rebuilds first if the source changed - you can never accidentally run a stale binary." },
    { title: ".PHONY: all run clean", body: "all, run and clean name actions, not files. Without .PHONY, creating a file named clean in this directory would make 'make clean' report it is up to date and do nothing. This is the single most common bug in hand-written Makefiles." }
  ],
  useWhen: ["A single .c file: a scratch program, an exercise, a bug reproducer.", "You want -Wall -Wextra on by default without thinking about it.", "The whole build finishes faster than you can read the compiler output."],
  instead: [{ slug: "auto-discover", reason: "the moment you add a second .c file" }, { slug: "src-build", reason: "when you want the binary out of your source directory" }],
  lines: 19,
  bytes: 281,
  previewStart: 4,
  preview: String.raw`CC     = cc
CFLAGS = -std=c11 -Wall -Wextra -O2
TARGET = main

all: $(TARGET)

$(TARGET): main.c
	$(CC) $(CFLAGS) -o $@ main.c

run: $(TARGET)
	./$(TARGET)`,
  makefile: String.raw`# Minimal - one translation unit, one binary.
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
`
},
{
  slug: "auto-discover",
  name: "Auto-discover",
  tagline: "Globs every .c in the current directory; names the binary after the directory.",
  tags: ["beginner", "multi-file", "wildcard"],
  targets: ["all", "run", "clean"],
  usage: ["make", "make run", "make clean"],
  layout: "hexdump/\n  Makefile\n  main.c\n  parse.c\n  util.c\n  util.h\n  hexdump    <- built here",
  summary: "A flat directory of sources with no configuration to keep in sync: drop in a new .c file and it is part of the build. The binary is named after the directory, so the same Makefile can be copied between projects unchanged. Deliberately non-recursive - $(wildcard *.c) does not descend, which keeps the rule about what gets compiled trivially obvious.",
  sections: [
    { title: "TARGET := $(notdir $(CURDIR))", body: "CURDIR is set by make to the absolute path of the working directory; notdir keeps only the last component. Copy this Makefile into ~/src/hexdump and it builds hexdump. Simple assignment (:=) is expanded once, right here, rather than re-expanded at every use." },
    { title: "SRCS := $(wildcard *.c)", body: "wildcard runs at parse time and expands to the files that exist then. It is not recursive, and that is the point of this template. A file added after make started will not be seen until the next run - which is never a problem in practice." },
    { title: "OBJS := $(SRCS:.c=.o)", body: "A substitution reference: the terse form of $(patsubst %.c,%.o,$(SRCS)). Objects land next to their sources, which is exactly what makes this template so short and also what you will eventually outgrow." },
    { title: "%.o: %.c $(HDRS)", body: "The header dependency is the honest compromise here. Every object depends on every header, so touching any .h rebuilds everything - correct, just coarse. Real per-file header tracking is what The Builder's -MMD -MP does." },
    { title: "clean removes $(OBJS)", body: "Because objects are interleaved with sources, clean must name what it deletes. Never write rm -f *.o here in a template you will copy around - name the list." }
  ],
  useWhen: ["A flat pile of sources in one directory, no subdirectories.", "You add and remove files often and do not want to edit the Makefile each time.", "One Makefile you copy between small projects without editing it."],
  instead: [{ slug: "src-build", reason: "as soon as you want subdirectories or a clean source tree" }, { slug: "builder", reason: "when the all-headers-rebuild-everything rule starts costing real time" }],
  lines: 32,
  bytes: 720,
  previewStart: 8,
  preview: String.raw`# CURDIR is set by make itself; notdir turns /home/you/foo into foo.
TARGET := $(notdir $(CURDIR))

# wildcard is NOT recursive - that is the point of this template.
SRCS := $(wildcard *.c)
OBJS := $(SRCS:.c=.o)

# Header changes are caught by hand here: every object depends on every header.
HDRS := $(wildcard *.h)

all: $(TARGET)`,
  makefile: String.raw`# Auto-discover - every .c in THIS directory, binary named after the directory.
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
`
},
{
  slug: "src-build",
  name: "src/build layout",
  tagline: "Sources in src/, every generated file under build/, object tree mirrors the source tree.",
  tags: ["multi-file", "pattern-rules", "out-of-tree"],
  targets: ["all", "run", "clean"],
  usage: ["make", "make run", "make clean"],
  layout: "src/\n  main.c\n  net/socket.c\ninclude/\n  app.h\nbuild/\n  obj/\n    main.o\n    net/socket.o\n  app",
  summary: "The layout most C projects converge on. Sources are in src/, headers in include/, and nothing the compiler produces ever touches either one. The object tree mirrors src/ one-for-one, so src/net/socket.c always becomes build/obj/net/socket.o and two files named parse.c in different directories cannot collide.",
  sections: [
    { title: "SRCS := $(shell find $(SRC_DIR) -name '*.c')", body: "find, not wildcard, because wildcard cannot recurse. The cost is one subprocess per make invocation, which is nothing next to a compile. GNU make 4.x users can swap in $(shell find ...) for the portable-but-uglier nested-wildcard trick and lose nothing." },
    { title: "patsubst builds the mirrored object list", body: "$(patsubst $(SRC_DIR)/%.c,$(OBJ_DIR)/%.o,$(SRCS)) rewrites the src/ prefix to build/obj/ and .c to .o, and the % keeps whatever subdirectory path was in between. One line replaces a per-directory rule." },
    { title: "$(OBJ_DIR)/%.o: $(SRC_DIR)/%.c", body: "A static-looking pattern rule that matches at any depth, because % spans slashes. This one rule covers src/main.c and src/net/deep/thing.c identically." },
    { title: "@mkdir -p $(@D)", body: "$(@D) is the directory part of the target. Object directories are created on demand as part of the rule that needs them, so nothing has to predict the shape of the source tree in advance. The @ suppresses echoing the command." },
    { title: "CPPFLAGS vs CFLAGS", body: "Include paths and -D defines belong in CPPFLAGS; code generation and warnings belong in CFLAGS. Splitting them is not pedantry - it is what lets the link line use CFLAGS without dragging -I flags along, and it matches what every other build tool expects." },
    { title: "clean is one rm -rf", body: "The entire payoff of out-of-tree builds: every generated byte lives under build/, so clean cannot miss a file and cannot delete a source." }
  ],
  useWhen: ["More than a handful of files, or any source subdirectories.", "You want git status to stay readable (one line in .gitignore: build/).", "Two source files in different directories may share a name."],
  instead: [{ slug: "install-ready", reason: "when other people need to install it, not just build it" }, { slug: "builder", reason: "when you want debug and release side by side and real header tracking" }],
  lines: 41,
  bytes: 1021,
  previewStart: 20,
  preview: String.raw`# src/net/socket.c -> build/obj/net/socket.o : the object tree mirrors src/.
OBJS := $(patsubst $(SRC_DIR)/%.c,$(OBJ_DIR)/%.o,$(SRCS))

all: $(TARGET)

$(TARGET): $(OBJS)
	@mkdir -p $(@D)
	$(CC) $(LDFLAGS) -o $@ $(OBJS) $(LDLIBS)

# $(@D) is the directory part of the target, so nested sources just work.
$(OBJ_DIR)/%.o: $(SRC_DIR)/%.c
	@mkdir -p $(@D)`,
  makefile: String.raw`# src/build layout - sources in src/, everything generated under build/.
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
`
},
{
  slug: "install-ready",
  name: "Install-ready",
  tagline: "src/build plus install, uninstall and a dist tarball that respect PREFIX and DESTDIR.",
  tags: ["multi-file", "pattern-rules", "out-of-tree", "install", "packaging"],
  targets: ["all", "install", "uninstall", "dist", "clean", "distclean"],
  usage: ["make", "make install", "make install PREFIX=$HOME/.local", "make install DESTDIR=/tmp/stage", "make uninstall", "make dist"],
  layout: "src/main.c\ninclude/app.h\ndoc/myapp.1\nREADME.md  LICENSE\nbuild/myapp\n\n$(DESTDIR)$(PREFIX)/\n  bin/myapp\n  share/man/man1/myapp.1",
  summary: "The src/build layout with the packaging half filled in. It follows the GNU installation conventions closely enough that a distro packager can build it with no patches: PREFIX picks where the program thinks it lives, DESTDIR stages the install somewhere else without changing that answer, and dist produces a tarball of sources rather than of your build tree.",
  sections: [
    { title: "PREFIX ?= /usr/local, and friends", body: "?= assigns only if the variable has no value yet, so an environment variable or a command-line PREFIX wins. BINDIR and MANDIR are derived from PREFIX but are separately overridable, which is what lets a packager put binaries in /usr/bin while man pages go somewhere else entirely." },
    { title: "DESTDIR is applied at use, never assigned into PREFIX", body: "This is the rule people get wrong. DESTDIR is a staging root for the copy step only: the paths compiled into the binary must still say /usr/local. Writing PREFIX = $(DESTDIR)/usr/local would bake the staging directory into the program. Note there is no slash between them - DESTDIR carries its own." },
    { title: "INSTALL_PROGRAM / INSTALL_DATA", body: "install(1) creates directories, copies, and sets the mode in one atomic-ish step, which cp does not. 0755 for executables, 0644 for data. Both are overridable because some systems need ginstall or a wrapper that also records the file in a manifest." },
    { title: "ifneq ($(wildcard $(MANPAGE)),) inside the recipe", body: "make conditionals are resolved when the Makefile is parsed, not when the recipe runs, so this cleanly adds or removes two recipe lines. No shell if-statement, no failure when doc/ does not exist yet." },
    { title: "dist", body: "Everything is copied into a single $(PACKAGE)-$(VERSION)/ directory before tarring, so tar xf never sprays files into the user's working directory. The build tree is excluded on purpose - a source tarball ships sources." },
    { title: "uninstall mirrors install exactly", body: "Same variables, same paths, rm instead of install. If the two ever drift apart you get files nobody can remove, which is the sort of thing that gets a package rejected." }
  ],
  useWhen: ["The program is meant to be installed, not just run from the build directory.", "You want make install PREFIX=$HOME/.local to work without root.", "Someone might package this for a distro, Homebrew, or an internal repo."],
  instead: [{ slug: "src-build", reason: "if nothing ever leaves the build directory" }, { slug: "builder", reason: "when you need debug/release configs; the install rules graft on cleanly" }],
  lines: 80,
  bytes: 2222,
  previewStart: 19,
  preview: String.raw`PREFIX  ?= /usr/local
BINDIR  ?= $(PREFIX)/bin
DATADIR ?= $(PREFIX)/share
MANDIR  ?= $(DATADIR)/man/man1
DESTDIR ?=

INSTALL         ?= install
INSTALL_PROGRAM ?= $(INSTALL) -m 0755
INSTALL_DATA    ?= $(INSTALL) -m 0644

SRC_DIR := src
BIN_DIR := build`,
  makefile: String.raw`# Install-ready - the src/build layout plus packaging targets.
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
`
},
{
  slug: "builder",
  name: "The Builder",
  tagline: "Debug/release profiles, real header dependency tracking, and flags you can override without losing them.",
  tags: ["advanced", "multi-file", "pattern-rules", "out-of-tree", "header-deps", "debug-release"],
  targets: ["all", "run", "clean", "distclean", "print-%"],
  usage: ["make", "make BUILD=debug", "make CC=clang", "make CFLAGS=-O3 LDLIBS=-lm", "make print-ALL_CFLAGS", "make BUILD=debug run"],
  layout: "src/main.c  src/net/socket.c\ninclude/app.h\nbuild/\n  release/obj/... release/app\n  debug/obj/...   debug/app",
  summary: "The one to reach for when the build stops being an afterthought. Three things separate it from the simpler templates: each build profile gets its own object tree so switching configs never mixes incompatible objects, the compiler writes the header dependency graph itself so a header edit rebuilds exactly what it should, and the user-facing flag variables are appended last so overriding CFLAGS narrows the flags instead of nuking them.",
  sections: [
    { title: "BUILD=debug|release, validated", body: "The profile sets three PROFILE_* variables and nothing else. The else branch calls $(error ...), so make BUILD=relase fails immediately with a readable message instead of silently building with no optimisation flags at all." },
    { title: "ALL_CFLAGS puts your flags last", body: "This is the whole trick. The template never assigns to CFLAGS - it composes ALL_CFLAGS := $(STD) $(WARNINGS) $(PROFILE_CFLAGS) $(CFLAGS). Later flags win in both gcc and clang, so make CFLAGS=-O0 turns off optimisation while keeping the warnings and the standard. Assigning to CFLAGS directly, the way many templates do, means any user override silently discards -Wall." },
    { title: "build/$(BUILD)/ per profile", body: "An ASan object and a release object are not interchangeable, and a Makefile that keeps them in one directory will happily link a mixture of the two. Separate trees make that impossible, and switching back to a profile you built earlier is instant because nothing was overwritten." },
    { title: "-MMD -MP and -include $(DEPS)", body: "-MMD tells the compiler to emit build/.../foo.d next to foo.o, listing every header foo.c actually included. -include pulls those files back in as extra rules, so make knows the real dependency graph without you maintaining it. -MP adds an empty rule for each header so deleting a header is a rebuild, not a 'no rule to make target' error. The leading - on -include is what makes the very first build, when no .d files exist, not an error." },
    { title: "Why -MMD and not -MD", body: "-MMD omits system headers. You are not going to edit /usr/include/stdio.h, and tracking it doubles the size of every .d file for nothing." },
    { title: "print-%", body: "make print-ALL_CFLAGS prints the fully expanded value of any variable. When a build does something inexplicable, this is faster than reading the Makefile and guessing. It is a pattern rule, so it deliberately is not in .PHONY - .PHONY does not accept patterns." },
    { title: "clean vs distclean", body: "clean removes only the current profile's tree; distclean removes build/ entirely. make clean while working in debug should not throw away your release build." }
  ],
  useWhen: ["The project is big enough that a full rebuild is annoying.", "You switch between an instrumented debug build and an optimised one.", "You or CI need to override CC and flags per environment without editing the file."],
  instead: [{ slug: "src-build", reason: "if you genuinely only ever build one way" }, { slug: "cross-compile", reason: "when the target machine is not the build machine" }],
  lines: 84,
  bytes: 2576,
  previewStart: 25,
  preview: String.raw`ifeq ($(BUILD),debug)
  PROFILE_CPPFLAGS := -DDEBUG
  PROFILE_CFLAGS   := -O0 -g3 -fno-omit-frame-pointer -fsanitize=address,undefined
  PROFILE_LDFLAGS  := -fsanitize=address,undefined
else ifeq ($(BUILD),release)
  PROFILE_CPPFLAGS := -DNDEBUG
  PROFILE_CFLAGS   := -O2 -g
  PROFILE_LDFLAGS  :=
else
  $(error BUILD must be 'debug' or 'release', got '$(BUILD)')
endif`,
  makefile: String.raw`# The Builder - configurable, dependency-tracked, override-friendly.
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
`
},
{
  slug: "static-lib",
  name: "Static library",
  tagline: "libfoo.a from src/, with example programs in test/ linked against it.",
  tags: ["multi-file", "pattern-rules", "out-of-tree", "header-deps", "library", "install"],
  targets: ["all", "lib", "check", "install", "uninstall", "clean"],
  usage: ["make", "make lib", "make check", "make install PREFIX=$HOME/.local"],
  layout: "include/foo.h\nsrc/foo.c  src/vec.c\ntest/demo.c\nbuild/\n  obj/lib/*.o  obj/test/*.o\n  lib/libfoo.a\n  bin/demo",
  summary: "An archive is just a bag of object files with an index, so the interesting part of this template is not the ar invocation - it is proving the library links. Every .c in test/ is built into its own binary against the archive, using -L and -lfoo rather than naming the .a file, which is exactly how a real consumer would link it. make check builds and runs all of them.",
  sections: [
    { title: "ARFLAGS := rcs", body: "make's built-in default is rv - replace and be verbose, with no index. r replaces members, c creates the archive without warning that it did not exist, and s writes the symbol index the linker needs. Without s you get undefined symbols on some platforms and a ranlib step on others." },
    { title: "$(AR) $(ARFLAGS) $@ $?", body: "$? expands to only the prerequisites newer than the target, so ar updates the members that actually changed instead of rebuilding the archive from scratch. This is the form the GNU make manual recommends for archives." },
    { title: "Separate obj/lib and obj/test trees", body: "Library and test objects are compiled with the same flags but mean different things. Keeping them apart means the wildcard that collects LIB_OBJS can never accidentally sweep a test object into the shipped archive." },
    { title: ".SECONDARY: $(TEST_OBJS)", body: "Without this, make classifies the test objects as intermediate files of a pattern-rule chain, deletes them after linking, and recompiles them on every single make check. .SECONDARY marks them as worth keeping. This is a real bug that shows up as 'why is it rebuilding' and almost never gets diagnosed." },
    { title: "$(BIN_DIR)/%: $(OBJ_DIR)/test/%.o $(STATIC)", body: "The link line uses -L$(LIB_DIR) -l$(LIB), not $(STATIC). Same result today, and the day you build a shared version instead, the consumer's link line does not change at all." },
    { title: "install ships headers too", body: "A library nobody can #include is not installed. Headers go to $(INCLUDEDIR), the archive to $(LIBDIR), and both honour PREFIX and DESTDIR the same way the install-ready template does." }
  ],
  useWhen: ["You want the library's code baked into each consumer with no runtime lookup.", "The library and its users are built and shipped together.", "You want dead-code elimination at link time: the linker pulls in only the members it needs."],
  instead: [{ slug: "shared-lib", reason: "when consumers should pick up bug fixes without relinking" }, { slug: "builder", reason: "if this is an application that happens to have internal modules" }],
  lines: 89,
  bytes: 2466,
  previewStart: 33,
  preview: String.raw`LIB_SRCS := $(wildcard $(SRC_DIR)/*.c)
LIB_OBJS := $(patsubst $(SRC_DIR)/%.c,$(OBJ_DIR)/lib/%.o,$(LIB_SRCS))

TEST_SRCS := $(wildcard $(TEST_DIR)/*.c)
TEST_OBJS := $(patsubst $(TEST_DIR)/%.c,$(OBJ_DIR)/test/%.o,$(TEST_SRCS))
TEST_BINS := $(patsubst $(TEST_DIR)/%.c,$(BIN_DIR)/%,$(TEST_SRCS))

HEADERS := $(wildcard $(INC_DIR)/*.h)
DEPS    := $(LIB_OBJS:.o=.d) $(TEST_OBJS:.o=.d)

# Without this, make treats the test objects as intermediate files of a
# pattern-rule chain and deletes them after linking - so 'make check' would`,
  makefile: String.raw`# Static library - libfoo.a from src/, plus example programs from test/.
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
`
},
{
  slug: "shared-lib",
  name: "Shared library",
  tagline: "libfoo.so.1.0.0 with -fPIC, an soname, and the three-name symlink chain.",
  tags: ["multi-file", "out-of-tree", "header-deps", "library", "versioning", "install"],
  targets: ["all", "lib", "run", "install", "uninstall", "clean"],
  usage: ["make", "make run", "make install DESTDIR=/tmp/stage", "make MAJOR=2"],
  layout: "include/foo.h\nsrc/foo.c\ntest/demo.c\nbuild/lib/\n  libfoo.so          -> libfoo.so.1\n  libfoo.so.1        -> libfoo.so.1.0.0\n  libfoo.so.1.0.0",
  summary: "Three names for one file, and each has a different job. The real name carries the full version. The soname carries only the major version and is what gets recorded in every program that links against it, so an ABI-compatible upgrade is a file swap. The linker name is the unversioned symlink that -lfoo resolves at build time. Getting this chain right is the entire difference between a shared library and a .so that happens to load.",
  sections: [
    { title: "-fPIC is not optional", body: "Shared code is mapped at whatever address is free, so every global access has to go through the GOT/PLT rather than an absolute address. Omit -fPIC and the link either fails outright on x86-64 or produces text relocations that make the whole page range writable at load time." },
    { title: "-fvisibility=hidden", body: "Everything is local unless you mark it exported with __attribute__((visibility(\"default\"))). Smaller symbol tables, faster load, and - more importantly - an ABI you decide on rather than one that is whatever happened to be non-static." },
    { title: "MAJOR / MINOR / PATCH", body: "Bump MAJOR when you break the ABI: change a struct layout, remove a function, change a signature. Bump MINOR when you only add. The soname contains MAJOR alone, so old binaries keep finding libfoo.so.1 while libfoo.so.2 sits next to it." },
    { title: "-Wl,-soname,libfoo.so.1", body: "This writes the name into the library's DT_SONAME field. The dynamic linker records that string - not the filename you linked against - in every consumer. Skip it and consumers record libfoo.so, which is the symlink you are free to repoint at a future incompatible version." },
    { title: "The Darwin branch", body: "macOS uses dylibs and -install_name instead of ELF sonames, and the versioning is split into compatibility_version and current_version. The install_name is written as @rpath/libfoo.1.dylib on purpose: dyld only consults a consumer's -rpath when the install name is @rpath-relative, so a bare name here would produce a library that links fine and then fails at launch." },
    { title: "ln -sf $(REAL) $@", body: "The symlink target is a bare filename, not a path, so the link stays valid when the tree is moved, staged under DESTDIR, or packaged. Absolute symlink targets are a reliable way to ship a broken package." },
    { title: "-Wl,-rpath on the demo", body: "Bakes the library search path into the test binary so it runs straight out of the build tree. No LD_LIBRARY_PATH, no DYLD_LIBRARY_PATH, no wrapper script. Drop the rpath for anything you actually install to a system directory." }
  ],
  useWhen: ["Several programs on one machine should share one copy of the code.", "You want to ship a security fix by replacing one file, not relinking every consumer.", "You are shipping a library other people build against and you care about ABI."],
  instead: [{ slug: "static-lib", reason: "when you would rather not think about ABI stability at all" }, { slug: "install-ready", reason: "if this is really an application with a plugin or two" }],
  lines: 109,
  bytes: 3320,
  previewStart: 28,
  preview: String.raw`UNAME_S := $(shell uname -s)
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
  SONAME := lib$(LIB).so.$(MAJOR)`,
  makefile: String.raw`# Shared library - libfoo.so.1.0.0 with the usual three-name symlink chain.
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
`
},
{
  slug: "cross-compile",
  name: "Cross-compile",
  tagline: "Kernel-style CROSS_COMPILE prefix: one variable retargets the entire toolchain.",
  tags: ["advanced", "multi-file", "out-of-tree", "header-deps", "cross-compile", "embedded"],
  targets: ["all", "toolchain-check", "size", "disasm", "clean", "distclean", "print-%"],
  usage: ["make", "make CROSS_COMPILE=aarch64-linux-gnu-", "make CROSS_COMPILE=arm-none-eabi- MCUFLAGS='-mcpu=cortex-m4 -mthumb' LDSCRIPT=board.ld", "make size", "make disasm"],
  layout: "src/main.c  src/boot.S\ninclude/\nboard.ld\nbuild/\n  host/firmware.elf\n  arm-none-eabi/firmware.elf .bin .hex .map",
  summary: "Every tool name is derived from one prefix, the way the Linux kernel does it, so retargeting the build is a single variable and never an edit. With the prefix empty it is an ordinary host build, which means you can develop and test logic natively and then cross it for the board with the same file. Setting LDSCRIPT switches on the freestanding half: linker script, no startup files, and raw .bin/.hex output.",
  sections: [
    { title: "CROSS_COMPILE ?= (empty)", body: "CC := $(CROSS_COMPILE)gcc, AR := $(CROSS_COMPILE)ar, and so on down the list. Empty prefix gives you gcc and ar - the host toolchain. arm-none-eabi- gives you the whole bare-metal set. There is exactly one place to change, and no way for half the build to use the wrong assembler." },
    { title: "MCUFLAGS at compile AND link", body: "-mcpu, -mthumb, -mfloat-abi and friends select an ABI and a multilib. Pass them only when compiling and the linker picks the default library variant, then fails with errors about incompatible floating-point ABIs that name no useful file. They appear in both ALL_CFLAGS and ALL_LDFLAGS here for that reason." },
    { title: "toolchain-check", body: "command -v on the compiler before anything else runs, with a message that tells you what to set. The alternative is a hundred lines of 'no such file or directory' from a recursive make. Fail early, fail legibly." },
    { title: "Per-target output directory", body: "OUT_DIR is build/host or build/arm-none-eabi, derived from the prefix with a substitution reference that strips the trailing dash. Objects for two different architectures can never end up in the same directory, which matters because an ARM .o and an x86 .o look identical to make." },
    { title: "%.c.o and %.S.o, not %.o", body: "Keeping the original extension in the object name means main.c and main.S can coexist. With plain %.o they would both want to be main.o and make would pick one rule and quietly ignore the other file." },
    { title: "LDSCRIPT gates the freestanding extras", body: "Point LDSCRIPT at a linker script and the template adds -T and -nostartfiles and starts producing .bin and .hex via objcopy. Leave it empty and you get an ordinary hosted executable. One template, both worlds, and no dead recipes running when they make no sense." },
    { title: "--gc-sections with -ffunction-sections", body: "Each function and data object goes in its own section, then the linker drops the sections nothing references. On a part with 64K of flash this is not an optimisation, it is the difference between fitting and not. The -Map file tells you what survived." }
  ],
  useWhen: ["The build machine and the target machine are not the same machine.", "Bare metal: a linker script, a startup file, no libc to speak of.", "You need .bin or .hex to flash, plus a map file to argue with about size."],
  instead: [{ slug: "builder", reason: "when you are only ever building for the machine you are sitting at" }, { slug: "static-lib", reason: "if you are producing a library for the target rather than an image" }],
  lines: 112,
  bytes: 3209,
  previewStart: 14,
  preview: String.raw`CC      := $(CROSS_COMPILE)gcc
CXX     := $(CROSS_COMPILE)g++
AS      := $(CROSS_COMPILE)gcc -x assembler-with-cpp
AR      := $(CROSS_COMPILE)ar
LD      := $(CROSS_COMPILE)gcc
OBJCOPY := $(CROSS_COMPILE)objcopy
OBJDUMP := $(CROSS_COMPILE)objdump
SIZE    := $(CROSS_COMPILE)size
STRIP   := $(CROSS_COMPILE)strip

# Target-machine flags. They must be identical at compile AND link time or
# the linker will pick the wrong multilib and fail with confusing errors.`,
  makefile: String.raw`# Cross-compile - kernel-style CROSS_COMPILE prefix. Every tool name is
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
`
}
  ]
};
