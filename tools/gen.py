"""Generate js/templates.js from tools/mk_data.py + tools/meta.py."""
import importlib.util, json, pathlib, sys

def load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod

mk   = load("tools/mk_data.py", "mk_data")
meta = load("tools/meta.py", "meta")

def raw(s):
    """Emit a JS String.raw literal. Makefiles are full of backslashes, so a
    cooked template literal would eat line continuations."""
    if "`" in s:
        sys.exit("backtick in Makefile text would terminate the JS literal")
    if "${" in s:
        sys.exit("'${' in Makefile text would interpolate inside String.raw")
    if s.endswith("\\"):
        sys.exit("trailing backslash would escape the closing backtick")
    return "String.raw`" + s + "`"

def snippet(text, marker, count):
    """Return (excerpt, first-line-number). The line number is real: card
    previews are cut out of the middle of a file and must say so."""
    lines = text.split("\n")
    for i, l in enumerate(lines):
        if l.strip().startswith(marker.strip()):
            return "\n".join(lines[i:i + count]).rstrip(), i + 1
    sys.exit(f"preview marker not found: {marker!r}")

out = []
for m in meta.META:
    slug = m["slug"]
    body = mk.MAKEFILES[slug].replace("<TAB>", "\t").lstrip("\n")
    marker, count = m["preview"]
    snip_text, snip_start = snippet(body, marker, count)
    fields = [
        f'slug: {json.dumps(slug)}',
        f'name: {json.dumps(m["name"])}',
        f'tagline: {json.dumps(m["tagline"])}',
        f'tags: {json.dumps(m["tags"])}',
        f'targets: {json.dumps(m["targets"])}',
        f'usage: {json.dumps(m["usage"])}',
        f'layout: {json.dumps(m["layout"])}',
        f'summary: {json.dumps(m["summary"])}',
        'sections: [\n' + ",\n".join(
            f'    {{ title: {json.dumps(t)}, body: {json.dumps(b)} }}'
            for t, b in m["sections"]) + '\n  ]',
        f'useWhen: {json.dumps(m["use_when"])}',
        'instead: [' + ", ".join(
            f'{{ slug: {json.dumps(s)}, reason: {json.dumps(r)} }}'
            for s, r in m["instead"]) + ']',
        f'lines: {len(body.splitlines())}',
        f'bytes: {len(body.encode())}',
        f'previewStart: {snip_start}',
        f'preview: {raw(snip_text)}',
        f'makefile: {raw(body)}',
    ]
    out.append("{\n  " + ",\n  ".join(fields) + "\n}")

js = ("// GENERATED - do not edit by hand.\n"
      "// Source of truth: tools/mk_data.py (Makefiles) + tools/meta.py (catalog copy).\n"
      "// Regenerate with:  python3 tools/gen.py\n"
      "// Every Makefile here was built and run before being committed.\n\n"
      "window.CATALOG = {\n"
      f"  tagOrder: {json.dumps(meta.TAG_ORDER)},\n"
      "  templates: [\n" + ",\n".join(out) + "\n  ]\n};\n")

pathlib.Path("js").mkdir(exist_ok=True)
pathlib.Path("js/templates.js").write_text(js)
print(f"wrote js/templates.js  ({len(js)} bytes, {len(out)} templates)")
