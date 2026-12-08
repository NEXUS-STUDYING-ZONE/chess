# Library data

- `openings/` - 3,865 named opening lines (149 families, ECO A00-E99) from the Lichess chess-openings dataset (CC0). Each line has ECO, name, family, variation, PGN, UCI, SAN, EPD, parent/children, depth, main-line flag, level (heuristic) and an empty `critical` list.
- `puzzles/` - built from the Lichess puzzle database (CC0) with `tools/build_puzzles.py`.

Rebuild:

    python3 tools/build_openings.py
    python3 tools/build_puzzles.py lichess_db_puzzle.csv.zst
