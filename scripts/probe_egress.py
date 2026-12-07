"""Diagnose egress: proxy env, plain HTTP, HTTPS, and Wikidata with/without UA."""
import json
import os
import sys
import urllib.request

TARGETS = [
    ("http://example.com/", {}),
    ("https://www.wikipedia.org/", {}),
    ("https://www.wikidata.org/wiki/Q362", {}),
]

for name in ("HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "NO_PROXY", "http_proxy", "https_proxy"):
    v = os.environ.get(name)
    if v:
        print(f"ENV {name}={v}")

for url, hdrs in TARGETS:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 ORBIT-pipeline/0.1"})
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            body = resp.read(500)
            print(f"OK  {url}  status={resp.status} bytes_head={len(body)}")
    except Exception as exc:  # noqa: BLE001
        print(f"ERR {url}  {type(exc).__name__}: {str(exc)[:200]}")
