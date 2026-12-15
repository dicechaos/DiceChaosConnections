## Dice Chaos Connections — `v1.2.0` Group Nested Maps, Geometric Frames, 2D Crest Framing & Label Ports

Welcome to **`v1.2.0`** of **Dice Chaos Connections** by **[Dice Chaos](https://dicechaos.com)**!

**Dice Chaos Connections** is a free, open-source (**GPL-3.0**), offline-first TTRPG campaign mind-map, detective conspiracy board, and spoiler-safe **2nd-Screen Live Player Display** built for Dungeon Masters, Game Masters, worldbuilders, and tabletop groups rolling real **[Dice Chaos](https://dicechaos.com)** polyhedral dice around the table.

> **Part of the Dice Chaos Tabletop Suite:** Pair **Dice Chaos Connections** with **[Dice Chaos Display](https://github.com/dicechaos/DiceChaosDisplay)** (offline 4K/8K battlemap studio, looping video scene player, feathered Fog of War & true 1-inch physical miniature TV calibrator), **[Dice Chaos Maps](https://github.com/dicechaos/DiceChaosMaps)** (free offline TTRPG battlemap & World Atlas cartography studio with multi-story raycast lighting, 3,857 bundled CC0 assets & true 1-inch tabletop TV export), and **[Dice Chaos Masters](https://github.com/dicechaos/DiceChaosMasters)** (free offline parametric 3D polyhedral dice master, matched insert blank & MSLA resin support CAD studio)!

---

### Downloads
- **Windows (x64):**
  - **[dice-chaos-connections-1.2.0-setup.exe](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.2.0/dice-chaos-connections-1.2.0-setup.exe)** *(One-click installer with built-in auto-updates — Recommended)*
  - **[dice-chaos-connections-1.2.0-win-x64-portable.zip](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.2.0/dice-chaos-connections-1.2.0-win-x64-portable.zip)** *(Self-contained portable `.zip` — extract anywhere and run `DiceChaosConnections.exe`)*
- **macOS:**
  - **[dice-chaos-connections-1.2.0.dmg](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.2.0/dice-chaos-connections-1.2.0.dmg)** *(Disk image installer)*
- **Linux (x64):**
  - **[dice-chaos-connections-1.2.0.AppImage](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.2.0/dice-chaos-connections-1.2.0.AppImage)** *(Portable AppImage with built-in auto-updates)* or **[dice-chaos-connections_1.2.0_amd64.deb](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.2.0/dice-chaos-connections_1.2.0_amd64.deb)**
- **Integrity Verification:** **[SHA256SUMS.txt](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.2.0/SHA256SUMS.txt)**

> **OS Gatekeeper / SmartScreen Note:** Because builds are not yet signed with commercial code-signing certificates:
> - **Windows:** If *"Windows protected your PC"* appears on first launch, click **More info** -> **Run anyway**.
> - **macOS:** Right-click (or Control-click) the app -> **Open** on first launch.

---

### What's New in `v1.2.0`

#### First-Class Group Nested Maps & Pack Members Workflow
- **Nest Sub-Maps Directly Inside Any Group:** Create, attach, or import sub-maps straight onto territorial, faction, or encounter groups—complete with an **Anchor Group Badge** in the breadcrumb bar, empty-group portal callout button, automatic `Player-Visible` spoiler shielding when a parent group is hidden, and structured group sections in Markdown, Obsidian, and PDF dossier exports.
- **Pack Group Members into Nested Map (`Move Inside`, `Linked Copies`, or `Independent Copies`):** Convert cluttered on-canvas groups cleanly with three guided workflows—automatically re-attaching external edges onto the group frame on **Move Inside** (with full single-step `Ctrl+Z` undo) or keeping synced canonical links across both levels.

#### Geometric Group Frames & 2D Crest / Banner Framing
- **Circle, Hexagon & Octagon Group Shapes:** Expanded territorial containers to all **7 shapes** (`Rounded`, `Sharp Box`, `Beveled Banner`, `Arch`, `Circle / Oval`, `Hexagon`, `Octagon`) with chamfer-aware header pills, aligned selection halos, and ellipse/polygon border connection geometry.
- **Full 2D Crest & Frame Banner Controls:** Fine-tune group artwork with **Size (`10%–100%`)**, **Fit** (`Fill` vs. `Fit Crest`), **Vertical** (`Top` | `Center` | `Bottom`), and **Horizontal** (`Left` | `Center` | `Right` buttons + fine `0%–100%` shift slider), with clean undo/reset and Player View sync.

#### Curve Anchor Ergonomics, Label Connection Points & Safe Delete Guard
- **Effortless Curve Anchors & Right-Click Menus:** Rendered curve anchors cleanly above lines and cards (`z-index`), added zoom-compensated grab targets with generous hit halos, added **Double-Click Line** to spawn curve anchors in 1 step, and introduced full **Curve Anchor** & **Endpoint** right-click menus (`Insert Before/After`, `Align`, `Snap to Line`, `Straight`/`Smooth`, `Create Custom Port Here`, `Swap`).
- **Entity-Parity Label Connection Points:** Connection pills on lines now support **exact border geometry**, `Alt+Drag` point sliding around all 4 pill sides (`Top`, `Right`, `Bottom`, `Left`), child-edge 360° endpoint sliding, inline port renaming in click popovers, and right-click styling matching entities and groups.
- **Accidental-Delete Guard:** Plain `Alt+Click` on a port badge is now a safe no-op while moving points around edges; canvas quick-delete now requires **`Ctrl+Alt+Click`** (or **`Cmd+Alt+Click`**), `Delete`/`Backspace` on focus, or the popover button.

#### Built-In Showcase Campaigns: *Dune* & Beautified *The Hobbit*
- **New Showcase Map — *Dune: Imperium of Arrakis*:** Added a full multi-map *Dune* Book 1 showcase in `File ▾ → Load Showcase Map…` (33+ Overmap nodes, 5 faction frames, 3 edge-to-edge conspiracy meta-links, 4 Book I–III timeline checkpoints, custom heraldry SVG art, and 7 nested POV sub-maps spanning all 4 canvas themes including Level-2 inception).
- **Beautified Default Map — *The Hobbit: Eve of Five Armies*:** Tightened into a widescreen showcase featuring all **7 group shapes** with `100%` full-bleed SVG backdrops, 12 character/item tokens, distinct Erebor Gate card art, 8 nested maps (7 Character POVs + the `Long Lake & Dale` Group Nested Map), and zero-collision spacing across every view and timeline snapshot.

---

### Core Feature Highlights
- **Tactile Infinite Conspiracy & Campaign Canvas:** 1-step node & relationship creation, unified editable & customizable perimeter connection points, 360° freeform endpoint dragging, configurable drag grid snap (`Free`–`48px`), manual card resizing (`W × H`), overlap-smart layer stacking, 7 card shapes, custom WCAG-contrasted background colors, 40 status markers, and edge-to-edge ("meta") connections.
- **Connectable Group Regions & Nested Maps (`Ctrl+G`):** Wrap wards, factions, or army hosts with 7 frame shapes, 2D crest/banner positioning, editable perimeter connection points, nested sub-maps (with `Pack Members into Sub-Map…`), synchronized member dragging, position locking, and 1-click **Tidy Grid**.
- **60fps Weak-GPU Engine & Built-In GitHub Auto-Updates:** GPU-friendly `FastCanvasGrid`, lazy `EdgeProxyNode` mounting, `File ▾ → Canvas Performance` (`Auto` | `Low-Spec` | `Quality`), and optional read-only GitHub Releases update checking + 1-click `.blockmap` auto-updating.
- **Zero-Spoiler 2nd-Screen Player Window & Dossier Exports:** Live sanitized **2nd-Screen Player TV**, Spoiler-Free **Player Handouts** (with non-destructive party note merges), Session Time Machine diffs, and **Obsidian Vault / Markdown / PDF / High-DPI PNG** exports.

---

### Feedback, Companion Tools & Handmade Dice
Running **Dice Chaos Connections** with your campaign group? Let us know how it goes!
- **Report bugs / request features:** [GitHub Issues](https://github.com/dicechaos/DiceChaosConnections/issues)
- **Companion 4K/8K TV battlemap studio:** [Dice Chaos Display](https://github.com/dicechaos/DiceChaosDisplay)
- **Companion battlemap & World Atlas studio:** [Dice Chaos Maps](https://github.com/dicechaos/DiceChaosMaps)
- **Companion 3D dice master CAD studio:** [Dice Chaos Masters](https://github.com/dicechaos/DiceChaosMasters)
- **Handcrafted dice & tabletop tools:** [dicechaos.com](https://dicechaos.com)
