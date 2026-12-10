import csv, gzip, io, json, os, shutil, sys, tempfile

src = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), "..", "puzzles", "all")
CHUNK = 20000
COLS = ["id", "fen", "moves", "rating", "popularity", "plays", "themes", "openings"]

def rows():
    if src.endswith(".zst"):
        import zstandard
        with open(src, "rb") as f:
            t = io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(f), encoding="utf-8")
            yield from csv.DictReader(t)
    else:
        with open(src, encoding="utf-8") as f:
            yield from csv.DictReader(f)

tmp = tempfile.mkdtemp()
handles, total = {}, 0
for r in rows():
    total += 1
    rating = int(r["Rating"])
    b = min(rating // 100 * 100, 3300)
    h = handles.get(b)
    if h is None:
        h = handles[b] = open(os.path.join(tmp, str(b)), "w", encoding="utf-8")
    rec = [r["PuzzleId"], r["FEN"], r["Moves"], rating, int(r["Popularity"]), int(r["NbPlays"]), r["Themes"], r.get("OpeningTags", "")]
    h.write(json.dumps(rec, ensure_ascii=False, separators=(",", ":")) + "\n")
for h in handles.values():
    h.close()

shutil.rmtree(out, ignore_errors=True)
index = {"columns": COLS, "chunk_size": CHUNK, "total": 0, "buckets": {}}
for b in sorted(handles):
    recs = [json.loads(l) for l in open(os.path.join(tmp, str(b)), encoding="utf-8")]
    recs.sort(key=lambda x: (-x[4], -x[5], x[0]))
    d = os.path.join(out, f"r{b}")
    os.makedirs(d, exist_ok=True)
    n = 0
    for i in range(0, len(recs), CHUNK):
        with gzip.open(os.path.join(d, f"{n:04d}.json.gz"), "wt", encoding="utf-8", compresslevel=9) as f:
            f.write(json.dumps(recs[i:i + CHUNK], ensure_ascii=False, separators=(",", ":")))
        n += 1
    index["buckets"][str(b)] = {"count": len(recs), "chunks": n}
    index["total"] += len(recs)
    del recs
assert index["total"] == total, (index["total"], total)
with open(os.path.join(out, "index.json"), "w", encoding="utf-8") as f:
    json.dump(index, f, separators=(",", ":"))
shutil.rmtree(tmp)
print(total, "puzzles in", len(index["buckets"]), "rating buckets")
