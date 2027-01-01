# SlopFactions — Friends Guide & Server Web Portal

A sleek, zero-dependency, dark-mode static guide for the **SlopFactions** Paper 26.4.1 Minecraft server. Built with plain HTML, CSS, and vanilla JavaScript so it opens directly in any browser and hosts anywhere for **$0**.

## What's Included

- **Hero & Quick-Start**: Server specs (Paper 26.4.1, max 10 friends, Oak Village spawn at `0, 0` inside a 500-block SafeZone, 6,000-block World Border) and one-click copyable Discord controls (`/start`, `/stop`, `/status`).
- **Interactive 3×3 Crafting Recipe Viewer**: Clickable Minecraft crafting workbench with item tooltips and raw material totals for:
  - **3-Tier Breach TNT Chain**: Compressed TNT (9× TNT) → Double-Compressed TNT (81× TNT) → Breach TNT (324× TNT + 4× Netherite Ingot + 1× Nether Star) + volatile siege rules.
  - **Scout Compass**: Recovery Compass + 4× Netherite Ingot + 2× Nether Star + 2× Echo Shard.
  - **Elevator Block**: 8× Wool + 1× Ender Pearl → 2× faction-locked elevators.
  - **Stealth Watchstone**: Sculk Sensor + 4× Amethyst Shard + 4× Obsidian.
- **Raid & Territory Rules Cheatsheet**: Invisible enemy claims, 10-min warmup & anti-radar buffer, 15 HP Standard / 30 HP Core blocks + 3-min regen, 92% Home Turf defense buffs, Ironclad Offline Protection, and Anti-Lavacast.
- **Random Tank Mobs Bestiary**: `Slop Titan`, `Iron Behemoth`, and `Nether Colossus` with drops (`SlopCoins`, `Compressed TNT`, `Echo Shards`, and the `Obsidian-Shredder Pickaxe`).
- **Searchable Command Reference**: Live search, category filters, and click-to-copy for `/f`, `/sethome`/`/home`, `/shop`, `/bal`, `/pay`, `/bounty`, and Discord commands.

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
