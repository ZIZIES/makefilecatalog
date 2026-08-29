# Makefile Catalog

A static catalogue of eight Makefile templates for C and C++ projects, from a
four-line starter to a cross-compiling firmware build.

Open `index.html`. That is the whole install procedure.

For local development (the browser cache will lie to you otherwise):

```bash
python3 tools/devserver.py 8123
```

## What is here

| # | Template | What it is for |
|---|----------|----------------|
| 01 | Minimal | One `main.c`, one binary |
| 02 | Auto-discover | Globs `*.c` in one directory, names the binary after that directory |
| 03 | src/build layout | Sources in `src/`, all output under `build/`, mirrored object tree |
| 04 | Install-ready | Adds `install` / `uninstall` / `dist`, honouring `PREFIX` and `DESTDIR` |
| 05 | The Builder | `BUILD=debug\|release`, `-MMD -MP` header tracking, override-safe flags |
| 06 | Static library | `libfoo.a` plus example programs linked against it |
| 07 | Shared library | `libfoo.so.1.0.0`, `-fPIC`, soname, symlink chain (and dylibs on macOS) |
| 08 | Cross-compile | Kernel-style `CROSS_COMPILE` prefix, `.bin`/`.hex`/`.map` output |

Every Makefile was written as a real Makefile, then built, run and cleaned
before it was published. Two bugs were found and fixed that way: the static
library template was silently recompiling its test objects on every `make check`
(missing `.SECONDARY`), and the shared library template produced a dylib that
linked and then failed to launch (a bare `-install_name` that dyld will not
resolve through an rpath).

Tested against GNU Make 3.81 and 4.x, with gcc and clang.

## Layout

```
index.html              the page
css/style.css           all styling, no preprocessor
js/app.js               routing, filtering, clipboard - vanilla, no framework
js/templates.js         GENERATED catalogue data
vendor/highlight/       highlight.js 11.9.0, vendored so the page works offline
templates/<slug>/Makefile   the Makefiles as real files, byte-identical to the site
tools/mk_data.py        source of truth: the Makefiles themselves
tools/meta.py           source of truth: descriptions, tags, section notes
tools/gen.py            mk_data + meta -> js/templates.js
tools/emit.py           mk_data -> templates/<slug>/Makefile
tools/devserver.py      static server with caching turned off
```

## Editing a template

`js/templates.js` is generated - do not edit it. Edit `tools/mk_data.py`
(the Makefile) or `tools/meta.py` (the prose), then:

```bash
python3 tools/emit.py && python3 tools/gen.py
```

`emit.py` writes the standalone Makefiles, `gen.py` writes the site data from
the same strings, so the two can never drift. Recipe lines are written in
`mk_data.py` with a literal `<TAB>` token and expanded on the way out, because a
Makefile with spaces where a tab belongs is a Makefile that does not work.

## Keyboard

| Key | Does |
|-----|------|
| `/` | focus the filter |
| `j` / `k` | move through the catalogue |
| `enter` | open the selected template |
| `esc` | back to the catalogue, or clear the filter |
