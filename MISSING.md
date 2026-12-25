# Missing items (fill in before launch)

Per `SKILL.md`: never invent cafe facts, prices or photos. Everything below is a clearly marked placeholder and must be replaced with real cafe content by the owner.

## Room photos (`public/cafe/room/`) — Added
- `front.jpg`, `right.jpg`, `back.jpg`, `left.jpg`, `floor.jpg`, `ceiling.jpg` are present (1024×1024).

## Optional table & menu media (`public/cafe/`)
- `public/cafe/tables/<tableId>.jpg` — optional seated 360 photo per table (2:1 equirectangular)
- `public/cafe/menu/<dishId>.jpg` — dish photo (optional)
- `public/cafe/menu/<dishId>.glb` — optional 3D dish model (under 3 MB)

## Cafe data (`src/data/cafe.json`)
All values in `src/data/cafe.json` are placeholders and must be replaced:
- `name` — `"[CAFE NAME]"`
- `oneLine` — one-line tagline
- `whatsapp` — WhatsApp number with country code (used for `wa.me` booking requests)
- `hours` — opening hours per day
- `tables[]` — real table ids, labels, capacities, and 3D positions
- `menu[]` — real dish names, categories, prices (currently all `0`), and `glb` / `photo` paths
- `events[]` — event modes (`Day`, `Candlelight dinner`, `Birthday` are samples)
