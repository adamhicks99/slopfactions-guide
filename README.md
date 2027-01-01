# SlopFactions Codex

Zero-dependency static wiki and field manual for the **SlopFactions** Paper 26.4.1 Minecraft server. Plain HTML, CSS, and vanilla JavaScript — runs directly on GitHub Pages, Cloudflare Pages, or any local HTTP server with zero build step.

## Features

- **3-Column Editorial Wiki Shell**: Fixed left navigation (mobile drawer on small screens), clean reading column with hash routing (`#/overview`, `#/crafting`, `#/raiding`, `#/claims`, `#/economy`, `#/arsenal`, `#/vehicles`, `#/dinos`, `#/mobs`, `#/commands`), and sticky right-hand "On This Page" scroll-spy table of contents.
- **Obsidian Slate & Warm Parchment Themes**: Dark mode default with persisted light mode toggle in `localStorage`.
- **Global Search (`⌘K` or `/`)**: Instant keyboard-navigable search across all recipes, custom guns, vehicles, dinosaurs, tank mobs, mechanics, and player commands.
- **Interactive 3D Cuboid Model Viewer (`js/viewer3d.js`)**: Orbitable, zoomable 3D renderer displaying the actual resource-pack models for the **Grey Honda Civic**, **Slop Bush Plane**, and all 4 rideable **Dinosaurs** directly from `assets/models/*.json` and `assets/textures/`.
- **Interactive Field Tools (`js/tools.js`)**:
  - **3×3 Minecraft Crafting Workbench** with category filters, pixel-art item textures, tooltips, quantity multipliers (`1×`, `4×`, `16×`), and automatic raw material breakdowns.
  - **Combat Damage & TTK Calculator** across all 5 custom guns, armor tiers, Home Turf DR, and Exposed states.
  - **Vehicle Fuel & Coal Trip Planner** converting continuous driving/flying minutes into Gas Cans, Refined Coal, Coal Blocks, and raw Coal.
  - **Raid Method Comparator** comparing Loud Siege Banner, Sneaky Lockpick, Silent Thermite Paste, and Breach TNT.
- **Resource Pack v4**: Direct download link to `slopfactions-resourcepack-v4.zip`.

## Project Structure

```text
slopfactions-web/
├── index.html                        # 3-column wiki shell & search modal
├── styles.css                        # Obsidian Slate / Warm Parchment design system
├── data/
│   └── codex.js                      # window.SLOP_CODEX structured game data
├── js/
│   ├── viewer3d.js                   # window.SlopViewer3D zero-dependency 3D model viewer
│   ├── tools.js                      # window.SlopTools interactive workbench & calculators
│   └── app.js                        # Hash router, page renderers, search palette, TOC spy
├── assets/
│   ├── models/                       # Exported 3D Minecraft cuboid model JSONs
│   └── textures/                     # Exported 16x16 pixel-art item & entity PNGs
└── slopfactions-resourcepack-v4.zip  # Current server resource pack
```

## Local Preview

Because the 3D model viewer loads `.json` model files via `fetch`, serve the directory with a local static HTTP server:

```bash
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080).

## Static Hosting ($0)

- **GitHub Pages**: Push this directory to a repository, enable **Settings → Pages → Deploy from a branch** (`main` / root).
- **Cloudflare Pages / Netlify**: Connect the repository or drag-and-drop this folder with no build command and output directory `/`.
