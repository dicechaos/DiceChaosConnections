<p align="center">
  <img src="build/icon.svg" width="96" height="96" alt="Dice Chaos Connections D20 Graph Emblem" />
</p>

<h1 align="center">Dice Chaos Connections</h1>

<p align="center">
  <strong>Offline TTRPG Campaign Mind-Map, Conspiracy Board &amp; Zero-Spoiler 2nd-Screen Player Display</strong>
</p>

<p align="center">
  <a href="https://github.com/dicechaos/DiceChaosConnections/releases/latest"><img src="https://img.shields.io/github/v/release/dicechaos/DiceChaosConnections?include_prereleases&style=flat-square&label=download" alt="Latest Release" /></a>
  <a href="https://github.com/dicechaos/DiceChaosConnections/actions"><img src="https://img.shields.io/github/actions/workflow/status/dicechaos/DiceChaosConnections/release.yml?branch=main&style=flat-square&label=build" alt="Build Status" /></a>
  <a href="https://dicechaos.com"><img src="https://img.shields.io/badge/website-dicechaos.com-4f46e5?style=flat-square" alt="dicechaos.com" /></a>
  <a href="https://github.com/dicechaos/DiceChaosDisplay"><img src="https://img.shields.io/badge/companion%20app-Dice%20Chaos%20Display-10b981?style=flat-square" alt="Dice Chaos Display" /></a>
  <a href="https://github.com/dicechaos/DiceChaosMaps"><img src="https://img.shields.io/badge/companion%20app-Dice%20Chaos%20Maps-d97706?style=flat-square" alt="Dice Chaos Maps" /></a>
  <a href="https://github.com/dicechaos/DiceChaosMasters"><img src="https://img.shields.io/badge/companion%20app-Dice%20Chaos%20Masters-8b5cf6?style=flat-square" alt="Dice Chaos Masters" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/dicechaos/DiceChaosConnections?style=flat-square&v=gpl3" alt="GPL-3.0 License" /></a>
</p>

---

