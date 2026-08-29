# Catalog metadata: descriptions, tags, section notes, cross-references.
# Preview snippets are anchored to a marker line so they survive edits.

TAG_ORDER = [
    "beginner", "advanced", "single-file", "multi-file", "wildcard",
    "pattern-rules", "out-of-tree", "header-deps", "debug-release",
    "install", "packaging", "library", "versioning", "cross-compile", "embedded",
]

META = [
{
 "slug": "minimal",
 "name": "Minimal",
 "tagline": "One main.c, one binary, no ceremony.",
 "tags": ["beginner", "single-file"],
 "targets": ["all", "run", "clean"],
 "layout": "main.c\nMakefile",
 "usage": ["make", "make run", "make clean"],
 "summary":
   "The smallest Makefile worth writing. It exists so you stop typing the same "
   "cc line over and over, and so -Wall is on by default instead of whenever you "
   "remember it. There is no dependency tracking here: edit a header and you must "
   "run make clean yourself. With one translation unit, that is a fair trade.",
 "preview": ("CC     = cc", 12),
 "sections": [
   ("CC / CFLAGS as variables",
    "Recursive assignment (=) is fine at this size. Because they are variables and "
    "not literals, make CC=clang and make CFLAGS='-O0 -g' work from the command "
    "line with no extra plumbing - a command-line assignment beats the one in the file."),
   ("$(TARGET): main.c",
    "The rule reads as a sentence: main depends on main.c, and here is how to make "
    "one from the other. $@ is the target being built, so renaming TARGET does not "
    "require touching the recipe."),
   ("run",
    "A convenience target, not a build artifact. It depends on $(TARGET), so make run "
    "rebuilds first if the source changed - you can never accidentally run a stale binary."),
   (".PHONY: all run clean",
    "all, run and clean name actions, not files. Without .PHONY, creating a file named "
    "clean in this directory would make 'make clean' report it is up to date and do "
    "nothing. This is the single most common bug in hand-written Makefiles."),
 ],
 "use_when": [
   "A single .c file: a scratch program, an exercise, a bug reproducer.",
   "You want -Wall -Wextra on by default without thinking about it.",
   "The whole build finishes faster than you can read the compiler output.",
 ],
 "instead": [
   ("auto-discover", "the moment you add a second .c file"),
   ("src-build", "when you want the binary out of your source directory"),
 ],
},
{
 "slug": "auto-discover",
 "name": "Auto-discover",
 "tagline": "Globs every .c in the current directory; names the binary after the directory.",
 "tags": ["beginner", "multi-file", "wildcard"],
 "targets": ["all", "run", "clean"],
 "layout": "hexdump/\n  Makefile\n  main.c\n  parse.c\n  util.c\n  util.h\n  hexdump    <- built here",
 "usage": ["make", "make run", "make clean"],
 "summary":
   "A flat directory of sources with no configuration to keep in sync: drop in a new "
   ".c file and it is part of the build. The binary is named after the directory, so "
   "the same Makefile can be copied between projects unchanged. Deliberately "
   "non-recursive - $(wildcard *.c) does not descend, which keeps the rule about what "
   "gets compiled trivially obvious.",
 "preview": ("# CURDIR is set by make itself", 12),
 "sections": [
   ("TARGET := $(notdir $(CURDIR))",
    "CURDIR is set by make to the absolute path of the working directory; notdir keeps "
    "only the last component. Copy this Makefile into ~/src/hexdump and it builds "
    "hexdump. Simple assignment (:=) is expanded once, right here, rather than re-expanded "
    "at every use."),
   ("SRCS := $(wildcard *.c)",
    "wildcard runs at parse time and expands to the files that exist then. It is not "
    "recursive, and that is the point of this template. A file added after make started "
    "will not be seen until the next run - which is never a problem in practice."),
   ("OBJS := $(SRCS:.c=.o)",
    "A substitution reference: the terse form of $(patsubst %.c,%.o,$(SRCS)). Objects "
    "land next to their sources, which is exactly what makes this template so short "
    "and also what you will eventually outgrow."),
   ("%.o: %.c $(HDRS)",
    "The header dependency is the honest compromise here. Every object depends on every "
    "header, so touching any .h rebuilds everything - correct, just coarse. Real "
    "per-file header tracking is what The Builder's -MMD -MP does."),
   ("clean removes $(OBJS)",
    "Because objects are interleaved with sources, clean must name what it deletes. "
    "Never write rm -f *.o here in a template you will copy around - name the list."),
 ],
 "use_when": [
   "A flat pile of sources in one directory, no subdirectories.",
   "You add and remove files often and do not want to edit the Makefile each time.",
   "One Makefile you copy between small projects without editing it.",
 ],
 "instead": [
   ("src-build", "as soon as you want subdirectories or a clean source tree"),
   ("builder", "when the all-headers-rebuild-everything rule starts costing real time"),
 ],
},
{
 "slug": "src-build",
 "name": "src/build layout",
 "tagline": "Sources in src/, every generated file under build/, object tree mirrors the source tree.",
 "tags": ["multi-file", "pattern-rules", "out-of-tree"],
 "targets": ["all", "run", "clean"],
 "layout": ("src/\n  main.c\n  net/socket.c\ninclude/\n  app.h\nbuild/\n  obj/\n    main.o\n"
            "    net/socket.o\n  app"),
 "usage": ["make", "make run", "make clean"],
 "summary":
   "The layout most C projects converge on. Sources are in src/, headers in include/, "
   "and nothing the compiler produces ever touches either one. The object tree mirrors "
   "src/ one-for-one, so src/net/socket.c always becomes build/obj/net/socket.o and two "
   "files named parse.c in different directories cannot collide.",
 "preview": ("# src/net/socket.c -> build/obj/net/socket.o", 12),
 "sections": [
   ("SRCS := $(shell find $(SRC_DIR) -name '*.c')",
    "find, not wildcard, because wildcard cannot recurse. The cost is one subprocess per "
    "make invocation, which is nothing next to a compile. GNU make 4.x users can swap in "
    "$(shell find ...) for the portable-but-uglier nested-wildcard trick and lose nothing."),
   ("patsubst builds the mirrored object list",
    "$(patsubst $(SRC_DIR)/%.c,$(OBJ_DIR)/%.o,$(SRCS)) rewrites the src/ prefix to "
    "build/obj/ and .c to .o, and the % keeps whatever subdirectory path was in between. "
    "One line replaces a per-directory rule."),
   ("$(OBJ_DIR)/%.o: $(SRC_DIR)/%.c",
    "A static-looking pattern rule that matches at any depth, because % spans slashes. "
    "This one rule covers src/main.c and src/net/deep/thing.c identically."),
   ("@mkdir -p $(@D)",
    "$(@D) is the directory part of the target. Object directories are created on demand "
    "as part of the rule that needs them, so nothing has to predict the shape of the "
    "source tree in advance. The @ suppresses echoing the command."),
   ("CPPFLAGS vs CFLAGS",
    "Include paths and -D defines belong in CPPFLAGS; code generation and warnings belong "
    "in CFLAGS. Splitting them is not pedantry - it is what lets the link line use CFLAGS "
    "without dragging -I flags along, and it matches what every other build tool expects."),
   ("clean is one rm -rf",
    "The entire payoff of out-of-tree builds: every generated byte lives under build/, so "
    "clean cannot miss a file and cannot delete a source."),
 ],
 "use_when": [
   "More than a handful of files, or any source subdirectories.",
   "You want git status to stay readable (one line in .gitignore: build/).",
   "Two source files in different directories may share a name.",
 ],
 "instead": [
   ("install-ready", "when other people need to install it, not just build it"),
   ("builder", "when you want debug and release side by side and real header tracking"),
 ],
},
]

