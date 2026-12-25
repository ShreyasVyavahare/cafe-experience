# Missing items (fill in before launch)

Per SKILL.md: never invent cafe facts, prices or photos. Everything below is a clearly marked placeholder
and must be replaced with real cafe content by the owner.

## Photos (place in `public/cafe/`)
- `public/cafe/room/front.jpg` — front wall photo (straight on, level, whole wall)
- `public/cafe/room/right.jpg` — right wall photo
- `public/cafe/room/back.jpg` — back wall photo
- `public/cafe/room/left.jpg` — left wall photo
- `public/cafe/room/floor.jpg` — floor photo
- `public/cafe/room/ceiling.jpg` — ceiling photo
- `public/cafe/tables/<tableId>.jpg` — optional seated 360 photo per table (2:1)
- `public/cafe/menu/<dishId>.jpg` — dish photo (optional)
- `public/cafe/menu/<dishId>.glb` — optional 3D dish model (under 3 MB)

## Cafe data (`src/data/cafe.json`)
All values in `src/data/cafe.json` are placeholders and must be replaced:
- `name` — "[CAFE NAME]"
- `oneLine` — one-line tagline
- `whatsapp` — WhatsApp number with country code (used for `wa.me` booking requests)
- `hours` — opening hours per day
- `tables[]` — real table ids, labels, capacities
- `menu[]` — real dish names, categories, prices (currently all `0`)
- `events[]` — event modes (Day, Candlelight dinner, Birthday are samples)

## Notes
- Colours should be taken from the cafe's photos once they exist.
- A link with `?menu=1` opens the menu directly (for table QR codes).
