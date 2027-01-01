# SlopFactions — Friends Guide & Server Web Portal

A sleek, zero-dependency, dark-mode static guide for the **SlopFactions** Paper 26.4.1 Minecraft server. Built with plain HTML, CSS, and vanilla JavaScript so it opens directly in any browser and hosts anywhere for **$0**.

## What's Included

- **Hero & Quick-Start**: Server specs (Paper 26.4.1, Oak Village spawn at `0, 0` inside a 500-block SafeZone, 6,000-block World Border) and one-click copyable Discord controls (`/mc start`, `/mc status`, `/mc stop`).
- **Claiming & Defense**: Standard vs. Core/Citadel claims (up to 4 Core chunks, 2× wall HP, 0 extra power), slightly buffed Home Turf (15% DR + Res I + Regen I in Standard; 25% DR + Res I + Regen I + Strength I in Core; no 1-heart cap), wall durability math, invisible enemy claims, 10-min warmup & 3-chunk anti-radar buffer, Ironclad Offline Protection, and Anti-Lavacast.
- **Loud Siege vs. Sneaky Heist Raiding**:
  - **Loud Siege (`Siege Banner`)**: Plant in Wilderness within 64 blocks of an online enemy claim for a 2-minute BossBar warning followed by a 30-minute active siege (`4×` reinforced wall explosion damage, paused durability regen; breakable in 25 hits; triggers a 24-hour Post-Siege Shield).
  - **Sneaky Heist (`Lockpick`, `Thermite Paste`, `Hot Loot`)**: Unbreakable online-only Lockpick (20s doors / 35s chests / 60s walls; `2.25×` Exposed while channeling; 3m Post-Use Vulnerability; 5m Caught Red-Handed if interrupted), Silent Thermite Paste (45s single-block melt, extinguishable with Water Bucket), and 5-minute Hot Loot tracking (no Ender Chest, ~150b compass pulses until 400+ blocks away).
- **5 Custom Guns & 4 Rideable 3D Dinosaurs**:
  - **Guns & Ammo**: `Slop Glock 9000`, `No-Scope 3600`, `Grandpa's Blunderbuss`, `The Tater Cannon` (4 HP wall damage), and the non-craftable mythic `The Slop Obliterator` + `Spicy Pellets`, `Buckshot Slop`, and `Forbidden Potatoes`.
  - **Dinosaurs & Taming**: `Turbo Chicken` (Velociraptor), `Angry Roomba` (Ankylosaurus), `Sky Rat` (Pterodactyl), and `Chonkzilla` (2.2× T-Rex) + `Michelin-Star Slop` and `The $10,000 Happy Meal`.
- **Vehicles & Coal Fuel**:
  - **Grey Honda Civic**: 3D terrain-climbing compact sedan (`100.0` fuel, `0.45/s` burn, `0.52` max speed, `1.6` step height, water-climb assist, twin-tone car horn, Shift+Right-click pickup keeping fuel).
  - **Slop Bush Plane**: 3D pitch-controlled prop airplane (`120.0` fuel, `0.85/s` burn, `0.95` cruise speed, `0.45` climb, controlled `0.12` fuel-empty emergency glide with zero fall damage, Shift+Right-click pickup keeping fuel).
  - **Theft Rules**: Parked cars & planes can be ridden or picked up (stolen!) by anyone in Wilderness or online-raidable claims—protected only inside SafeZone or offline faction claims.
  - **Coal-to-Gas Fuel Chain**: `9× Coal Block` (81 coal) → `Refined Coal` (PDC-verified); `4× Refined Coal` (324 coal) + `1× Bucket` + `4× Iron Ingot` → `Slop Gas Can` (`+60.0` fuel).
- **Interactive 3×3 Crafting Workbench**: Category-filtered (`Siege, Heist & Utility`, `Guns & Ammo`, `Dino Taming`, `Vehicles & Fuel`) clickable Minecraft crafting workbench with item tooltips and raw material totals for all 22 custom craftable items.
- **Random Tank Mobs & Slop Drops**: `Slop Titan` (140 HP / 24 dmg), `Iron Behemoth` (160 HP / 22 dmg), and `Nether Colossus` (150 HP / 25 dmg) with Protection I armor, Wilderness anti-trapping block smashing, and drops (`SlopCoins`, `Compressed TNT`, `Echo Shards`, `Obsidian-Shredder Pickaxe`, and mythic `The Slop Obliterator`).
- **Economy, Active Earners & Homes**: 4 zero-diminishing-return active earners (Daily `/contracts`, Daily 2× Hot Item in `/shop`, First-Time Biome Discovery, Mining/Fishing Jackpots), `/shop` Daily/Monthly/Yearly diminishing returns, `player-idle-timeout=15`, Player `[Shop]` Chest Shops, Bounties, Personal/Faction Homes, and public `/spawn`.
- **Searchable Command Reference**: Live search, category filters, and click-to-copy for `/mc`, `/f`, `/spawn`, `/sethome`/`/home`, `/contracts`, `/shop`, `/bal`, `/pay`, and `/bounty`.

## 1-Command Local Preview

From this folder, run:

```bash
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080) in your browser (or simply double-click `index.html`).

## Free ($0) Static Hosting Options

### 1. GitHub Pages (Easiest)
1. Push `index.html`, `styles.css`, and `app.js` to a GitHub repository.
2. Go to **Settings → Pages → Build and deployment**.
3. Set **Source** to `Deploy from a branch`, pick `main` / `/ (root)`, and save.
4. Your site goes live at `https://<username>.github.io/<repo>/`.

### 2. Google Cloud Storage (Static Website)
1. Create a bucket and upload the static files:
   ```bash
   gcloud storage cp index.html styles.css app.js gs://<your-bucket-name>/
   ```
2. Configure the main page and public read access (if desired):
   ```bash
   gcloud storage buckets update gs://<your-bucket-name> --web-main-page-suffix=index.html
   gcloud storage buckets add-iam-policy-binding gs://<your-bucket-name> \
     --member=allUsers --role=roles/storage.objectViewer
   ```

### 3. Cloudflare Pages / Netlify Drop
- Drag and drop the `slopfactions-web` folder into [Netlify Drop](https://app.netlify.com/drop) or connect the repo in Cloudflare Pages with **no build command** and output directory `/`.
