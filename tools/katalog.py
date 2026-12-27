#!/usr/bin/env python3
"""Liest die Spirituosen-Sortimente von Mövenpick Wein, Schuler und Denner in roh.json.

Aufruf: python3 tools/katalog.py <arbeitsordner>
Es werden nur Seiten abgerufen, die robots.txt erlaubt, nacheinander und mit Pause. Bei 403/429/503 bricht die Quelle ab.
Übernommen werden Sachangaben (Name, Produzent, Preis, Inhalt, Alkohol, Land, Link), keine Beschriebe.
Produktbilder landen nur im Arbeitsordner, damit tools/formen.mjs Form und Farben messen kann. Sie gehören nicht ins Repository.
Danach: node tools/formen.mjs <arbeitsordner>, das schreibt js/katalog.json.
"""
import hashlib, html, json, os, re, sys, time, urllib.error, urllib.request

UA = "Schnapsregal-Katalog/1.0"
OUT = sys.argv[1]
CACHE, IMG = os.path.join(OUT, "cache"), os.path.join(OUT, "img")
os.makedirs(CACHE, exist_ok=True); os.makedirs(IMG, exist_ok=True)


class Blocked(Exception):
    pass


def get(url, path=None):
    path = path or os.path.join(CACHE, hashlib.sha1(url.encode()).hexdigest())
    if not os.path.exists(path):
        time.sleep(0.35)
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "de-CH"}), timeout=45) as r:
                data = r.read()
        except urllib.error.HTTPError as e:
            if e.code in (403, 429, 503):
                raise Blocked(f"{e.code} {url}")
            return b""
        with open(path, "wb") as f:
            f.write(data)
    return open(path, "rb").read()


page = lambda u: get(u).decode("utf-8", "replace")
clean = lambda s: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()


def ld(s):
    for x in re.findall(r"<script[^>]*ld\+json[^>]*>(.*?)</script>", s, re.S):
        try:
            d = json.loads(x)
        except ValueError:
            continue
        for n in (d if isinstance(d, list) else [d]):
            yield from n.get("@graph", [n])


def num(s):
    m = re.search(r"\d+(?:[.,]\d+)?", str(s or ""))
    return float(m[0].replace(",", ".")) if m else None


def size_of(t):
    m = re.search(r"(\d+(?:[.,]\d+)?)\s*(cl|ml|dl|l)\b", t, re.I)
    return round(num(m[1]) * {"cl": 10, "ml": 1, "dl": 100, "l": 1000}[m[2].lower()]) if m else None


def moevenpick():
    seen, p, last = {}, 1, 1
    while p <= last:
        s = page("https://www.moevenpick-wein.com/de/spirituosen.html" + (f"?p={p}" if p > 1 else ""))
        last = max([last] + [int(x) for x in re.findall(r"spirituosen\.html\?p=(\d+)", s)])
        for t in re.split(r'(?=<a href="[^"]+" class="cs-product-tile__thumbnail-link)', s)[1:]:
            u = re.match(r'<a href="([^"]+)', t)[1]
            g = lambda c: clean((re.search(c, t, re.S) or [None, ""])[1])
            seen[u] = {"src": "Mövenpick Wein", "url": u, "name": g(r'product-item-link">(.*?)</a>'), "land": g(r"item--country.*?<span>(.*?)</span>"),
                       "prod": g(r"item--producer.*?<span>(.*?)</span>"), "price": num(g(r'data-price-amount="([\d.]+)" data-price-type="oldPrice"') or g(r'data-price-amount="([\d.]+)"')), "size": size_of(g(r'price-per-unit-size">(.*?)</span>'))}
        p += 1
    for u, r in seen.items():
        s = page(u)
        m = re.search(r"Alkoholgehalt(.{0,300}?)(\d+(?:[.,]\d+)?)\s*%", clean(s))
        r["abv"] = num(m[2]) if m else None
        m = re.search(r'og:image" content="([^"]+)', s); r["img"] = m and m[1]
    return list(seen.values())


def product(u, src):
    s = page(u)
    d = next((x for x in ld(s) if x.get("@type") == "Product"), None)
    if not d:
        return None
    o = d.get("offers") or {}; o = o[0] if isinstance(o, list) else o
    props = {p["name"]: p.get("value") for p in d.get("additionalProperty", [])}
    desc = d.get("description", "") if src == "Denner" else ""
    m = re.search(r"(\d+(?:[.,]\d+)?)\s*%", desc or str(props.get("Alkoholgehalt", "")) or d["name"]) or re.search(r"(\d+(?:[.,]\d+)?)\s*%", d["name"])
    inh = props.get("Inhalt")
    brand = d.get("brand") or {}
    prod = props.get("Produzent") or (brand.get("name") if src != "Denner" else "") or ""
    img = d.get("image"); img = img[0] if isinstance(img, list) and img else img
    return {"src": src, "url": u, "name": clean(d["name"]), "land": props.get("Land") or props.get("Herkunftsland") or "", "prod": prod, "price": num(o.get("price")),
            "size": round(float(inh) * 10) if inh else size_of(desc) or size_of(d["name"]), "abv": num(m[1]) if m else None, "img": img, "note": clean(desc)}


def schuler():
    urls, p = [], 1
    while p < 20:
        s = page("https://www.schuler.ch/spirituosen/" + (f"?p={p}" if p > 1 else ""))
        new = [i["url"] for x in ld(s) for i in (x.get("mainEntity") or {}).get("itemListElement", []) if i.get("url") not in urls]
        if not new:
            break
        urls += new; p += 1
    return [r for r in (product(u, "Schuler") for u in urls) if r]


def denner():
    s = page("https://www.denner.ch/de/entdecken/spirituosen")
    urls = sorted({"https://www.denner.ch/de/aktionen/" + x for x in re.findall(r"/de/aktionen/([a-z0-9.\-]+~p\d+)", s)})
    return [r for r in (product(u, "Denner") for u in urls) if r]


rows = []
for f in (moevenpick, schuler, denner):
    try:
        r = f(); print(f.__name__, len(r), flush=True); rows += r
    except Exception as e:  # eine Quelle darf ausfallen, die anderen laufen weiter
        print(f.__name__, "abgebrochen:", repr(e), flush=True)
for r in rows:
    r["id"] = {"M": "mp", "S": "sc", "D": "dn"}[r["src"][0]] + "-" + hashlib.sha1(r["url"].encode()).hexdigest()[:8]
    if r.get("img"):
        u = r["img"].split("?")[0]
        if "imgix" in u:
            u += "?h=900&fm=png"
        try:
            r["file"] = os.path.join(IMG, r["id"]); get(u, r["file"])
        except Exception as e:
            print("Bild", r["id"], repr(e))
json.dump(rows, open(os.path.join(OUT, "roh.json"), "w"), ensure_ascii=False, indent=0)
print(len(rows), "Einträge")
