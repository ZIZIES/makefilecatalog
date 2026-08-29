import importlib.util, os, sys, pathlib
spec = importlib.util.spec_from_file_location("mk_data", "tools/mk_data.py")
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
for slug, body in m.MAKEFILES.items():
    text = body.replace("<TAB>", "\t").lstrip("\n")
    d = pathlib.Path("templates")/slug
    d.mkdir(parents=True, exist_ok=True)
    (d/"Makefile").write_text(text)
    # sanity: every recipe-looking line must start with a real tab
    bad = [i+1 for i,l in enumerate(text.split("\n")) if l.startswith("    ") and not l.lstrip().startswith("#")]
    print(f"{slug:15s} {len(text.splitlines()):3d} lines  tabs={text.count(chr(9)):3d}  suspicious={bad}")
