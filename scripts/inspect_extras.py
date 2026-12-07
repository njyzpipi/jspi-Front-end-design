# -*- coding: utf-8 -*-
"""Extract CDB90 relational tables and parse thewaratlas.co/data snapshot.
All output written to UTF-8 files (console is GBK/cp936).
"""
import os, zipfile, io, sys, csv, json, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw")
OUT = os.path.join(RAW, "_inspect")
os.makedirs(OUT, exist_ok=True)

log = io.StringIO()
def w(*a):
    s = " ".join(str(x) for x in a)
    log.write(s + "\n")

# 1) relational-csv.zip
zip_path = os.path.join(RAW, "cdb90", "relational-csv.zip")
if os.path.exists(zip_path):
    with zipfile.ZipFile(zip_path) as z:
        names = z.namelist()
        w("ZIP entries:", len(names))
        for n in names:
            w("  ", n)
        # extract all to out dir
        for n in names:
            if n.endswith("/"):
                continue
            data = z.read(n)
            safe = os.path.join(OUT, "relational", os.path.basename(n))
            os.makedirs(os.path.dirname(safe), exist_ok=True)
            with open(safe, "wb") as f:
                f.write(data)
            # preview
            try:
                txt = data.decode("utf-8")
            except UnicodeDecodeError:
                txt = data.decode("latin-1")
            lines = txt.splitlines()
            w(f"--- {n} ({len(lines)} lines) ---")
            for ln in lines[:8]:
                w(ln[:200])
            w("")
else:
    w("NO zip:", zip_path)

# 2) waratlas html
wa = os.path.join(RAW, "waratlas_data.html")
if os.path.exists(wa):
    with open(wa, "rb") as f:
        data = f.read()
    # try decode
    for enc in ("utf-8", "latin-1", "gbk"):
        try:
            html = data.decode(enc)
            w("waratlas decoded with", enc)
            break
        except UnicodeDecodeError:
            continue
    else:
        html = data.decode("utf-8", "ignore")
    # strip tags crudely
    text = re.sub(r"<script.*?</script>", " ", html, flags=re.S | re.I)
    text = re.sub(r"<style.*?</style>", " ", text, flags=re.S | re.I)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text)
    w("waratlas text length:", len(text))
    w("waratlas TEXT head:", text[:3000])
    # look for embedded JSON / links
    w("")
    w("links found:")
    for m in re.finditer(r'href=["\']([^"\']+)["\']', html):
        w("  ", m.group(1))
    # look for <a> download links
    w("anchors:")
    for m in re.finditer(r'<a[^>]*>([^<]{0,80})</a>', html, flags=re.I):
        w("  ", m.group(1).strip())

with open(os.path.join(OUT, "inspect_extras.txt"), "w", encoding="utf-8") as f:
    f.write(log.getvalue())
print("done ->", os.path.join(OUT, "inspect_extras.txt"))
