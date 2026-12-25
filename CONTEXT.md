# Cafe Experience — Project Context & Progress

This file preserves architecture, asset state, and phase progress so work can resume seamlessly across sessions.

## Requirements Source
- Spec: `../SKILL.md` (`cafe-experience` skill)
- Stack: Vite, React 19, TypeScript, `three`, `@react-three/fiber`, `@react-three/drei`, `gsap` (ScrollTrigger), `zustand`, plain CSS.
- Target: Mobile-first 3D cafe website for customers in Pune to explore the cafe, pick a table, preview event modes, pre-order from menu, and send a WhatsApp (`wa.me`) booking request.

## Assets Status
### Room (`public/cafe/room/`) — READY (all 1024×1024, ~120–283 KB)
- `front.jpg`: Espresso bar & pastry display counter (`-Z` wall)
- `back.jpg`: Entrance glass-panel wooden door (`+Z` wall)
- `left.jpg`: Banquette seating wall with 6 botanical frames (`-X` wall)
- `right.jpg`: Twin wood-framed windows looking out at trees (`+X` wall)
- `floor.jpg`: Terracotta hexagonal tile floor (`-Y`)
- `ceiling.jpg`: Cream ceiling with dark wood beams (`+Y`)

### Missing / Placeholder Assets (see `MISSING.md`)
- `public/cafe/menu/d1.jpg`–`d6.jpg`: Real dish photos added (36–104 KB each).
- `public/cafe/tables/<tableId>.jpg` (optional seated 360, 2:1)
- `public/cafe/menu/<dishId>.glb` (optional custom `.glb`; procedural 3D models built in `DishModels.tsx` for `d1`–`d6`)
- `src/data/cafe.json`: placeholder cafe name, tagline, WhatsApp number, hours, and dish prices (`0`).

## Visual Palette (sampled from room photos)
- Sage wall: `#7E8B63`
- Warm wood: `#5C3B24`
- Terracotta floor: `#B86B49`
- Cream background: `#FAF6EE`
- Brass accent: `#C49B4B`
- Espresso text: `#2E231B`

## Phase Checklist
- [x] **Phase 1** (`43cce76`): Scaffold, `cafe.json` placeholders, `MenuSheet`, `Booking` WhatsApp request, `?menu=1` QR link.
- [x] **Phase 2**: Room box (`6m × 3.4m × 6m`), 3D tables & chairs from `cafe.json`, camera controls inside room, sampled cafe palette.
- [x] **Phase 3**: GSAP ScrollTrigger walkthrough (entrance -> room overview -> each table -> menu), progress indicator, Skip to booking.
- [x] **Phase 4**: Table view (tap marker -> glide to seat, seated 360 fallback if `<tableId>.jpg` exists), Event modes (Day, Candlelight dinner, Birthday — lighting + "Sample setup" props), Book this table, Back.
- [x] **Phase 5**: 3D dishes (`.glb` modal/viewer + placed dishes on selected table), loading states, WebGL fallback photo gallery, performance pass (on-demand rendering, DPR <= 2, reduced motion).

## Architecture Notes
- Store: `src/store/useCafeStore.ts`
- Screens: `entrance` -> `explore` (lazy-loaded 3D walkthrough / table view / WebGL fallback gallery) -> `booking`
- Scene components: `src/components/scene/{CafeRoom,CafeTables,CameraRig,EventLighting,TablePanorama,PlacedDishes}.tsx`
- Overlays: `MenuSheet.tsx`, `Dish3DModal.tsx` (lazy-loaded)
- Phone back button & `?menu=1` handled in `App.tsx`.
