"""Probe network + Wikidata SPARQL endpoint connectivity.

Prints a short summary so we know whether the bulk data pipeline can fetch
structured WWII data directly from Wikidata (no local HTTP pipe capture involved).
"""
import json
import sys
import urllib.parse
import urllib.request

ENDPOINT = "https://query.wikidata.org/sparql"

QUERY = """
SELECT (COUNT(?battle) AS ?n) WHERE {
  ?battle wdt:P31/wdt:P279* wd:Q178561 .
  ?battle wdt:P361 wd:Q362 .
}
"""


def main() -> int:
    url = ENDPOINT + "?" + urllib.parse.urlencode({"query": QUERY, "format": "json"})
    req = urllib.request.Request(url, headers={"User-Agent": "ORBIT-data-pipeline/0.1 (research)"})
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            body = resp.read()
    except Exception as exc:  # noqa: BLE001
        print("NETWORK_ERROR:", type(exc).__name__, str(exc)[:300])
        return 1
    print("HTTP_OK bytes=", len(body))
    data = json.loads(body.decode("utf-8"))
    print("RESULT:", json.dumps(data.get("results", {}), ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
