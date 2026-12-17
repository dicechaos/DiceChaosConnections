## Dice Chaos Connections — `v1.3.0` Multi-Nested Sub-Maps, Pinned Lore Boxes, `.dcmind` Format, Import Data Studio & Dune Messiah Showcase

Welcome to **`v1.3.0`** of **Dice Chaos Connections** by **[Dice Chaos](https://dicechaos.com)**!

**Dice Chaos Connections** is a free, open-source (**GPL-3.0**), offline-first TTRPG campaign mind-map, detective conspiracy board, and spoiler-safe **2nd-Screen Live Player Display** built for Dungeon Masters, Game Masters, worldbuilders, and tabletop groups rolling real **[Dice Chaos](https://dicechaos.com)** polyhedral dice around the table.

> **Part of the Dice Chaos Tabletop Suite:** Pair **Dice Chaos Connections** with **[Dice Chaos Display](https://github.com/dicechaos/DiceChaosDisplay)** (offline 4K/8K battlemap studio, looping video scene player, feathered Fog of War & true 1-inch physical miniature TV calibrator), **[Dice Chaos Maps](https://github.com/dicechaos/DiceChaosMaps)** (free offline TTRPG battlemap & World Atlas cartography studio with multi-story raycast lighting, 3,857 bundled CC0 assets & true 1-inch tabletop TV export), and **[Dice Chaos Masters](https://github.com/dicechaos/DiceChaosMasters)** (free offline parametric 3D polyhedral dice master, matched insert blank & MSLA resin support CAD studio)!

---

### Downloads
- **Windows (x64):**
  - **[dice-chaos-connections-1.3.0-setup.exe](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.3.0/dice-chaos-connections-1.3.0-setup.exe)** *(One-click installer with built-in auto-updates — Recommended)*
  - **[dice-chaos-connections-1.3.0-win-x64-portable.zip](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.3.0/dice-chaos-connections-1.3.0-win-x64-portable.zip)** *(Self-contained portable `.zip` — extract anywhere and run `DiceChaosConnections.exe`)*
- **macOS:**
  - **[dice-chaos-connections-1.3.0.dmg](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.3.0/dice-chaos-connections-1.3.0.dmg)** *(Disk image installer)*
- **Linux (x64):**
  - **[dice-chaos-connections-1.3.0.AppImage](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.3.0/dice-chaos-connections-1.3.0.AppImage)** *(Portable AppImage with built-in auto-updates)* or **[dice-chaos-connections_1.3.0_amd64.deb](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.3.0/dice-chaos-connections_1.3.0_amd64.deb)**
- **Integrity Verification:** **[SHA256SUMS.txt](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.3.0/SHA256SUMS.txt)**

> **OS Gatekeeper / SmartScreen Note:** Because builds are not yet signed with commercial code-signing certificates:
> - **Windows:** If *"Windows protected your PC"* appears on first launch, click **More info** -> **Run anyway**.
> - **macOS:** Right-click (or Control-click) the app -> **Open** on first launch.

---

### What's New in `v1.3.0`

#### Multiple Nested Sub-Maps per Entity & Group
- **Multi-POV & Multi-Visibility Nesting (`subMapIds[]`):** Attach multiple public or secret POV sub-maps directly to any character, location, faction, or group region—ideal for keeping both a Player-Safe briefing map and a hidden GM conspiracy map on the same node.
- **Clutter-Free Portal Pills & Popover:** Cards and groups show up to **3 inline color-coded pills** plus a compact **`+N` overflow portal popover**, alongside a **`NESTED MAPS (N)`** context menu section, Sidebar multi-map manager with **`↑` / `↓` reordering**, and a **Breadcrumb Sibling Switcher**.
- **Flexible Import Workflows & Strict Spoiler Scrubbing:** Importing onto an owner with existing nested maps lets you choose **Attach as New** alongside **Merge Updates** or **Replace Existing** (`SubMapImportModal`), while Private sub-maps are strictly stripped from Player View, the 2nd-Screen Player TV, Player Handout `.dcmind` exports, and Player Dossiers.

#### On-Canvas Pinned Lore Boxes (Entities & Connections)
- **Entity-True Lore Callout Cards:** Pin any **Public**, **DM Secret**, **Party**, or **POV** lore section from an entity or relationship line directly onto the canvas as a movable, resizable text box—while keeping every connection and link tied truthfully to the parent entity/edge in the underlying database.
- **Full Leader Line & Perimeter Port Parity:** Customize leader line style (**Curved** / **Straight**, **Dashed** / **Solid** / **Dotted**), drop **curve waypoints**, slide connection points around lore box borders with **`Alt+Drag`**, use full right-click context menu parity, edit inline, follow clickable `[[Wiki-Links]]`, and keep DM-only lore boxes strictly hidden in Player View.

#### Native `.dcmind` File Format & OS Association
- **Dedicated Campaign & Handout Format:** Campaigns and Player Handouts now save natively as **`.dcmind`** files with OS file associations registered across Windows, macOS, and Linux (`electron-builder.yml`) so double-clicking a `.dcmind` file opens it straight into Dice Chaos Connections, while retaining **full backwards-compatible `.json` loading** and regenerated `.dcmind` showcase files.

#### Import Data Studio (`File ▾ → Import Data…`)
- **4 Multi-Source Importers:** Bootstrap or enrich campaigns in seconds from **Obsidian Vaults** (`.md` notes + YAML frontmatter + DM Secrets isolation + local portraits + toggleable `[[Wiki-Links]]`), **Obsidian JSON Canvas (`.canvas`)** preserving native coordinates and groups, **CSV / TSV Spreadsheets** (Entities + Kumu-style Connections with column mapping & starter templates), or **Pasted Outlines & Mermaid Diagrams** (`flowchart` / `subgraph` / `mindmap`).
- **Smart Auto-Layout & Undo Safety:** Choose **Clustered**, **Layered**, or **Grid** layout modes, automatically merge matching Names/Aliases into open canvas space without overwriting existing positioning, and revert an entire import with single-step **`Ctrl+Z`** undo.

#### Flagship Showcases — *Dune: Chronicles of Muad'Dib (Dune & Messiah)* & Polished *The Hobbit*
- **Expanded Showcase — *Dune: Chronicles of Muad'Dib (Dune & Messiah)*:** Chronicles all of *Dune* through the culmination of *Dune Messiah* in the archival voice of **Princess Irulan**: **57 Overmap nodes**, **54 Overmap edges**, **17 nested maps up to 3 levels deep**, **7 Session Time Machine chapters**, `100%` explicit compass-rose port routing with zero card-crossing corridors, and full-bleed territorial heraldry SVG banners.
- **3-Pass QA Polish — *The Hobbit: Eve of Five Armies*:** Enriched with thoughtfully placed on-canvas Pinned Lore Boxes, expanded connection lore, clean spline spacing across all 7 group shapes, and 8 nested maps.

---

### Core Feature Highlights
- **Tactile Infinite Conspiracy & Campaign Canvas:** 1-step node & relationship creation, unified editable & customizable perimeter connection points, on-canvas Pinned Lore Boxes, 360° freeform endpoint dragging, configurable drag grid snap (`Free`–`48px`), manual card resizing (`W × H`), overlap-smart layer stacking, 7 card shapes, custom WCAG-contrasted background colors, 40 status markers, and edge-to-edge ("meta") connections.
- **Connectable Group Regions & Multi-Nested Maps (`Ctrl+G`):** Wrap wards, factions, or army hosts with 7 frame shapes, 2D crest/banner positioning, editable perimeter connection points, multiple nested sub-maps per entity/group (`Pack Members into Sub-Map…`), synchronized member dragging, position locking, and 1-click **Tidy Grid**.
- **60fps Weak-GPU Engine & Built-In GitHub Auto-Updates:** GPU-friendly `FastCanvasGrid`, lazy `EdgeProxyNode` mounting, `File ▾ → Canvas Performance` (`Auto` | `Low-Spec` | `Quality`), and optional read-only GitHub Releases update checking + 1-click `.blockmap` auto-updating.
- **Zero-Spoiler 2nd-Screen Player Window, Importers & Dossier Exports:** Live sanitized **2nd-Screen Player TV**, Spoiler-Free **Player Handouts** (`.dcmind` with non-destructive party note merges), **Import Data Studio**, Session Time Machine diffs, and **Obsidian Vault / Markdown / PDF / High-DPI PNG** exports.

---

### Feedback, Companion Tools & Handmade Dice
Running **Dice Chaos Connections** with your campaign group? Let us know how it goes!
- **Report bugs / request features:** [GitHub Issues](https://github.com/dicechaos/DiceChaosConnections/issues)
- **Companion 4K/8K TV battlemap studio:** [Dice Chaos Display](https://github.com/dicechaos/DiceChaosDisplay)
- **Companion battlemap & World Atlas studio:** [Dice Chaos Maps](https://github.com/dicechaos/DiceChaosMaps)
- **Companion 3D dice master CAD studio:** [Dice Chaos Masters](https://github.com/dicechaos/DiceChaosMasters)
- **Handcrafted dice & tabletop tools:** [dicechaos.com](https://dicechaos.com)
