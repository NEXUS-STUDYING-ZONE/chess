# Nexus - The Private Chess Club

A static, framework-free chess site: play the computer, local or online games, solve puzzles, learn openings and review games with Stockfish.

## Structure

| Path | Purpose |
| --- | --- |
| `index.html` | Page shell and script loading order |
| `css/base.css` | Original layout and components |
| `css/nexus.css` | Themes, glass surfaces, board styling, Game Review UI |
| `js/assets.js` | Theme images, piece sets, board assets |
| `js/core.js` | State, storage, accounts, helpers |
| `js/engine.js` | Chess rules and the built-in fallback engine |
| `js/board.js`, `js/game.js` | Board rendering and game flow |
| `js/viewer.js` | Opening viewer |
| `js/online.js` | Online games |
| `js/pages.js`, `js/router.js` | Pages and navigation |
| `js/palette.js`, `js/sparks.js` | Search palette and particle effects |
| `js/stockfish.js` | Stockfish worker wrapper and computer opponent |
| `js/analysis.js` | Game Review: PGN import, move classification, accuracy |
| `engine/` | Stockfish 19 lite (single-threaded WebAssembly) |
| `assets/` | Images, classification icons, piece sets |

## Run locally

The Stockfish worker needs HTTP, so open the site through a local server:

```
python3 -m http.server 8000
```

Without a server (or if WebAssembly is unavailable) the site falls back to the built-in engine.

## Move classification

Move classes follow the expected-points model that Chess.com documents: Best 0, Excellent up to 0.02, Good up to 0.05, Inaccuracy up to 0.10, Mistake up to 0.20, Blunder above that. Brilliant (a good piece sacrifice), Great (the only strong move), Miss and Book use extra rules. The results come from Stockfish, but Chess.com's exact thresholds are not public, so labels can differ from theirs.

See `NOTICE.md` for third-party licenses.
