import csv, io, json, os, re, sys, urllib.request, chess

SRC = "https://raw.githubusercontent.com/lichess-org/chess-openings/master/{}.tsv"
OUT = os.path.join(os.path.dirname(__file__), "..", "openings")
BLACK_WORDS = ("defense", "defence", "indian", "sicilian", "french", "caro-kann", "pirc", "scandinavian", "alekhine", "benoni", "nimzo", "dutch", "grunfeld", "gr\u00fcnfeld", "modern", "philidor", "petrov", "petroff", "slav", "semi-slav", "queen's gambit declined", "owen", "czech", "old indian", "budapest", "albin", "englund", "elephant", "latvian", "hippopotamus", "borg", "rat", "nimzowitsch", "tarrasch")

def fetch(letter):
    with urllib.request.urlopen(SRC.format(letter), timeout=60) as r:
        return r.read().decode("utf-8")

def slug(s):
    s = s.lower().replace("'", "")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")

def parse_pgn(pgn):
    b = chess.Board()
    uci, san = [], []
    for tok in re.sub(r"\d+\.(\.\.)?", " ", pgn).split():
        m = b.parse_san(tok)
        san.append(b.san(m))
        uci.append(m.uci())
        b.push(m)
    return b, uci, san

def side_for(name):
    n = name.lower()
    return "black" if any(w in n for w in BLACK_WORDS) else "white"

def level_for(ply, depth):
    if depth == 0 or ply <= 6: return "beginner"
    if ply <= 10: return "intermediate"
    if ply <= 16: return "advanced"
    return "expert"

def main():
    rows = []
    for letter in "abcde":
        for r in csv.DictReader(io.StringIO(fetch(letter)), delimiter="\t"):
            rows.append(r)
    entries, seen = [], {}
    for r in rows:
        b, uci, san = parse_pgn(r["pgn"])
        key = " ".join(uci)
        if key in seen and seen[key]["name"] == r["name"]:
            continue
        name = r["name"]
        family, _, var = name.partition(": ")
        base = f'{r["eco"].lower()}-{slug(name)}'
        n = sum(1 for e in entries if e["id"].startswith(base))
        e = {
            "id": base if n == 0 else f"{base}-{n+1}",
            "eco": r["eco"], "name": name, "family": family,
            "variation": [v for v in var.split(", ")] if var else [],
            "pgn": r["pgn"], "uci": uci, "san": san, "ply": len(uci),
            "epd": b.epd(), "turn": "white" if b.turn else "black",
            "side": side_for(family),
        }
        entries.append(e); seen[key] = e
    by_key = {" ".join(e["uci"]): e for e in entries}
    for e in entries:
        e["parent"] = None
        for k in range(len(e["uci"]) - 1, 0, -1):
            p = by_key.get(" ".join(e["uci"][:k]))
            if p and p is not e:
                e["parent"] = p["id"]; break
    kids = {}
    for e in entries:
        if e["parent"]: kids.setdefault(e["parent"], []).append(e["id"])
    byid = {e["id"]: e for e in entries}
    def depth(e):
        d = 0
        while e["parent"]: e = byid[e["parent"]]; d += 1
        return d
    def desc(i): return sum(1 + desc(c) for c in kids.get(i, []))
    for e in entries:
        e["children"] = kids.get(e["id"], [])
        e["depth"] = depth(e)
        e["descendants"] = desc(e["id"])
        e["level"] = level_for(e["ply"], e["depth"])
        e["critical"] = []
    for i in kids:
        top = max(kids[i], key=lambda c: byid[c]["descendants"])
        byid[top]["main"] = True
    for e in entries: e.setdefault("main", False)
    os.makedirs(os.path.join(OUT, "by-eco"), exist_ok=True)
    os.makedirs(os.path.join(OUT, "families"), exist_ok=True)
    dump = lambda p, o: open(os.path.join(OUT, p), "w", encoding="utf-8").write(json.dumps(o, ensure_ascii=False, separators=(",", ":")))
    dump("index.json", [{k: e[k] for k in ("id", "eco", "name", "family", "ply", "level", "side", "parent", "main", "descendants")} for e in entries])
    for L in "ABCDE":
        dump(f"by-eco/{L}.json", [e for e in entries if e["eco"][0] == L])
    fam = {}
    for e in entries: fam.setdefault(e["family"], []).append(e)
    flist = []
    for f, es in sorted(fam.items()):
        s = slug(f)
        dump(f"families/{s}.json", es)
        flist.append({"family": f, "slug": s, "lines": len(es), "eco": sorted({x["eco"] for x in es}), "side": es[0]["side"],
                      "roots": [x["id"] for x in es if not x["parent"] or byid[x["parent"]]["family"] != f]})
    dump("families.json", flist)
    print(len(entries), "lines", len(flist), "families")

main()
