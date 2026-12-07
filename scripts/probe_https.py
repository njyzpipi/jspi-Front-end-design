"""Probe HTTPS reachability across key data hosts + dump proxy-ish env."""
import os
import urllib.request

print("--- ENV (proxy/DSH) ---")
for k, v in sorted(os.environ.items()):
    kl = k.lower()
    if "proxy" in kl or "dsh" in kl or kl in ("no_proxy",):
        print(f"{k}={v}")

TARGETS = [
    "https://raw.githubusercontent.com/",
    "https://api.github.com/",
    "https://zenodo.org/",
    "https://www.bing.com/",
    "https://query.wikidata.org/sparql?query=SELECT%20(1%20AS%20%3Fx)%20WHERE%20%7B%7D&format=json",
    "https://www.google.com/",
]
for url in TARGETS:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 ORBIT/0.1"})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            body = resp.read(200)
            print(f"OK   {url.split('?')[0]}  status={resp.status}")
    except Exception as exc:  # noqa: BLE001
        print(f"ERR  {url.split('?')[0]}  {type(exc).__name__}: {str(exc)[:160]}")
