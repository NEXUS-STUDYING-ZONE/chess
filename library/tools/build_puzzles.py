import csv, io, json, os, sys, collections, heapq, argparse

ap = argparse.ArgumentParser()
ap.add_argument("src", help="lichess_db_puzzle.csv or lichess_db_puzzle.csv.zst")
ap.add_argument("--cap-theme", type=int, default=150, help="max puzzles per theme per 100-rating bucket")
ap.add_argument("--cap-opening", type=int, default=400, help="max puzzles per opening tag")
ap.add_argument("--out", default=os.path.join(os.path.dirname(__file__), "..", "puzzles"))
a = ap.parse_args()

def rows():
    if a.src.endswith(".zst"):
        import zstandard
        with open(a.src, "rb") as f:
            t = io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(f), encoding="utf-8")
            yield from csv.DictReader(t)
    else:
        with open(a.src, encoding="utf-8") as f:
            yield from csv.DictReader(f)

heaps = collections.defaultdict(list)
oheaps = collections.defaultdict(list)
total = 0
for r in rows():
    total += 1
    rating = int(r["Rating"]); pop = int(r["Popularity"]); plays = int(r["NbPlays"])
    key = (pop, plays)
    rec = [r["PuzzleId"], r["FEN"], r["Moves"], rating, pop, plays, r["Themes"], r.get("OpeningTags", "")]
    bucket = min(rating // 100 * 100, 3300)
    for th in r["Themes"].split():
        h = heaps[(th, bucket)]
        item = (key, r["PuzzleId"], rec)
        if len(h) < a.cap_theme: heapq.heappush(h, item)
        elif key > h[0][0]: heapq.heapreplace(h, item)
    for tag in r.get("OpeningTags", "").split():
        h = oheaps[tag]
        item = (key, r["PuzzleId"], rec)
        if len(h) < a.cap_opening: heapq.heappush(h, item)
        elif key > h[0][0]: heapq.heapreplace(h, item)

cols = ["id", "fen", "moves", "rating", "popularity", "plays", "themes", "openings"]
os.makedirs(os.path.join(a.out, "by-theme"), exist_ok=True)
os.makedirs(os.path.join(a.out, "by-opening"), exist_ok=True)
dump = lambda p, o: open(os.path.join(a.out, p), "w", encoding="utf-8").write(json.dumps(o, ensure_ascii=False, separators=(",", ":")))
themes = collections.defaultdict(dict)
for (th, b), h in heaps.items():
    themes[th][b] = sorted((x[2] for x in h), key=lambda r: r[3])
index = {"source_total": total, "columns": cols, "themes": {}, "openings": {}}
for th, bs in themes.items():
    allp = [p for b in sorted(bs) for p in bs[b]]
    seen, uniq = set(), []
    for p in allp:
        if p[0] not in seen: seen.add(p[0]); uniq.append(p)
    dump(f"by-theme/{th}.json", {"columns": cols, "puzzles": uniq})
    index["themes"][th] = len(uniq)
for tag, h in oheaps.items():
    ps = sorted((x[2] for x in h), key=lambda r: r[3])
    dump(f"by-opening/{tag}.json", {"columns": cols, "puzzles": ps})
    index["openings"][tag] = len(ps)
dump("index.json", index)
print(total, "source puzzles;", len(index["themes"]), "themes;", len(index["openings"]), "opening tags")
