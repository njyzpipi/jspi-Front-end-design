"""Refined discovery: Zenodo CDB90 (proper Accept header) + broader GitHub search."""
import json
import urllib.parse
import urllib.request

JSON_HEADERS = {"User-Agent": "ORBIT-data-pipeline/0.1", "Accept": "application/json"}


def fetch_json(url):
    req = urllib.request.Request(url, headers=JSON_HEADERS)
    with urllib.request.urlopen(req, timeout=40) as resp:
        return json.loads(resp.read().decode("utf-8"))


print("=== ZENODO CDB90 (Accept: application/json) ===")
for rid in ("23931975", "23928305"):
    try:
        rec = fetch_json(f"https://zenodo.org/api/records/{rid}")
        md = rec.get("metadata", {})
        print(f"\nRecord {rid}: {md.get('title')}")
        print("  creators:", [c.get('name') for c in md.get('creators', [])])
        print("  pub:", md.get('publication_date'))
        print("  desc:", (md.get('description') or '')[:400])
        for f in rec.get("files", []):
            print(f"  FILE: {f.get('key')}  size={f.get('size')}")
            print(f"    content-link: {f.get('links',{}).get('content')}")
            print(f"    self-link: {f.get('links',{}).get('self')}")
    except Exception as exc:  # noqa: BLE001
        print(f"Record {rid} ERR {type(exc).__name__} {str(exc)[:160]}")


print("\n=== GITHUB BROAD SEARCH ===")
for q in ("ww2", "world-war-2", "world-war-ii", "second-world-war", "world war ii"):
    url = "https://api.github.com/search/repositories?" + urllib.parse.urlencode(
        {"q": q, "per_page": 8, "sort": "stars"}
    )
    try:
        data = fetch_json(url)
    except Exception as exc:  # noqa: BLE001
        print(f"[{q}] ERR {str(exc)[:120]}")
        continue
    print(f"\n## {q} (total={data.get('total_count')})")
    for it in data.get("items", []):
        desc = (it.get("description") or "")[:100]
        print(f"  - {it['full_name']}  *{it['stargazers_count']}  {it.get('language')}  {desc}")