META += [
{
 "slug": "install-ready",
 "name": "Install-ready",
 "tagline": "src/build plus install, uninstall and a dist tarball that respect PREFIX and DESTDIR.",
 "tags": ["multi-file", "pattern-rules", "out-of-tree", "install", "packaging"],
 "targets": ["all", "install", "uninstall", "dist", "clean", "distclean"],
 "layout": ("src/main.c\ninclude/app.h\ndoc/myapp.1\nREADME.md  LICENSE\n"
            "build/myapp\n\n$(DESTDIR)$(PREFIX)/\n  bin/myapp\n  share/man/man1/myapp.1"),
 "usage": ["make", "make install", "make install PREFIX=$HOME/.local",
           "make install DESTDIR=/tmp/stage", "make uninstall", "make dist"],
 "summary":
   "The src/build layout with the packaging half filled in. It follows the GNU "
   "installation conventions closely enough that a distro packager can build it with "
   "no patches: PREFIX picks where the program thinks it lives, DESTDIR stages the "
   "install somewhere else without changing that answer, and dist produces a tarball "
   "of sources rather than of your build tree.",
 "preview": ("PREFIX  ?= /usr/local", 12),
 "sections": [
   ("PREFIX ?= /usr/local, and friends",
    "?= assigns only if the variable has no value yet, so an environment variable or a "
    "command-line PREFIX wins. BINDIR and MANDIR are derived from PREFIX but are "
    "separately overridable, which is what lets a packager put binaries in /usr/bin "
    "while man pages go somewhere else entirely."),
   ("DESTDIR is applied at use, never assigned into PREFIX",
    "This is the rule people get wrong. DESTDIR is a staging root for the copy step only: "
    "the paths compiled into the binary must still say /usr/local. Writing "
    "PREFIX = $(DESTDIR)/usr/local would bake the staging directory into the program. "
    "Note there is no slash between them - DESTDIR carries its own."),
   ("INSTALL_PROGRAM / INSTALL_DATA",
    "install(1) creates directories, copies, and sets the mode in one atomic-ish step, "
    "which cp does not. 0755 for executables, 0644 for data. Both are overridable because "
    "some systems need ginstall or a wrapper that also records the file in a manifest."),
   ("ifneq ($(wildcard $(MANPAGE)),) inside the recipe",
    "make conditionals are resolved when the Makefile is parsed, not when the recipe runs, "
    "so this cleanly adds or removes two recipe lines. No shell if-statement, no failure "
    "when doc/ does not exist yet."),
   ("dist",
    "Everything is copied into a single $(PACKAGE)-$(VERSION)/ directory before tarring, so "
    "tar xf never sprays files into the user's working directory. The build tree is "
    "excluded on purpose - a source tarball ships sources."),
   ("uninstall mirrors install exactly",
    "Same variables, same paths, rm instead of install. If the two ever drift apart you "
    "get files nobody can remove, which is the sort of thing that gets a package rejected."),
 ],
 "use_when": [
   "The program is meant to be installed, not just run from the build directory.",
   "You want make install PREFIX=$HOME/.local to work without root.",
   "Someone might package this for a distro, Homebrew, or an internal repo.",
 ],
 "instead": [
   ("src-build", "if nothing ever leaves the build directory"),
   ("builder", "when you need debug/release configs; the install rules graft on cleanly"),
 ],
},
{
 "slug": "builder",
 "name": "The Builder",
 "tagline": "Debug/release profiles, real header dependency tracking, and flags you can override without losing them.",
 "tags": ["advanced", "multi-file", "pattern-rules", "out-of-tree", "header-deps", "debug-release"],
 "targets": ["all", "run", "clean", "distclean", "print-%"],
 "layout": ("src/main.c  src/net/socket.c\ninclude/app.h\nbuild/\n  release/obj/... release/app\n"
            "  debug/obj/...   debug/app"),
 "usage": ["make", "make BUILD=debug", "make CC=clang", "make CFLAGS=-O3 LDLIBS=-lm",
           "make print-ALL_CFLAGS", "make BUILD=debug run"],
 "summary":
   "The one to reach for when the build stops being an afterthought. Three things "
   "separate it from the simpler templates: each build profile gets its own object tree "
   "so switching configs never mixes incompatible objects, the compiler writes the header "
   "dependency graph itself so a header edit rebuilds exactly what it should, and the "
   "user-facing flag variables are appended last so overriding CFLAGS narrows the flags "
   "instead of nuking them.",
 "preview": ("ifeq ($(BUILD),debug)", 12),
 "sections": [
   ("BUILD=debug|release, validated",
    "The profile sets three PROFILE_* variables and nothing else. The else branch calls "
    "$(error ...), so make BUILD=relase fails immediately with a readable message instead "
    "of silently building with no optimisation flags at all."),
   ("ALL_CFLAGS puts your flags last",
    "This is the whole trick. The template never assigns to CFLAGS - it composes "
    "ALL_CFLAGS := $(STD) $(WARNINGS) $(PROFILE_CFLAGS) $(CFLAGS). Later flags win in "
    "both gcc and clang, so make CFLAGS=-O0 turns off optimisation while keeping the "
    "warnings and the standard. Assigning to CFLAGS directly, the way many templates do, "
    "means any user override silently discards -Wall."),
   ("build/$(BUILD)/ per profile",
    "An ASan object and a release object are not interchangeable, and a Makefile that "
    "keeps them in one directory will happily link a mixture of the two. Separate trees "
    "make that impossible, and switching back to a profile you built earlier is instant "
    "because nothing was overwritten."),
   ("-MMD -MP and -include $(DEPS)",
    "-MMD tells the compiler to emit build/.../foo.d next to foo.o, listing every header "
    "foo.c actually included. -include pulls those files back in as extra rules, so make "
    "knows the real dependency graph without you maintaining it. -MP adds an empty rule "
    "for each header so deleting a header is a rebuild, not a 'no rule to make target' "
    "error. The leading - on -include is what makes the very first build, when no .d "
    "files exist, not an error."),
   ("Why -MMD and not -MD",
    "-MMD omits system headers. You are not going to edit /usr/include/stdio.h, and "
    "tracking it doubles the size of every .d file for nothing."),
   ("print-%",
    "make print-ALL_CFLAGS prints the fully expanded value of any variable. When a build "
    "does something inexplicable, this is faster than reading the Makefile and guessing. "
    "It is a pattern rule, so it deliberately is not in .PHONY - .PHONY does not accept "
    "patterns."),
   ("clean vs distclean",
    "clean removes only the current profile's tree; distclean removes build/ entirely. "
    "make clean while working in debug should not throw away your release build."),
 ],
 "use_when": [
   "The project is big enough that a full rebuild is annoying.",
   "You switch between an instrumented debug build and an optimised one.",
   "You or CI need to override CC and flags per environment without editing the file.",
 ],
 "instead": [
   ("src-build", "if you genuinely only ever build one way"),
   ("cross-compile", "when the target machine is not the build machine"),
 ],
},
]

