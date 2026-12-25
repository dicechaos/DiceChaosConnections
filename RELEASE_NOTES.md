## Dice Chaos Connections — `v1.4.1` Security Hardening, Zero-Spoiler Polish, Sub-Map Sync, 60fps Canvas & Straight-Edge Parity

Welcome to **`v1.4.1`** of **Dice Chaos Connections** by **[Dice Chaos](https://dicechaos.com)** — a stability, security, and performance patch release following a full end-to-end architecture audit of `v1.4.0`.

**Dice Chaos Connections** is a free, open-source (**GPL-3.0**), offline-first TTRPG campaign mind-map, detective conspiracy board, and spoiler-safe **2nd-Screen Live Player Display** built for Dungeon Masters, Game Masters, worldbuilders, and tabletop groups rolling real **[Dice Chaos](https://dicechaos.com)** polyhedral dice around the table.

> **Part of the Dice Chaos Tabletop Suite:** Pair **Dice Chaos Connections** with **[Dice Chaos Display](https://github.com/dicechaos/DiceChaosDisplay)** (offline 4K/8K battlemap studio, looping video scene player, feathered Fog of War & true 1-inch physical miniature TV calibrator), **[Dice Chaos Maps](https://github.com/dicechaos/DiceChaosMaps)** (free offline TTRPG battlemap & World Atlas cartography studio with multi-story raycast lighting, 3,857 bundled CC0 assets & true 1-inch tabletop TV export), and **[Dice Chaos Masters](https://github.com/dicechaos/DiceChaosMasters)** (free offline parametric 3D polyhedral dice master, matched insert blank & MSLA resin support CAD studio)!

---

### Downloads
- **Windows (x64):**
  - **[dice-chaos-connections-1.4.1-setup.exe](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.4.1/dice-chaos-connections-1.4.1-setup.exe)** *(One-click installer with built-in auto-updates — Recommended)*
  - **[dice-chaos-connections-1.4.1-win-x64-portable.zip](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.4.1/dice-chaos-connections-1.4.1-win-x64-portable.zip)** *(Self-contained portable `.zip` — extract anywhere and run `DiceChaosConnections.exe`)*
- **macOS:**
  - **[dice-chaos-connections-1.4.1.dmg](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.4.1/dice-chaos-connections-1.4.1.dmg)** *(Disk image installer)*
- **Linux (x64):**
  - **[dice-chaos-connections-1.4.1.AppImage](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.4.1/dice-chaos-connections-1.4.1.AppImage)** *(Portable AppImage with built-in auto-updates)* or **[dice-chaos-connections_1.4.1_amd64.deb](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.4.1/dice-chaos-connections_1.4.1_amd64.deb)**
- **Integrity Verification (SHA-256):**
  - Windows: **[SHA256SUMS.txt](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.4.1/SHA256SUMS.txt)**
  - macOS: **[SHA256SUMS-mac.txt](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.4.1/SHA256SUMS-mac.txt)**
  - Linux: **[SHA256SUMS-linux.txt](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.4.1/SHA256SUMS-linux.txt)**

> **OS Gatekeeper / SmartScreen Note:** Because builds are not yet signed with commercial code-signing certificates:
> - **Windows:** If *"Windows protected your PC"* appears on first launch, click **More info** -> **Run anyway**.
> - **macOS:** Right-click (or Control-click) the app -> **Open** on first launch.

---

### What's Fixed & Improved in `v1.4.1`

#### Security Hardening, Electron Reliability & Auto-Recovery
- **Hardened Preload, External Links & Offscreen PDF Sandbox:** Removed unused raw `window.electron` exposure from the preload bridge; restricted external links in `setWindowOpenHandler` to `https:`/`http:` with `will-navigate` guards across all windows; isolated offscreen PDF dossier rendering onto an ephemeral partition blocking outbound network requests; and enforced strict `data:image/` portrait URIs and validated hex colors in PDF HTML generation.
- **Reliable 2nd-Screen Player TV Cold-Open Handshake:** Fixed a startup race where `did-finish-load` could flush queued Spotlight / Mystery Portrait / Sync commands before `PlayerScreenApp` registered its IPC listeners — `playerWindow:mounted` is now the single authoritative ready signal.
- **macOS Close-Guard & Safe Campaign Loading:** Reopening the app via the macOS Dock now keeps the unsaved-changes quit prompt intact; `Open / Load Campaign` now validates files *before* updating the active save path so a corrupt/invalid file never redirects subsequent auto-saves; and canceling a prompted external-file save clears any stale pending open path.
- **Recover Unsaved Draft & Tighter Updater Detection:** Added a non-intrusive **File ▾ → Recover Unsaved Draft…** action whenever an auto-saved recovery draft is available; tightened Windows Portable ZIP updater detection to require an actual NSIS uninstaller binary; deduplicated updater error broadcasts; and added macOS & Linux SHA-256 release checksum files.

#### Zero-Spoiler Player Safety, Sub-Map Party Merge & Dossier Fixes
- **Stricter 2-Pass Portal & Live Player View Scrubbing:** Pass-2 Player sanitization now strips `portalTargetNodeId` / `targetNodeId` arrival IDs pointing to hidden nodes inside public destination maps, updates Share Modal sanitize counts to reflect Pass-2 final totals (including sub-map secrets), and caches public sub-map reachability in live **Player View** so portal chips pointing to private-ancestor sub-maps never appear.
- **Sub-Map-Aware Party Notes Merge:** Importing a Player Handout `.dcmind` now merges **Party Notes**, **Party Lore Boxes**, **Theory Pins**, and multi-hop chained `proxy-*` **Theory Meta-Links** across both the Overmap **and** matching nested sub-maps without touching DM secrets.
- **Serializer, Health Audit & PDF Polish:** Preserved custom meta-verbs inside sub-maps on save/load; stripped dangling parent-Overmap `linkedEntityId` pointers on descendant nodes during standalone sub-map export; tracked sub-map `lensTag`, `lensColor`, `narratorSubtitle`, and `cameraBookmarks` in dirty checks; added **Orphaned Sub-Map** detection to **Campaign Health Check**; fixed the Nested Mind Maps section dot (`class="section-dot"`) in PDF dossiers; and added DM-scoped `AC` / `HP` meta chips for round-trip parity.

#### Store Integrity, `'rumors'` Parity, Z-Index & 60fps Canvas Polish
- **Complete `'rumors'` Lore Tier Parity:** Unified smart Lore Box spawn obstacle detection, deleted-port tether migration, Health Audit Lore Box overlap detection, and sub-map import/pack note helpers onto canonical `ALL_LORE_SECTIONS` / `LORE_EDGE_SECTIONS`.
- **Cross-Map & Cascade Sync + Undo Coherence:** Deleting a connection (via button or keyboard) now cascades recursively through multi-hop `proxy-*` meta-link chains; `batchUpdateNodes` propagates canonical identity edits across linked sub-maps; renaming a custom entity type updates all Overmap and sub-map cards; and `Undo` / `Redo` restores the active map's `canvasTheme` and clears stale Lore Box/Tether selections.
- **Band 4 Z-Index Headroom, Authored Ports & `metaVerb` Pill Sizing:** Capped Band 4 Entity/Portal z-index at `2000..2999` and elevated Lore Callout Boxes to `3050` (unselected) / `3200` (selected) so maps with >50 cards never overlap pinned Lore Boxes; generalized custom port reset logic to handle authored `p-*`/`lp-*` showcase ports alongside `cp-*`; fixed `metaVerb`-only edges sizing their label proxy accurately; and added O(1) indexed Map lookups + `_computedScale` fast-path inside `graphPipeline.ts`.
- **60fps UI & Straight-Edge Parity:** Split `ContextMenu` so it holds zero Zustand subscriptions while closed; fixed `LoreCalloutNode`'s `dcc:edit-lore-box` listener dependencies and narrowed its store selectors; completed `UpdateToast` modal suppression across all dialogs; isolated `SessionTimelineTray`'s `Escape` shortcut in capture phase so it closes cleanly without clearing active search/compare filters; and brought zero-waypoint `pathStyle: 'straight'` edges into full straight-line rendering parity with `LoreTetherEdge`.

---

### Core Feature Highlights
- **Tactile Infinite Conspiracy & Campaign Canvas:** 1-step node & relationship creation, closest-handle auto-routing, straight & smooth edge styles, semantic meta-link verbs, editable perimeter connection points (`Label Side: Inside | Outside`), on-canvas Pinned Lore Boxes (*Public / Rumors / Party / DM / POV*), zoom-safe rendering across all zoom levels, configurable drag grid snap (`Free`–`48px`), manual card resizing (`W × H`), 7 card shapes, 40 status markers, and edge-to-edge meta connections.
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
