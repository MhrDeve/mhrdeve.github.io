# Design System — MhrDeve

## Direction & World
- **Concept:** Interactive Cutting-Mat Desk — a daylight studio tabletop where MhrDeve's identity card, project cards, and blank upcoming index slips behave like real draggable, flingable matte paper objects.
- **Mode:** Experience — joyful, tactile, zero résumé clutter, zero static brochure walls.

## Color Tokens (`src/styles/tokens.css`)
- **Desk surface:** `--mat-bg` (`#e7e5de`) with subtle dot grid (`--mat-dot`).
- **Card stock:** `--paper` (`#faf9f5`), `--paper-alt` (`#f0eee7`), `--slip` (`#f5f2e8` ruled index slips).
- **Inks:** `--ink` (`#161816`), `--ink-secondary` (`#414640`), `--ink-muted` (`#555a53`).
- **Flat print accents:** `--cobalt` (`#1a4896`), `--forest` (`#174636`), `--ochre` (`#e2ad1d`), `--vermilion` (`#c73822`).

## Typography (`src/styles/fonts.css`)
- **Display:** `Bricolage Grotesque` (400–600, self-hosted variable `.woff2`).
- **Body / UI:** `Hanken Grotesk` (400–600, self-hosted variable `.woff2`).
- **Meta / Indices / Codes:** `Red Hat Mono` (400–500, self-hosted variable `.woff2`, `tabular-nums`).

## Zero-Code Content System
- **Source of truth:** `public/content.json` (loaded live at runtime — editable without rebuilding code).
- **In-browser editor:** `StudioEditor` (`Edit` button in dock, shortcut `E`, or `?edit`) supports live preview, local browser draft save, screenshot upload (resized to WebP data URL), project add/delete, `Download content.json`, and `Copy JSON`.
- **Cloud Git editing:** `.pages.yml` included for free **Pages CMS** (`pagescms.org`) integration once pushed to GitHub.