**Dice Chaos Connections** is a free, open-source (**GPL-3.0**), local-first desktop studio built by **[Dice Chaos](https://dicechaos.com)** for Dungeon Masters, Game Masters, worldbuilders, and tabletop groups who love rolling real handcrafted polyhedral dice around the table. Map out NPCs, factions, territories, clues, secret plots, and edge-to-edge relationships on an infinite tactile canvas—then broadcast a **strictly sanitized, zero-spoiler 2nd-Screen Player Window** straight to your table TV, projector, or Discord/OBS stream in real time, with zero accounts, zero cloud lock-in, and zero subscriptions.

> **Part of the Dice Chaos Tabletop Suite:** Built side-by-side with **[Dice Chaos Display](https://github.com/dicechaos/DiceChaosDisplay)** (offline 4K/8K tabletop TV battlemap studio with feathered Fog of War & true 1-inch physical miniature calibration), **[Dice Chaos Maps](https://github.com/dicechaos/DiceChaosMaps)** (free offline TTRPG battlemap & World Atlas cartography studio with multi-story raycast lighting, 3,857 bundled CC0 assets & true 1-inch tabletop TV export), and **[Dice Chaos Masters](https://github.com/dicechaos/DiceChaosMasters)** (free offline parametric 3D polyhedral dice master, matched insert blank & MSLA resin support CAD studio). Plan your world, NPCs, factions, and conspiracy webs in *Connections*, craft multi-story battlemaps and parchment world atlases in *Maps*, run tactical encounters right under your miniatures in *Display*, and forge custom sharp-edge resin dice masters in *Masters*—or equip your party at **[dicechaos.com](https://dicechaos.com)**. Found a bug or have a feature request? [Open an issue on GitHub](https://github.com/dicechaos/DiceChaosConnections/issues).

---

## Download & Install

1. Grab the latest installer (`dice-chaos-connections-1.4.1-setup.exe` or self-contained portable `dice-chaos-connections-1.4.1-win-x64-portable.zip`, plus macOS `.dmg` and Linux `.AppImage` / `.deb`) from **[GitHub Releases](https://github.com/dicechaos/DiceChaosConnections/releases/latest)**.
2. Launch **`DiceChaosConnections.exe`**—it opens out of the box with the 3-pass polished interactive ***The Hobbit: Eve of Five Armies*** showcase campaign (43 Overmap nodes across 7 group shapes + 8 nested maps + on-canvas Pinned Lore Boxes), alongside built-in flagship showcases in `File ▾ → Load Showcase Map…`: ***The Lord of the Rings: War of the Ring*** (51 Overmap nodes, 37 nested maps up to 4 levels deep, 83 Lore Boxes, 8 chapters) and ***Dune: Chronicles of Muad'Dib (Dune & Messiah)*** (57 Overmap nodes, 30 nested maps up to 3 levels deep, 79 Lore Boxes, 6 portal nodes, 21 portal chips, 4 custom semantic verbs, and 7 chapters), plus an opt-in **5-Step Feature Tour** (`Tour` button in the top bar).

> **Windows SmartScreen / macOS Gatekeeper Note:** Because builds are not yet signed with a commercial EV certificate:
> - **Windows:** If *"Windows protected your PC"* appears on first launch, click **More info** -> **Run anyway**.
> - **macOS:** Right-click (or Control-click) the app -> **Open** on first launch.

---

## Key Features

### Tactile Mind-Map & Conspiracy Canvas
- **1-Step Creation:** Double-click empty canvas to spawn an entity, or drag any connection point into empty space to create and link a new card in one motion.
- **Customizable & Movable Connection Points (Entities, Groups & Labels):** Left-click any connection point badge to edit or rename it inline (`Alt+Drag` directly around borders, `Ctrl+Alt+Click` safe quick-delete guard), restyle any of the **8 pre-populated entity points**, **8 label border points**, or unlimited custom points (*East Gate*, *Secret Postern*, *Parley Point*, etc.) with attached lines following automatically.
- **Curve Anchor Ergonomics & 360° Endpoint Dragging:** Double-click any connection line to drop a snapped curve anchor cleanly above labels and cards, drag zoom-compensated handles comfortably even when zoomed far out, right-click anchors or endpoints (`Insert Before/After`, `Align`, `Snap to Line`, `Straight`/`Smooth`, `Create Custom Port Here`, `Swap`), or customize per-point **Shape**, **Size**, **Color**, **Visibility**, and **Apply Style to All Points**.
- **Configurable Drag Jump Distance & Grid Snap (`G`):** Choose `Free (1px)` or `4px`–`48px` drag snap steps from the top bar or canvas right-click menu, hold `Alt` mid-drag to invert snapping on the fly, and keep background grids automatically harmonized per theme.
- **Manual Card Resizing & Layer Stacking (`[` / `]`):** Drag corners/edges (`140×52 px` to `640×520 px`), batch-match dimensions across selected cards, and step overlapping cards *Forward*, *Backward*, *To Front* (`Ctrl+]`), or *To Back* (`Ctrl+[`) across a strict 5-band z-index pipeline so connection lines never sink behind group backgrounds.
- **7 Shapes, Custom Colors & 40 Status Icons:** Customize shapes (*Rounded*, *Box*, *Sticky*, *Pill*, *Leaf*, *Arch*, *Oval*), background colors with automatic WCAG light/dark text contrast, and 40 TTRPG status markers (`Skull`, `Crown`, `Flame`, `Swords`, `Lock`, etc.).
- **Edge-to-Edge ("Conspiracy") Links & Semantic Meta-Verbs:** Connect entities *directly to another relationship pill* (`Alt+Drag` around label pill borders with entity-parity connection points), tag any edge with built-in or campaign-defined **Custom Meta-Verbs** (*Corrupts*, *Severs*, *Cloaks*, *Reveals*, *Weaponizes*, *Amplifies*, custom arrowheads & Legend Solo Verb filter), automatic closest-handle attachment, draggable spline waypoints (moving in lockstep during multi-select drags), and movable labels.
- **On-Canvas Pinned Lore Boxes (Entities & Connections):** Toggle any **Public**, **Rumors**, **DM Secret**, **Party**, or **POV** lore block on an entity or connection onto the canvas as a movable, resizable lore card tied directly to the parent entity/connection in the underlying graph—with optional **Narrator / Source Attribution**, toggleable curved/straight/dashed/solid/dotted leader lines, curve waypoints, `Alt+Drag` perimeter port sliding, right-click context menu parity, inline editing, and clickable `[[Wiki-Links]]`.

### Connectable Group Regions & Factions
- **True Connectable Containers (`Ctrl+G`) & 7 Group Shapes:** Group cities, factions, dungeon wards, or army hosts in **7 geometric frame shapes** (`Rounded`, `Sharp Box`, `Beveled Banner`, `Arch`, `Circle / Oval`, `Hexagon`, `Octagon`) with configurable **`Top | Bottom` headers**, rim-snapped status pills, editable perimeter connection points rendered above strokes (`Label Side: Inside | Outside` toggle), synchronized member + waypoint dragging, and position locking.
- **Rich Region Styling & 2D Crest / Banner Framing:** 7 tabletop region tints + custom hex colors & opacity (`8%–50%`), crest badges or frame banners with **Size (`10%–100%`)**, **Fit** (`Fill` vs. `Fit Crest`), **Vertical** (`Top` / `Center` / `Bottom`), and **Horizontal** (`Left` / `Center` / `Right` + `0%–100%` slider) positioning, status markers, and 1-click **Tidy Grid** / **Fit Bounds** / **Select All**.

### Stacked / Nested ("Inception") Entity & Group Mind Maps
- **Multiple Nested Sub-Maps per Entity & Group:** Attach one or more public or secret POV sub-maps to any character, faction, or region group (`Create Blank Sub-Map`, `Attach / Import Sub-Map (.dcmind / .json)` with `Attach as New`, `Merge Updates`, or `Replace Existing`, or `Pack Members into Sub-Map…`), browse up to 3 inline color-coded pills + `+N` overflow portal popover, reorder maps in the Sidebar (`↑`/`↓`), switch siblings directly from the Breadcrumb bar, and use Anchor group badges & empty-group portals cleanly.
- **Live Overmap Entity Sync & Local POV Notes:** Auto-matches shared entities by **Name** and **Alias** on import (`Merge` or `Replace` modes), keeps core identity & lore live-synced with the Overmap (`↗ Overmap` quick-jump pill), preserves local sub-map layout plus private **`POV Notes (This Sub-Map Only)`**, lets you **Promote to Overmap** in 1 click, and prompts cleanly (**This Map Only** vs. **Delete From All Maps**) whenever deleting a linked entity.
- **Atlas Navigator, Cross-Map Portals & Multi-POV Lenses:** Browse the entire campaign map tree in the collapsible **Atlas Navigator Drawer** (search, `All | Public | Private` filter, full right-click authoring menu), tag sub-maps with color-coded **Lens Tags**, inspect entities across all maps in the **Entity POV Matrix**, compare any two sub-maps side by side with **Rashomon POV Compare**, drop standalone **Cross-Map Portal Gateway** nodes or tidy **`+N` Portal Link Popovers** (with `dmOnly` shortcuts, arrival node focus & 1-click *Create Return Portal*), and run the **Campaign Health Audit** with **Spoiler Watchlist** scrubbing.
- **Global Search, `[[Wiki-Links]]` & Zero-Spoiler Privacy:** `Ctrl+K` search, `[[` autocomplete, backlinks, and rename refactoring span the Overmap and all accessible sub-maps; Private sub-maps are strictly stripped before reaching Player View, the 2nd-Screen Player TV, Player Handout `.dcmind` files, or Player Dossiers, while Public sub-maps remain browsable and export neatly into Markdown, Obsidian (`Sub-Maps/<Owner>/`), and PDF dossiers.

### TTRPG Sheets, Portraits & `[[Wiki-Links]]`
- **Built-In + Custom Categories:** Ships with *PC*, *NPC*, *Location*, *Item*, *Organization*, and *Event*, plus unlimited custom categories mapped to 5 structured sheet archetypes (Party Standing, Ancestry, Class/Role, AC/HP, Voice Cue, Rarity, Attunement, Danger Tier, Quest Status, etc.).
- **4-Tier Notes:** Separate **Public Lore**, **Rumors & Whispers** (player-visible with optional narrator attribution), **DM Secret Notes** (never exposed to players), and collaborative **Party Notes**.
- **Self-Contained WebP Portraits:** Embedded directly inside your `.dcmind` campaign file (*Circular Token*, *Full-Bleed Card Banner*, or *Handout Only*) so campaigns stay single-file portable with zero broken image paths and double-click open directly into the studio (with full legacy `.json` compatibility).
- **Obsidian-Style `[[Wiki-Links]]` & Backlinks:** Type `[[` in any note for live autocomplete supporting `[[Aliases]]` and `[[Target|Display Text]]`, automatic rename refactoring across the entire graph, and an automatic **Mentioned-In Backlinks** panel.

### Zero-Spoiler 2nd-Screen Player Window & Home Conspiracy Edition
- **Pop-Out Player Screen:** Dedicated secondary window for table TVs, projectors, or Discord/OBS screen-sharing. Hidden items, DM secrets, and non-public connection point labels are stripped *before* leaving the GM state.
- **Live Table Controls:** Pause/resume live sync while making secret edits, sync the players' camera to your view, pop up cinematic **Spotlight Cards**, or tease **`???` Mystery Portraits** with 1-click *Reveal True Identity*.
- **Two-Way Party Conspiracy Workflow:** Export a **Spoiler-Free Player Handout `.dcmind`** for players to explore at home, add **Party Notes**, and pin **`Theory` Cards/Links**—then non-destructively **Merge Party Notes** back into your master DM file.

### Campaign Timeline ("Session Time Machine")
- **Session Checkpoints & Visual Diffs:** Save snapshots after each session, preview past sessions safely in read-only mode, compare any two checkpoints with `+ New`, `~ Changed` (field-by-field before/after diffs), and `Removed` highlights, or restore a checkpoint to live.

### Dossier Exports, Data Import Studio & High-DPI Posters
- **Import Data Studio (`File ▾ → Import Data…`):** Bootstrap or enrich maps in seconds from **Obsidian Vaults** (`.md` + YAML frontmatter + DM Secrets isolation + local portraits + toggleable `[[Wiki-Links]]`), **Obsidian JSON Canvas (`.canvas`)** with native positions/groups preserved, **CSV / TSV Spreadsheets** (Entities + Kumu-style Connections with column mapping & starter templates), or **Pasted Outlines & Mermaid Diagrams** (`flowchart` / `subgraph` / `mindmap`)—with **Clustered / Layered / Grid** auto-layout, smart Name/Alias merging into open space, and single-step `Ctrl+Z` undo.
- Export in either **Player-Safe** or **Full DM** scope:
  - **Obsidian Vault Folder:** Markdown notes sorted by category with YAML frontmatter, native `[[Wiki-Links]]`, and extracted `assets/` art ready for Obsidian's Graph View.
  - **Markdown Compendium (`.md`)** & **Print-Styled Lorebook (`.pdf`)**.
  - **High-DPI Map Poster (`.png`):** Auto-fitted full map or current screen at `1×`–`3×` resolution with optional theme-matched Title & Legend stamps—ready for printing or loading straight onto your tabletop TV in **[Dice Chaos Display](https://github.com/dicechaos/DiceChaosDisplay)**.

### 4 Tabletop Themes, 60fps Weak-GPU Performance & Built-In GitHub Auto-Updates
- Switch canvas themes per campaign (**Modern Studio**, **Dark Arcane**, **Parchment & Ink**, **Detective Corkboard**) alongside Light/Dark UI chrome.
- **60fps Pan & Zoom Engine (`File ▾ → Canvas Performance`):** GPU-friendly 60fps CSS background grid, deduplicated SVG arrowhead markers, lazy connection proxies, compositor motion fast-path, zoom-safe rendering keeping waypointed edges, Bezier arches, and Lore Boxes visible at every zoom level, and performance presets (`Auto` balanced default, `Low-Spec` max-FPS mode for older laptops/integrated GPUs, or `High Quality`).
- **Built-In GitHub Auto-Updater (`File ▾ → Check for Updates…`):** Optional read-only check on startup (fails silently when offline, zero telemetry), XSS-safe in-app Release Notes viewer, 1-click self-updating with differential `.blockmap` + SHA-512 verification on Windows (NSIS) & Linux (AppImage), clean GitHub Release download prompts on unsigned macOS / Portable ZIP / `.deb`, and an unsaved-campaign **Save Campaign & Restart** safety guard.
- **Smart Toggleable Auto-Save:** Crash-safe atomic file writes, toggleable **Auto-Save** switch in the header & `Ctrl+K`, instant `Ctrl+S` (`Save`), and `Ctrl+Shift+S` (`Save As…`).

---

## Quick Shortcuts

| Shortcut / Gesture | Action |
| :--- | :--- |
| **Double-Click Empty Canvas** | Create new entity at cursor |
| **Drag Connection Point to Empty Space** | Quick-create & auto-connect new entity |
| **Left-Click Badge · `Ctrl+Alt+Click` · `Alt+Drag`** | Edit/rename port badge inline · Safe quick-delete · Slide point around border (entities, groups & labels) |
| **Double-Click Line · Right-Click Anchor/Endpoint** | Drop snapped curve anchor · Open curve alignment, port creation & routing menu |
| **Drag Selected Line Endpoint** | Slide endpoint 360° around any border or reconnect to another card/group |
| **`G` (or Hold `Alt` while dragging)** | Toggle Drag Grid Snap (`Free`–`48px`) / Temporarily invert snap |
| **Drag Card Corner / Edge** | Resize selected unlocked entity card (`W × H`) |
| **`Ctrl+G` / `Ctrl+Shift+G`** | Group selected entities / Ungroup (keeping entities) |
| **`[` / `]` · `Ctrl+[` / `Ctrl+]`** | Step Backward / Forward · Send to Back / Bring to Front |
| **`[[` inside Lore / Notes** | Autocomplete clickable `[[Entity]]` or `[[Entity\|Text]]` wiki-link |
| **`Ctrl+K` / `Ctrl+F`** | Open unified Search, `#Tags` & Command Palette |
| **`Alt+←`** | Navigate up one level from a nested entity sub-map |
| **`Alt+1` … `Alt+9`** | Fly camera to saved View Bookmark `1`–`9` |
| **`M`** | Toggle corner MiniMap radar |
| **`Ctrl+S` / `Ctrl+Shift+S`** | Save active campaign / Save Campaign As new `.dcmind` (supports legacy `.json`) |
| **`Ctrl+Z` / `Ctrl+Y`** | Undo / Redo (50 steps) |
| **`Ctrl+C` / `Ctrl+X` / `Ctrl+V` / `Ctrl+D`** | Copy, Cut, Paste, or Duplicate selection with internal links |
| **`?`** | Open Studio Shortcuts, Tour & Starter Demo loader |

---

## Development & Building From Source

Requires **Node.js 20+** and **npm**.

```bash
# Install dependencies
npm install

# Start hot-reloading Electron + Vite dev studio
npm run dev

# Run TypeScript checks & production bundle
npm run build

# Package OS installers (outputs to dist/)
npm run build:win     # Windows (.exe NSIS installer & portable .zip)
npm run build:mac     # macOS (.dmg)
npm run build:linux   # Linux (.AppImage, .deb)
```

---

## Links & Feedback

- **Handmade Dice & Tabletop Gear:** [dicechaos.com](https://dicechaos.com)
- **Companion 4K/8K TV Battlemap Studio:** [Dice Chaos Display](https://github.com/dicechaos/DiceChaosDisplay)
- **Companion Battlemap & World Atlas Studio:** [Dice Chaos Maps](https://github.com/dicechaos/DiceChaosMaps)
- **Companion 3D Dice Master CAD Studio:** [Dice Chaos Masters](https://github.com/dicechaos/DiceChaosMasters)
- **Bug Reports & Feature Requests:** [GitHub Issues](https://github.com/dicechaos/DiceChaosConnections/issues)
- **License:** GNU General Public License v3.0 (GPL-3.0) — Copyright © 2026 dicechaos (Gus). See [LICENSE](./LICENSE).
