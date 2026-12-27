#!/usr/bin/env python3
"""Erstellt deine private Bilddatei für Shakerei aus den Bildlinks im Verzeichnis (js/katalog.json).

Aufruf: python3 tools/bilderdatei.py <zielordner>     schreibt bilder.json, b/<Kennung>.<Endung> und shakerei-bilder.zip
Nur für den eigenen, privaten Gebrauch. Weder den Ordner noch die ZIP ins Repo legen oder weitergeben.
Es wird nacheinander und mit Pause geladen, robots.txt wird beachtet. Sperrt ein Händler (403/429/503), bleiben seine Bilder weg.
"""
import json, os, sys, time, urllib.error, urllib.parse, urllib.request, urllib.robotparser, zipfile

UA, OUT = "Shakerei-Bilderdatei/1.0", sys.argv[1]
KAT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "js", "katalog.json")
MAGIC = {b"\x89PNG": "png", b"\xff\xd8\xff": "jpg", b"RIFF": "webp"}
robots, blocked, ok = {}, set(), 0


def fetch(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=30) as r:
        return r.read(12_000_000)


def allowed(url):
    p = urllib.parse.urlsplit(url)
    if p.netloc not in robots:
        rp = robots[p.netloc] = urllib.robotparser.RobotFileParser()
        try:
            rp.parse(fetch(f"{p.scheme}://{p.netloc}/robots.txt").decode("utf-8", "replace").splitlines())
        except urllib.error.HTTPError as e:
            rp.parse([] if e.code == 404 else ["User-agent: *", "Disallow: /"])
    return robots[p.netloc].can_fetch(UA, url)


os.makedirs(os.path.join(OUT, "b"), exist_ok=True)
rows = [r for r in json.load(open(KAT, encoding="utf-8")) if r.get("pic") and r.get("form")]  # ohne gemessene Form zeigt das Foto meist noch die Geschenkpackung
for r in rows:
    url = r["pic"] + ("?h=900&fm=png" if "imgix" in r["pic"] else "?w=900" if "amplience" in r["pic"] else "")
    host = urllib.parse.urlsplit(url).netloc
    if host in blocked:
        continue
    try:
        if not allowed(url):
            print("robots.txt sperrt", host); blocked.add(host); continue
        time.sleep(0.4)
        data = fetch(url)
        ext = next((e for m, e in MAGIC.items() if data.startswith(m)), None)
        if ext:
            with open(os.path.join(OUT, "b", f"{r['id']}.{ext}"), "wb") as f:
                f.write(data)
            ok += 1
    except urllib.error.HTTPError as e:
        if e.code in (403, 429, 503):
            print("Gesperrt:", host, e.code); blocked.add(host)
    except OSError as e:
        print("Übersprungen:", r["name"], e)
with open(os.path.join(OUT, "bilder.json"), "w", encoding="utf-8") as f:
    json.dump({"app": "shakerei", "art": "bilder", "v": 1, "name": "Händlerbilder"}, f, ensure_ascii=False)
with zipfile.ZipFile(os.path.join(OUT, "shakerei-bilder.zip"), "w", zipfile.ZIP_STORED) as z:
    z.write(os.path.join(OUT, "bilder.json"), "bilder.json")
    for n in sorted(os.listdir(os.path.join(OUT, "b"))):
        z.write(os.path.join(OUT, "b", n), "b/" + n)
print(ok, "von", len(rows), "Bildern geladen")
sys.exit(0 if ok else 1)
