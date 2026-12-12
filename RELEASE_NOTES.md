## Dice Chaos Connections — `v1.1.0` Stacked Mind Maps, 60fps Engine & GitHub Auto-Updater

Welcome to **`v1.1.0`** of **Dice Chaos Connections** by **[Dice Chaos](https://dicechaos.com)**!

**Dice Chaos Connections** is a free, open-source (**GPL-3.0**), offline-first TTRPG campaign mind-map, detective conspiracy board, and spoiler-safe **2nd-Screen Live Player Display** built for Dungeon Masters, Game Masters, worldbuilders, and tabletop groups rolling real **[Dice Chaos](https://dicechaos.com)** polyhedral dice around the table.

> **Part of the Dice Chaos Tabletop Suite:** Pair **Dice Chaos Connections** with **[Dice Chaos Display](https://github.com/dicechaos/DiceChaosDisplay)** (offline 4K/8K battlemap studio, looping video scene player, feathered Fog of War & true 1-inch physical miniature TV calibrator), **[Dice Chaos Maps](https://github.com/dicechaos/DiceChaosMaps)** (free offline TTRPG battlemap & World Atlas cartography studio with multi-story raycast lighting, 3,857 bundled CC0 assets & true 1-inch TV export), and **[Dice Chaos Masters](https://github.com/dicechaos/DiceChaosMasters)** (free offline parametric 3D polyhedral dice master, matched insert blank & MSLA resin support CAD studio)!

---

### Downloads
- **Windows (x64):**
  - **[dice-chaos-connections-1.1.0-setup.exe](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.1.0/dice-chaos-connections-1.1.0-setup.exe)** *(One-click installer with built-in auto-updates — Recommended)*
  - **[dice-chaos-connections-1.1.0-win-x64-portable.zip](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.1.0/dice-chaos-connections-1.1.0-win-x64-portable.zip)** *(Self-contained portable `.zip` — extract anywhere and run `DiceChaosConnections.exe`)*
- **macOS:**
  - **[dice-chaos-connections-1.1.0.dmg](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.1.0/dice-chaos-connections-1.1.0.dmg)** *(Disk image installer)*
- **Linux (x64):**
  - **[dice-chaos-connections-1.1.0.AppImage](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.1.0/dice-chaos-connections-1.1.0.AppImage)** *(Portable AppImage with built-in auto-updates)* or **[dice-chaos-connections_1.1.0_amd64.deb](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.1.0/dice-chaos-connections_1.1.0_amd64.deb)**
- **Integrity Verification:** **[SHA256SUMS.txt](https://github.com/dicechaos/DiceChaosConnections/releases/download/v1.1.0/SHA256SUMS.txt)**

> **OS Gatekeeper / SmartScreen Note:** Because builds are not yet signed with commercial code-signing certificates:
> - **Windows:** If *"Windows protected your PC"* appears on first launch, click **More info** -> **Run anyway**.
> - **macOS:** Right-click (or Control-click) the app -> **Open** on first launch.

---

### What's New in `v1.1.0`

#### Stacked / Nested ("Inception") Entity Mind Maps
- **Nest Whole Maps Inside Any Entity or Group:** Right-click any character, faction, or region to **Create Blank Sub-Map** or **Attach / Import Sub-Map (`.json`)**—letting players build personal POV webs and keeping deep backstory tucked neatly inside one card without cluttering the Overmap.
- **Smart Shared-Entity Linking & Local POV Notes:** Importing a player's `.json` map automatically suggests shared-entity matches by **Name** and **Alias** (`Merge` or `Replace` modes). Linked cards stay live-synced with the Overmap, display a clickable **`↗ Overmap`** pill, preserve their own local canvas layout plus **`POV Notes (This Sub-Map Only)`**, and support 1-click **Promote to Overmap**.
- **Global Search, Cross-Map `[[Wiki-Links]]` & Breadcrumbs:** Navigate nested depths cleanly via the docked `34px` Breadcrumb Bar (`Alt+←`), search & `[[Wiki-Link]]` across Overmap and accessible sub-maps with map-location badges, and safely delete linked cards with a dedicated **This Map Only** vs. **Delete From All Maps** prompt (atomic `Ctrl+Z` undo).
- **Zero-Spoiler Sub-Map Privacy & Dossiers:** Private sub-maps stay strictly hidden from Player View, the 2nd-Screen Player TV, Player Handout `.json`s, and Player Dossiers, while Player-Visible sub-maps remain browsable and export neatly into Markdown, Obsidian Vaults (`Sub-Maps/<Owner>/`), and PDF lorebooks.
- **Clearer DM Secret Iconography:** Replaced the ambiguous padlock on DM Secret badges with an optically sized **amber Venetian Mask**, reserving the padlock strictly for Position Lock.

#### 60fps Pan & Zoom Engine for Weak Systems
- **Built for Smooth 60fps Even on Older Hardware:** Replaced per-frame SVG `<Background />` redraws with a zero-React-render 60fps CSS grid (`FastCanvasGrid`), deduplicated SVG arrowhead `<marker>` pools (`-85%` markers), mounted `EdgeProxyNode`s lazily (`-98%` idle proxy nodes), eliminated over-canvas `backdrop-blur` passes, and switched nodes, edges, and overlays to memoized granular selectors.
- **`File ▾ → Canvas Performance` (`Auto` | `Low-Spec` | `Quality`):** Choose **Auto (60fps Balanced)** (default — flattens heavy blur shadows strictly while actively panning/zooming and snaps back crisp at rest), **Low-Spec (Max FPS)** for older laptops/integrated GPUs, or **High Quality**, with adaptive viewport virtualization (`onlyRenderVisibleElements`, automatically disabled during full-map PNG poster export).

#### Built-In GitHub Auto-Update & Release Checker
- **Effortless In-App Updates (`File ▾ → Check for Updates…` & `? → Check Updates`):** Optional read-only check on startup (toggleable off for air-gapped tables, fails silently when offline, zero telemetry) with an in-app **What's New** Release Notes viewer and non-blocking update notification.
- **1-Click Self-Updating & Unsaved-Campaign Safety Guard:** Full in-app download (with SHA-512 verification + `.blockmap` differential updates) and **Restart & Install** on **Windows (NSIS)** and **Linux (AppImage)**—complete with a **`Save Campaign & Restart`** guard whenever unsaved map edits exist—plus clean 1-click **Download from GitHub** prompts on unsigned macOS, Windows Portable ZIP, and Linux `.deb` builds.
- **Open-Source License:** Switched project licensing to **GNU GPL-3.0-only**.

---

### Core Feature Highlights
- **Tactile Infinite Conspiracy & Campaign Canvas:** 1-step node & relationship creation, unified editable & customizable perimeter connection points, 360° freeform endpoint dragging, configurable drag grid snap (`Free`–`48px`), manual card resizing (`W × H`), overlap-smart layer stacking, 7 card shapes, custom WCAG-contrasted background colors, 40 status markers, and edge-to-edge ("meta") connections.
- **Connectable Group Regions & Factions (`Ctrl+G`):** Wrap wards, factions, or army hosts with editable perimeter connection points, synchronized member dragging, position locking, custom region tints, crest/banner art, and 1-click **Tidy Grid**.
- **Rich TTRPG Sheets & `[[Wiki-Links]]`:** Built-in + custom categories with structured sheet fields, embedded single-file WebP portraits, separate **Public Lore / DM Secrets / Party Notes / POV Notes**, `[[Aliases]]` & `[[Target|Display]]` autocomplete, automatic rename refactoring, and backlinks.
- **Zero-Spoiler 2nd-Screen Player Window & Home Conspiracy Edition:** Project a sanitized live view to a TV, second monitor, or VTT screen-share with **Spotlight** & **`???` Mystery Portrait** reveals—or export a spoiler-free `.json` handout for players to add **Party Notes & Theory Pins** and merge them non-destructively back into your master map.
- **Session Time Machine & Compendium Exports:** Save session checkpoints with field-level before/after diffs, and export **Obsidian Vaults**, **Markdown (`.md`)**, **PDF Lorebooks (`.pdf`)**, and **High-DPI Map Posters (`1×`–`3×` `.png`)** ready for printing or loading straight into **[Dice Chaos Display](https://github.com/dicechaos/DiceChaosDisplay)**.

---

### Feedback, Companion Tools & Handmade Dice
Running **Dice Chaos Connections** with your campaign group? Let us know how it goes!
- **Report bugs / request features:** [GitHub Issues](https://github.com/dicechaos/DiceChaosConnections/issues)
- **Companion 4K/8K TV battlemap studio:** [Dice Chaos Display](https://github.com/dicechaos/DiceChaosDisplay)
- **Companion battlemap & World Atlas studio:** [Dice Chaos Maps](https://github.com/dicechaos/DiceChaosMaps)
- **Companion 3D dice master CAD studio:** [Dice Chaos Masters](https://github.com/dicechaos/DiceChaosMasters)
- **Handcrafted dice & tabletop tools:** [dicechaos.com](https://dicechaos.com)
