"""Inspect CDB90 CSV schema, retry the two incomplete downloads, and snapshot thewaratlas.co/data."""
import csv
import io
import json
import os
import urllib.request

BASE = r"C:\Users\23262\Desktop\前端设计"
RAW = os.path.join(BASE, "data", "raw", "cdb90")
UA = {"User-Agent": "ORBIT-data-pipeline/0.1 (research; non-commercial)"}


def download(url, dest):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=90) as resp:
        data = resp.read()
    with open(dest, "wb") as fh:
        fh.write(data)
    return len(data)


# Retry incomplete downloads
for name in ("battles.csv", "sides.csv"):
    dest = os.path.join(RAW, name)
    url = f"https://zenodo.org/api/records/23931975/files/{name}/content"
    for attempt in range(3):
        try:
            n = download(url, dest)
            print(f"OK  {name}  {n} bytes (attempt {attempt+1})")
            break
        except Exception as exc:  # noqa: BLE001
            print(f"RETRY {name} attempt {attempt+1}: {type(exc).__name__} {str(exc)[:120]}")


def head_csv(name, ncols=200):
    path = os.path.join(RAW, name)
    with open(path, "r", encoding="utf-8", errors="replace") as fh:
        reader = csv.reader(fh)
        header = next(reader)
        rows = []
        for i, row in enumerate(reader):
            rows.append(row)
            if i >= 2:
                break
    print(f"\n===== {name} : {len(header)} columns =====")
    print("HEADER:", header)
    for r in rows:
        print("ROW:", r[:ncols])


head_csv("battles.csv")
head_csv("sides.csv")
head_csv("narratives.csv")


# thewaratlas.co/data
try:
    req = urllib.request.Request("https://thewaratlas.co/data", headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        body = resp.read()
    dest = os.path.join(BASE, "data", "raw", "waratlas_data.html")
    with open(dest, "wb") as fh:
        fh.write(body)
    print(f"\nOK thewaratlas.co/data {len(body)} bytes -> {dest}")
except Exception as exc:  # noqa: BLE001
    print(f"ERR thewaratlas.co/data {type(exc).__name__} {str(exc)[:160]}")
