## Dice Chaos Connections — `v1.4.0` Atlas Navigator, Cross-Map Portals, Multi-POV Lenses, Semantic Meta-Verbs, Rumors Lore & Lord of the Rings Showcase

Welcome to **`v1.4.0`** of **Dice Chaos Connections** by **[Dice Chaos](https://dicechaos.com)**!

**Dice Chaos Connections** is a free, open-source (**GPL-3.0**), offline-first TTRPG campaign mind-map, detective conspiracy board, and spoiler-safe **2nd-Screen Live Player Display** built for Dungeon Masters, Game Masters, worldbuilders, and tabletop groups rolling real **[Dice Chaos](https://dicechaos.com)** polyhedral dice around the table.

> **Part of the Dice Chaos Tabletop Suite:** Pair **Dice Chaos Connections** with **[Dice Chaos Display](https://github.com/dicechaos/DiceChaosDisplay)** (offline 4K/8K battlemap studio, looping video scene player, feathered Fog of War & true 1-inch physical miniature TV calibrator), **[Dice Chaos Maps](https://github.com/dicechaos/DiceChaosMaps)** (free offline TTRPG battlemap & World Atlas cartography studio with multi-story raycast lighting, 3,857 bundled CC0 assets & true 1-inch tabletop TV export), and **[Dice Chaos Masters](https://github.com/dicechaos/DiceChaosMasters)** (free offline parametric 3D polyhedral dice master, matched insert blank & MSLA resin support CAD studio)!

---

### Downloads
- **Windows (x64):**
  - **[dice-chaos-connections-1.4.0-setup.exe](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.4.0/dice-chaos-connections-1.4.0-setup.exe)** *(One-click installer with built-in auto-updates — Recommended)*
  - **[dice-chaos-connections-1.4.0-win-x64-portable.zip](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.4.0/dice-chaos-connections-1.4.0-win-x64-portable.zip)** *(Self-contained portable `.zip` — extract anywhere and run `DiceChaosConnections.exe`)*
- **macOS:**
  - **[dice-chaos-connections-1.4.0.dmg](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.4.0/dice-chaos-connections-1.4.0.dmg)** *(Disk image installer)*
- **Linux (x64):**
  - **[dice-chaos-connections-1.4.0.AppImage](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.4.0/dice-chaos-connections-1.4.0.AppImage)** *(Portable AppImage with built-in auto-updates)* or **[dice-chaos-connections_1.4.0_amd64.deb](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.4.0/dice-chaos-connections_1.4.0_amd64.deb)**
- **Integrity Verification:** **[SHA256SUMS.txt](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.4.0/SHA256SUMS.txt)**

> **OS Gatekeeper / SmartScreen Note:** Because builds are not yet signed with commercial code-signing certificates:
> - **Windows:** If *"Windows protected your PC"* appears on first launch, click **More info** -> **Run anyway**.
> - **macOS:** Right-click (or Control-click) the app -> **Open** on first launch.

---

### What's New in `v1.4.0`

#### Multi-POV Worldbuilding, Atlas Navigator & Rashomon Compare
- **Atlas Navigator Drawer (`AtlasNavigatorDrawer`):** Browse the Overmap and every nested sub-map in a collapsible hierarchical tree with instant search, `All | Public | Private` filters, color-coded Lens Tag pills, and a full **right-click authoring menu** (*Open*, *Jump to Owner*, *Compare with Active Map*, *Copy Path*, inline *Rename*, *Visibility*, inline *Lens Tag* picker, *Duplicate*, *Drop Portal on Canvas*, *Show on Player TV*, *Export*, *Detach*, batch Public/Private per owner, and *Campaign Health Check* on the Overmap root).
- **Sub-Map Lens Tags & Entity POV Matrix:** Tag nested maps with color-coded lenses (*Public Mask*, *Faction Truth*, *DM Truth*, *Character POV*, *Kill-Chain*, *Flashback*, etc.) and inspect how any canonical entity's role and connections change across every sub-map from one matrix view.
- **Rashomon Sibling & Cross-Owner POV Compare:** Compare any two sub-maps side by side—including non-sibling maps across different owners—for added/removed entities, shifted connections, and diverging **Public / Rumors / Party / DM** lore (now accessible in read-only **Player View** and **Player Edition** via *Compare with Another Sub-Map…*).
- **Duplicate Sub-Map Modal, Unified Sub-Map Timeline & Campaign Health Audit:** Clone sub-maps with visibility, Lens Tag, and `proxy-*` meta-edge remapping (single-step `Ctrl+Z` undo); keep `activeMapStack` intact while scrubbing Session Time Machine snapshots inside nested maps; and audit broken `[[Wiki-Links]]`, dangling portals, public-to-private leaks, and **Spoiler Watchlist** terms with automatic 2-pass Player sanitization.

#### Cross-Map Portals & Tidy Overflow Popovers
- **Dedicated Portal Gateway Nodes & Portal Chips:** Drop standalone **Cross-Map Portal** nodes on the canvas (right-click or drag-to-empty wire creation) or attach portal chips directly to **Entities**, **Groups**, and **Connection Edges**, with optional arrival entity focus (`targetNodeId`), **DM-Only Shortcut** mode (strictly scrubbed in Player View), **Incoming Portals** discovery, and 1-click **Create Return Portal**.
- **Tidy `PortalLinksPopover`:** Entities, Groups, and Edges now show at most **1 inline portal chip** plus a high-contrast clickable **`+N`** pill (grouped together so `+N` never orphans onto a second row) opening a keyboard-accessible popover (`↑`/`↓`/`Home`/`End`/`Esc`) listing all portal links with Lens Tags, destination subtitles, arrival targets, privacy indicators, 1-click warp, and a DM **`+ Add Portal Chip…`** action.

#### Semantic Meta-Link Verbs & Rumors Lore
- **Built-In & Custom Semantic Meta-Verbs:** Tag entity, group, and edge-to-edge ("meta") connections with built-in verbs (*Corrupts*, *Severs*, *Cloaks*, *Reveals*, *Weaponizes*, *Amplifies*) or campaign-defined **Custom Meta-Verbs** (custom symbols, colors, line styles, and SVG arrowheads), right-click & drag-to-empty verb pickers, and **Legend Solo Verb** filtering (preserving proxy ancestor chains).
- **Rumors & Whispers Lore Tier + Source Attribution:** Add player-visible **Rumors** notes alongside Public, Party, and DM Secret lore—pinnable as teal on-canvas Lore Boxes with optional **Narrator / Source Attribution** lines (inline-editable via right-click), full serializer/dossier/wiki-link support, and Player Edition parity for player-created notes, plus optional per-submap **Narrator Subtitles**.

#### Canvas Ergonomics, Menus & Visual Fixes
- **Right-Click & Menu Polish:** Viewport-clamped scrollable context menus (`78dvh`), compact single-row `Layer` & `Focus Web` controls, **`Cut` (`Ctrl+X`)** with atomic undo and clean first-paste naming, dedicated **Portal Node** right-click menu, **Lore Box** inline text & attribution editing, **Connection Edge** menu parity, and **Breadcrumb** right-click menu (*Go Back One Level*, *Compare*, *Rename*, *Duplicate*, *Export*, *Detach*).
- **Group Headers, Port Layering & Auto-Connect:** Consistent sub-map pill row with configurable **Group Header Position (`Top | Bottom`)**, `<ViewportPortal>` group port layering above connection strokes with automatic header dodging and per-port **`Label Side: Inside | Outside`** toggle, **closest-handle auto-selection** when creating connections, and lockstep **marquee multi-select + edge waypoint dragging**.
- **Zoom Visibility & Oval Status-Pill Fixes:** Disabled React Flow's endpoint-only `onlyRenderVisibleElements` culling so waypointed edges, Bezier arches, dragged `labelPos` labels, and Connection Lore Boxes never vanish at high zoom (keeping smooth 60fps compositor performance), and snapped circular/elliptical group status-markers pills directly onto the curved ellipse border rim.

#### Flagship Showcases
- **NEW — *The Lord of the Rings: War of the Ring*:** **51 Overmap nodes**, **40 Overmap edges**, **37 nested sub-maps** (`15` Public / `22` Private, up to **4 levels deep**), `8` territorial groups across all `7` frame shapes, `33` meta-edges, `35` named facet ports, `83` Lore Boxes, `8` Time Machine chapters, `100%` edge lore (`212/212`), and `0` audit issues.
- **Expanded & QA-Polished — *Dune: Chronicles of Muad'Dib (Dune & Messiah)*:** **57 Overmap nodes**, **55 Overmap edges**, **30 nested sub-maps** (`12` Public / `18` Private, up to **3 levels deep**), `4` custom semantic verbs, `30/30` Lens Tags, `6` Portal Gateway nodes + `21` portal chips, `79` Lore Boxes (including *Rumors* & narrator attributions), `274/274` edges with lore, `7` Time Machine chapters, and a full Phase 78 routing/label/anchor QA cleanup (`0` audit issues, `0` warnings).

---

### Core Feature Highlights
- **Tactile Infinite Conspiracy & Campaign Canvas:** 1-step node & relationship creation, closest-handle auto-routing, semantic meta-link verbs, editable perimeter connection points (`Label Side: Inside | Outside`), on-canvas Pinned Lore Boxes (*Public / Rumors / Party / DM / POV*), zoom-safe rendering across all zoom levels, configurable drag grid snap (`Free`–`48px`), manual card resizing (`W × H`), 7 card shapes, 40 status markers, and edge-to-edge meta connections.
- **Connectable Group Regions, Multi-Nested Maps & Cross-Map Portals (`Ctrl+G`):** 7 geometric frame shapes, `Top | Bottom` headers, 2D crest/banner positioning, multiple nested sub-maps per entity/group with Lens Tags, Atlas Navigator Drawer, Rashomon POV comparison, Cross-Map Portal nodes & tidy `+N` portal popovers, synchronized member + waypoint dragging, and 1-click **Tidy Grid**.
- **60fps Weak-GPU Engine, Zero-Spoiler Player TV & GitHub Auto-Updates:** GPU-friendly `FastCanvasGrid`, deduplicated `SharedEdgeMarkers`, lazy `EdgeProxyNode` mounting, `File ▾ → Canvas Performance` (`Auto` | `Low-Spec` | `Quality`), live sanitized **2nd-Screen Player TV**, **Player Handout `.dcmind`** workflow, **Import Data Studio**, **Campaign Health Audit**, Session Time Machine diffs, **Obsidian / Markdown / PDF / High-DPI PNG** exports, and built-in GitHub Releases auto-updating.

---

### Feedback, Companion Tools & Handmade Dice
Running **Dice Chaos Connections** with your campaign group? Let us know how it goes!
- **Report bugs / request features:** [GitHub Issues](https://github.com/dicechaos/DiceChaosConnections/issues)
- **Companion 4K/8K TV battlemap studio:** [Dice Chaos Display](https://github.com/dicechaos/DiceChaosDisplay)
- **Companion battlemap & World Atlas studio:** [Dice Chaos Maps](https://github.com/dicechaos/DiceChaosMaps)
- **Companion 3D dice master CAD studio:** [Dice Chaos Masters](https://github.com/dicechaos/DiceChaosMasters)
- **Handcrafted dice & tabletop tools:** [dicechaos.com](https://dicechaos.com)