META += [
{
 "slug": "static-lib",
 "name": "Static library",
 "tagline": "libfoo.a from src/, with example programs in test/ linked against it.",
 "tags": ["multi-file", "pattern-rules", "out-of-tree", "header-deps", "library", "install"],
 "targets": ["all", "lib", "check", "install", "uninstall", "clean"],
 "layout": ("include/foo.h\nsrc/foo.c  src/vec.c\ntest/demo.c\nbuild/\n  obj/lib/*.o  obj/test/*.o\n"
            "  lib/libfoo.a\n  bin/demo"),
 "usage": ["make", "make lib", "make check", "make install PREFIX=$HOME/.local"],
 "summary":
   "An archive is just a bag of object files with an index, so the interesting part of "
   "this template is not the ar invocation - it is proving the library links. Every .c in "
   "test/ is built into its own binary against the archive, using -L and -lfoo rather than "
   "naming the .a file, which is exactly how a real consumer would link it. make check "
   "builds and runs all of them.",
 "preview": ("LIB_SRCS := $(wildcard $(SRC_DIR)/*.c)", 12),
 "sections": [
   ("ARFLAGS := rcs",
    "make's built-in default is rv - replace and be verbose, with no index. r replaces "
    "members, c creates the archive without warning that it did not exist, and s writes "
    "the symbol index the linker needs. Without s you get undefined symbols on some "
    "platforms and a ranlib step on others."),
   ("$(AR) $(ARFLAGS) $@ $?",
    "$? expands to only the prerequisites newer than the target, so ar updates the members "
    "that actually changed instead of rebuilding the archive from scratch. This is the "
    "form the GNU make manual recommends for archives."),
   ("Separate obj/lib and obj/test trees",
    "Library and test objects are compiled with the same flags but mean different things. "
    "Keeping them apart means the wildcard that collects LIB_OBJS can never accidentally "
    "sweep a test object into the shipped archive."),
   (".SECONDARY: $(TEST_OBJS)",
    "Without this, make classifies the test objects as intermediate files of a "
    "pattern-rule chain, deletes them after linking, and recompiles them on every single "
    "make check. .SECONDARY marks them as worth keeping. This is a real bug that shows up "
    "as 'why is it rebuilding' and almost never gets diagnosed."),
   ("$(BIN_DIR)/%: $(OBJ_DIR)/test/%.o $(STATIC)",
    "The link line uses -L$(LIB_DIR) -l$(LIB), not $(STATIC). Same result today, and the "
    "day you build a shared version instead, the consumer's link line does not change at all."),
   ("install ships headers too",
    "A library nobody can #include is not installed. Headers go to $(INCLUDEDIR), the "
    "archive to $(LIBDIR), and both honour PREFIX and DESTDIR the same way the "
    "install-ready template does."),
 ],
 "use_when": [
   "You want the library's code baked into each consumer with no runtime lookup.",
   "The library and its users are built and shipped together.",
   "You want dead-code elimination at link time: the linker pulls in only the members it needs.",
 ],
 "instead": [
   ("shared-lib", "when consumers should pick up bug fixes without relinking"),
   ("builder", "if this is an application that happens to have internal modules"),
 ],
},
{
 "slug": "shared-lib",
 "name": "Shared library",
 "tagline": "libfoo.so.1.0.0 with -fPIC, an soname, and the three-name symlink chain.",
 "tags": ["multi-file", "out-of-tree", "header-deps", "library", "versioning", "install"],
 "targets": ["all", "lib", "run", "install", "uninstall", "clean"],
 "layout": ("include/foo.h\nsrc/foo.c\ntest/demo.c\nbuild/lib/\n  libfoo.so          -> libfoo.so.1\n"
            "  libfoo.so.1        -> libfoo.so.1.0.0\n  libfoo.so.1.0.0"),
 "usage": ["make", "make run", "make install DESTDIR=/tmp/stage", "make MAJOR=2"],
 "summary":
   "Three names for one file, and each has a different job. The real name carries the full "
   "version. The soname carries only the major version and is what gets recorded in every "
   "program that links against it, so an ABI-compatible upgrade is a file swap. The linker "
   "name is the unversioned symlink that -lfoo resolves at build time. Getting this chain "
   "right is the entire difference between a shared library and a .so that happens to load.",
 "preview": ("UNAME_S := $(shell uname -s)", 12),
 "sections": [
   ("-fPIC is not optional",
    "Shared code is mapped at whatever address is free, so every global access has to go "
    "through the GOT/PLT rather than an absolute address. Omit -fPIC and the link either "
    "fails outright on x86-64 or produces text relocations that make the whole page range "
    "writable at load time."),
   ("-fvisibility=hidden",
    "Everything is local unless you mark it exported with "
    "__attribute__((visibility(\"default\"))). Smaller symbol tables, faster load, and - "
    "more importantly - an ABI you decide on rather than one that is whatever happened to "
    "be non-static."),
   ("MAJOR / MINOR / PATCH",
    "Bump MAJOR when you break the ABI: change a struct layout, remove a function, change "
    "a signature. Bump MINOR when you only add. The soname contains MAJOR alone, so old "
    "binaries keep finding libfoo.so.1 while libfoo.so.2 sits next to it."),
   ("-Wl,-soname,libfoo.so.1",
    "This writes the name into the library's DT_SONAME field. The dynamic linker records "
    "that string - not the filename you linked against - in every consumer. Skip it and "
    "consumers record libfoo.so, which is the symlink you are free to repoint at a "
    "future incompatible version."),
   ("The Darwin branch",
    "macOS uses dylibs and -install_name instead of ELF sonames, and the versioning is "
    "split into compatibility_version and current_version. The install_name is written as "
    "@rpath/libfoo.1.dylib on purpose: dyld only consults a consumer's -rpath when the "
    "install name is @rpath-relative, so a bare name here would produce a library that "
    "links fine and then fails at launch."),
   ("ln -sf $(REAL) $@",
    "The symlink target is a bare filename, not a path, so the link stays valid when the "
    "tree is moved, staged under DESTDIR, or packaged. Absolute symlink targets are a "
    "reliable way to ship a broken package."),
   ("-Wl,-rpath on the demo",
    "Bakes the library search path into the test binary so it runs straight out of the "
    "build tree. No LD_LIBRARY_PATH, no DYLD_LIBRARY_PATH, no wrapper script. Drop the "
    "rpath for anything you actually install to a system directory."),
 ],
 "use_when": [
   "Several programs on one machine should share one copy of the code.",
   "You want to ship a security fix by replacing one file, not relinking every consumer.",
   "You are shipping a library other people build against and you care about ABI.",
 ],
 "instead": [
   ("static-lib", "when you would rather not think about ABI stability at all"),
   ("install-ready", "if this is really an application with a plugin or two"),
 ],
},
{
 "slug": "cross-compile",
 "name": "Cross-compile",
 "tagline": "Kernel-style CROSS_COMPILE prefix: one variable retargets the entire toolchain.",
 "tags": ["advanced", "multi-file", "out-of-tree", "header-deps", "cross-compile", "embedded"],
 "targets": ["all", "toolchain-check", "size", "disasm", "clean", "distclean", "print-%"],
 "layout": ("src/main.c  src/boot.S\ninclude/\nboard.ld\nbuild/\n  host/firmware.elf\n"
            "  arm-none-eabi/firmware.elf .bin .hex .map"),
 "usage": ["make", "make CROSS_COMPILE=aarch64-linux-gnu-",
           "make CROSS_COMPILE=arm-none-eabi- MCUFLAGS='-mcpu=cortex-m4 -mthumb' LDSCRIPT=board.ld",
           "make size", "make disasm"],
 "summary":
   "Every tool name is derived from one prefix, the way the Linux kernel does it, so "
   "retargeting the build is a single variable and never an edit. With the prefix empty it "
   "is an ordinary host build, which means you can develop and test logic natively and "
   "then cross it for the board with the same file. Setting LDSCRIPT switches on the "
   "freestanding half: linker script, no startup files, and raw .bin/.hex output.",
 "preview": ("CC      := $(CROSS_COMPILE)gcc", 12),
 "sections": [
   ("CROSS_COMPILE ?= (empty)",
    "CC := $(CROSS_COMPILE)gcc, AR := $(CROSS_COMPILE)ar, and so on down the list. Empty "
    "prefix gives you gcc and ar - the host toolchain. arm-none-eabi- gives you the whole "
    "bare-metal set. There is exactly one place to change, and no way for half the build "
    "to use the wrong assembler."),
   ("MCUFLAGS at compile AND link",
    "-mcpu, -mthumb, -mfloat-abi and friends select an ABI and a multilib. Pass them only "
    "when compiling and the linker picks the default library variant, then fails with "
    "errors about incompatible floating-point ABIs that name no useful file. They appear "
    "in both ALL_CFLAGS and ALL_LDFLAGS here for that reason."),
   ("toolchain-check",
    "command -v on the compiler before anything else runs, with a message that tells you "
    "what to set. The alternative is a hundred lines of 'no such file or directory' from a "
    "recursive make. Fail early, fail legibly."),
   ("Per-target output directory",
    "OUT_DIR is build/host or build/arm-none-eabi, derived from the prefix with a "
    "substitution reference that strips the trailing dash. Objects for two different "
    "architectures can never end up in the same directory, which matters because an "
    "ARM .o and an x86 .o look identical to make."),
   ("%.c.o and %.S.o, not %.o",
    "Keeping the original extension in the object name means main.c and main.S can coexist. "
    "With plain %.o they would both want to be main.o and make would pick one rule and "
    "quietly ignore the other file."),
   ("LDSCRIPT gates the freestanding extras",
    "Point LDSCRIPT at a linker script and the template adds -T and -nostartfiles and "
    "starts producing .bin and .hex via objcopy. Leave it empty and you get an ordinary "
    "hosted executable. One template, both worlds, and no dead recipes running when they "
    "make no sense."),
   ("--gc-sections with -ffunction-sections",
    "Each function and data object goes in its own section, then the linker drops the "
    "sections nothing references. On a part with 64K of flash this is not an optimisation, "
    "it is the difference between fitting and not. The -Map file tells you what survived."),
 ],
 "use_when": [
   "The build machine and the target machine are not the same machine.",
   "Bare metal: a linker script, a startup file, no libc to speak of.",
   "You need .bin or .hex to flash, plus a map file to argue with about size.",
 ],
 "instead": [
   ("builder", "when you are only ever building for the machine you are sitting at"),
   ("static-lib", "if you are producing a library for the target rather than an image"),
 ],
},
]
