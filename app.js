/* ==========================================================================
   SlopFactions Friends Guide — Interactive Logic (Zero External Dependencies)
   Handles: 3x3 Crafting Workbench, Tooltips, Command Search/Filter,
            Click-to-Copy, Mobile Nav, and Active Section Highlighting.
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Inline SVG Item Icons for the 3x3 Crafting Grid
     ------------------------------------------------------------------------ */
  const ITEMS = {
    tnt: {
      name: "TNT",
      desc: "Standard Minecraft TNT block. Base ingredient for the 3-tier Breach TNT chain.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="2" fill="#c93b34" stroke="#7c1d19" stroke-width="1.5"/>
        <rect x="4" y="12" width="24" height="8" fill="#eceff4"/>
        <path d="M8 14h4v1.5h-1.2V18H9.2v-2.5H8V14Zm5.2 0h1.5l1.6 2.2V14h1.4v4h-1.4l-1.7-2.3V18h-1.4v-4Zm5.8 0h4v1.5h-1.2V18h-1.6v-2.5H19V14Z" fill="#181c28"/>
        <path d="M10 4v8M16 4v8M22 4v8M10 20v8M16 20v8M22 20v8" stroke="#992420" stroke-width="1.2"/>
      </svg>`
    },
    compressed_tnt: {
      name: "Compressed TNT",
      tier: "T1",
      desc: "Tier 1 crafting component (9x TNT). Cannot be placed or dispensed; also drops from Tank Mobs & Slop Drops.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="3" y="3" width="26" height="26" rx="3" fill="#b8322c" stroke="#d98a42" stroke-width="2"/>
        <rect x="4" y="11.5" width="24" height="9" fill="#f3e5d0"/>
        <rect x="7" y="14.5" width="18" height="3" rx="1" fill="#8f241f"/>
        <path d="M4 4l4 4M28 4l-4 4M4 28l4-4M28 28l-4-4" stroke="#f2be66" stroke-width="1.6"/>
      </svg>`
    },
    double_compressed_tnt: {
      name: "Double-Compressed TNT",
      tier: "T2",
      desc: "Tier 2 crafting component (9x Compressed TNT = 81 TNT). Cannot be placed or dispensed.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="3" y="3" width="26" height="26" rx="3" fill="#8c1d24" stroke="#f2be66" stroke-width="2.2"/>
        <rect x="4" y="11" width="24" height="10" fill="#fde68a"/>
        <path d="M9 16h14" stroke="#7c1d19" stroke-width="3" stroke-linecap="round"/>
        <circle cx="16" cy="16" r="3" fill="#d98a42"/>
        <rect x="6" y="6" width="20" height="20" rx="2" fill="none" stroke="#f2be66" stroke-opacity="0.45" stroke-dasharray="3 2"/>
      </svg>`
    },
    breach_tnt: {
      name: "Breach TNT",
      tier: "T3",
      desc: "Ultimate Siege Charge (324 TNT total). 28 HP blast (3.5b) + 5-min regen lockout (5b). Prime with Fire Charge.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="3" y="3" width="26" height="26" rx="4" fill="#231226" stroke="#f87171" stroke-width="2.2"/>
        <rect x="6" y="6" width="20" height="20" rx="2" fill="#7c1927" stroke="#c084fc" stroke-width="1.4"/>
        <path d="M16 8l5.5 8L16 24l-5.5-8L16 8Z" fill="#f2be66" stroke="#fff3c4" stroke-width="1.2"/>
        <circle cx="16" cy="16" r="2.6" fill="#f87171"/>
      </svg>`
    },
    netherite_ingot: {
      name: "Netherite Ingot",
      desc: "Ancient alloy ingot used to craft Breach TNT and Scout Compasses.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M6 19l6-9h12l2 5-6 9H8l-2-5Z" fill="#47424a" stroke="#857b8c" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M12 10h12l-5 7H7l5-7Z" fill="#635c68"/>
        <path d="M10 13h8" stroke="#a69aad" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`
    },
    nether_star: {
      name: "Nether Star",
      desc: "Dropped by the Wither (and a 20% drop from the Nether Colossus tank mob).",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16 3l3.2 9.2L29 16l-9.8 3.8L16 29l-3.2-9.2L3 16l9.8-3.8L16 3Z" fill="#f8fafc" stroke="#c084fc" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="16" cy="16" r="3.4" fill="#f2be66"/>
      </svg>`
    },
    recovery_compass: {
      name: "Recovery Compass",
      desc: "Core compass upgraded into the enemy-tracking Scout Compass.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="11" fill="#10212b" stroke="#38bdf8" stroke-width="2"/>
        <circle cx="16" cy="16" r="7.5" fill="#09131a"/>
        <path d="M16 9l2.6 7-2.6 7-2.6-7L16 9Z" fill="#38bdf8"/>
        <circle cx="16" cy="16" r="1.8" fill="#e0f2fe"/>
      </svg>`
    },
    echo_shard: {
      name: "Echo Shard",
      desc: "Found in Ancient Cities, Tank Mob rare drops (45%-55%), and Slop Drops (75%).",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M17 4l7 8-4 15-9 1-4-11 10-13Z" fill="#0d4f5c" stroke="#38bdf8" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M16 8l4 6-3 9-5-5 4-10Z" fill="#38bdf8" fill-opacity="0.55"/>
      </svg>`
    },
    scout_compass: {
      name: "Scout Compass",
      desc: "3 charges, 60-min cooldown. Gives a fuzzy ~400-block (+/-100) ping toward an enemy claim.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="11.5" fill="#1b1429" stroke="#f2be66" stroke-width="2"/>
        <circle cx="16" cy="16" r="8" fill="#0e0b16" stroke="#c084fc" stroke-width="1.4"/>
        <path d="M16 8l3 8-3 8-3-8 3-8Z" fill="#c084fc"/>
        <path d="M16 8l3 8h-6l3-8Z" fill="#f2be66"/>
        <circle cx="16" cy="16" r="2" fill="#fff"/>
      </svg>`
    },
    white_wool: {
      name: "White Wool",
      desc: "Outer ring ingredient (8x White Wool) required to craft Elevator Blocks.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="4" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.6"/>
        <path d="M9 11h5M18 11h5M11 16h10M9 21h6M18 21h5" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/>
      </svg>`
    },
    ender_pearl: {
      name: "Ender Pearl",
      desc: "Teleportation core at the center of the Elevator Block recipe.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="10.5" fill="#0d5c54" stroke="#4ade80" stroke-width="1.8"/>
        <circle cx="13" cy="12" r="3.5" fill="#86efac" fill-opacity="0.65"/>
        <circle cx="18" cy="18" r="2.5" fill="#062e2a"/>
      </svg>`
    },
    elevator_block: {
      name: "Elevator Block",
      desc: "Yields 2x blocks. Jump = Up, Sneak = Down (up to 64 blocks). Faction & ally locked in claims.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="4" fill="#162825" stroke="#4ade80" stroke-width="2"/>
        <path d="M16 9l5 5h-3.2v4H21l-5 5-5-5h3.2v-4H11l5-5Z" fill="#86efac"/>
      </svg>`
    },
    sculk_sensor: {
      name: "Sculk Sensor",
      desc: "Center vibration detector for the Stealth Watchstone.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="16" width="24" height="11" rx="2" fill="#0c2f3a" stroke="#38bdf8" stroke-width="1.6"/>
        <path d="M9 16l-2-8M14 16l-1-9M18 16l1-9M23 16l2-8" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
        <circle cx="16" cy="21.5" r="2.2" fill="#86efac"/>
      </svg>`
    },
    amethyst_shard: {
      name: "Amethyst Shard",
      desc: "Placed on the 4 cardinal sides (N/S/E/W) around the Sculk Sensor.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16 4l7 10-3 13H12L9 14l7-10Z" fill="#8b4de8" stroke="#d8b4fe" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M16 4l2 12-2 11" stroke="#e9d5ff" stroke-opacity="0.65" stroke-width="1.3"/>
      </svg>`
    },
    obsidian: {
      name: "Obsidian",
      desc: "Placed in the 4 corners of the Stealth Watchstone recipe.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="3" fill="#181226" stroke="#6d529e" stroke-width="1.8"/>
        <path d="M9 10l4 3-2 6M22 9l-3 5 3 7M13 22l5-3" stroke="#8b6cc4" stroke-opacity="0.75" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`
    },
    stealth_watchstone: {
      name: "Stealth Watchstone",
      desc: "Silently alerts online faction members when an outsider enters within 10 blocks (60s cooldown).",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="5" fill="#161428" stroke="#38bdf8" stroke-width="2"/>
        <circle cx="16" cy="16" r="7.5" fill="#0d2a33" stroke="#c084fc" stroke-width="1.5"/>
        <circle cx="16" cy="16" r="3" fill="#38bdf8"/>
        <path d="M16 6v2M16 24v2M6 16h2M24 16h2" stroke="#f2be66" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`
    }
  };

  /* ------------------------------------------------------------------------
     Custom Recipes Dataset (Exact values from config.yml & CustomItemService)
     ------------------------------------------------------------------------ */
  const RECIPES = {
    "compressed-tnt": {
      title: "Compressed TNT",
      tagText: "Tier 1 • Breach Chain",
      tagClass: "kicker-copper",
      grid: [
        "tnt", "tnt", "tnt",
        "tnt", "tnt", "tnt",
        "tnt", "tnt", "tnt"
      ],
      output: { item: "compressed_tnt", count: 1 },
      summary: "Step 1 of the 3-tier Breach TNT crafting chain. Compresses 9 regular TNT into 1 crafting component (also drops directly from Tank Mobs and Slop Drops).",
      stats: [
        { label: "TNT Value", value: "9 TNT" },
        { label: "Can Place?", value: "No (crafting only)" },
        { label: "Mob / Drop Shortcut", value: "Tank Mobs & Slop Drops" },
        { label: "Next Tier", value: "9x -> Double-Compressed" }
      ],
      materials: [
        "9x Standard TNT (45 Gunpowder + 36 Sand)"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Fill all 9 slots of a Crafting Table with regular <strong>TNT</strong> to make 1x Compressed TNT.",
        "Do not try to place or dispense it—it is strictly an intermediate crafting item.",
        "Want to skip gunpowder farming? Hunt <strong>Tank Mobs</strong> (25%–35% drop) or contest <strong>Slop Drops</strong> (45% drop) for ready-made Compressed TNT.",
        "Save up <strong>9x Compressed TNT</strong> to craft Tier 2 Double-Compressed TNT."
      ]
    },
    "double-compressed-tnt": {
      title: "Double-Compressed TNT",
      tagText: "Tier 2 • Breach Chain",
      tagClass: "kicker-copper",
      grid: [
        "compressed_tnt", "compressed_tnt", "compressed_tnt",
        "compressed_tnt", "compressed_tnt", "compressed_tnt",
        "compressed_tnt", "compressed_tnt", "compressed_tnt"
      ],
      output: { item: "double_compressed_tnt", count: 1 },
      summary: "Step 2 of the Breach TNT chain, packing 81 standard TNT into a single high-density block. Four of these power one Breach TNT.",
      stats: [
        { label: "TNT Value", value: "81 TNT" },
        { label: "Can Place?", value: "No (crafting only)" },
        { label: "Raw Gunpowder", value: "405 Gunpowder" },
        { label: "Next Tier", value: "4x + 4 Netherite + 1 Star" }
      ],
      materials: [
        "9x Compressed TNT",
        "81x Raw TNT total"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Fill all 9 slots of a Crafting Table with <strong>Compressed TNT</strong> (regular TNT won't work).",
        "Store Double-Compressed TNT deep inside a Core basement vault—it represents 81 TNT per block.",
        "Combine <strong>4x Double-Compressed TNT</strong> with <strong>4x Netherite Ingots</strong> and <strong>1x Nether Star</strong> to forge Breach TNT."
      ]
    },
    "breach-tnt": {
      title: "Breach TNT",
      tagText: "Tier 3 • Volatile Siege",
      tagClass: "kicker-crimson",
      grid: [
        "netherite_ingot", "double_compressed_tnt", "netherite_ingot",
        "double_compressed_tnt", "nether_star", "double_compressed_tnt",
        "netherite_ingot", "double_compressed_tnt", "netherite_ingot"
      ],
      output: { item: "breach_tnt", count: 1 },
      summary: "The server's ultimate siege charge: 324 TNT, 4 Netherite Ingots, and a Nether Star condensed into a 28 HP blast that locks wall healing for 5 full minutes.",
      stats: [
        { label: "Total Explosive", value: "324 TNT" },
        { label: "Wall Damage", value: "28 HP (3.5b radius)" },
        { label: "Regen Lockout", value: "5 min (5.0b radius)" },
        { label: "Fuse / Counter", value: "8s (Shears defusable)" }
      ],
      materials: [
        "4x Double-Compressed TNT (324 TNT)",
        "4x Netherite Ingots",
        "1x Nether Star",
        "1x Fire Charge (to prime)"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Check that the target faction is <strong>online</strong> (or inside its 20m logout grace) and place Breach TNT on a <strong>completely dry block</strong>—detonating in water deals 0 HP.",
        "Right-click it with a <strong>Fire Charge</strong> to prime (Flint &amp; Steel, Redstone, and Dispensers do not work).",
        "Guard the <strong>8-second fuse</strong>! Defenders can right-click/punch it with <strong>Shears</strong> to defuse and steal your Breach TNT.",
        "Need an instant boom? Shoot the primed Breach TNT with an <strong>arrow or projectile</strong> to detonate it immediately."
      ]
    },
    "scout-compass": {
      title: "Scout Compass",
      tagText: "Intel & Tracking",
      tagClass: "kicker-purple",
      grid: [
        "netherite_ingot", "nether_star", "netherite_ingot",
        "echo_shard", "recovery_compass", "echo_shard",
        "netherite_ingot", "nether_star", "netherite_ingot"
      ],
      output: { item: "scout_compass", count: 1 },
      summary: "Since enemy claims are invisible on /f map, the Scout Compass is your endgame recon tool—giving a fuzzy directional ping toward rival territory without leaking exact coordinates.",
      stats: [
        { label: "Charges", value: "3 Uses (breaks empty)" },
        { label: "Cooldown", value: "60 Minutes (3,600s)" },
        { label: "Accuracy", value: "~400b offset (+/-100b)" },
        { label: "Key Reagent", value: "2x Echo Shards" }
      ],
      materials: [
        "1x Recovery Compass",
        "4x Netherite Ingots",
        "2x Nether Stars",
        "2x Echo Shards"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Hold the Scout Compass in the Overworld and <strong>right-click</strong> to spend 1 of its 3 charges.",
        "It returns a fuzzy direction/zone offset by roughly <strong>400 blocks (&plusmn;100)</strong> around an enemy claim.",
        "Travel into that region and scout manually for hidden terrain tells, builds, or smoke.",
        "Plan each ping carefully—the compass has a <strong>60-minute cooldown</strong> and is consumed once all 3 charges run out."
      ]
    },
    "elevator-block": {
      title: "Elevator Block",
      tagText: "Base Mobility",
      tagClass: "kicker-green",
      grid: [
        "white_wool", "white_wool", "white_wool",
        "white_wool", "ender_pearl", "white_wool",
        "white_wool", "white_wool", "white_wool"
      ],
      output: { item: "elevator_block", count: 2 },
      summary: "Clean vertical teleportation with zero redstone—perfect for multi-story houses and secret underground vaults with no staircases.",
      stats: [
        { label: "Craft Yield", value: "2x Elevator Blocks" },
        { label: "Max Vertical Gap", value: "64 Blocks" },
        { label: "Controls", value: "Jump = Up, Sneak = Down" },
        { label: "Access Control", value: "Faction & Ally Locked" }
      ],
      materials: [
        "8x White Wool",
        "1x Ender Pearl"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Craft a pair using <strong>White Wool</strong> (must be white!) surrounding 1 Ender Pearl.",
        "Place one Elevator Block on your upper floor and the second directly below it on the <strong>exact same X and Z coordinates</strong> (up to <strong>64 blocks</strong> apart).",
        "Stand on the block and press <strong>Jump (Space)</strong> to warp up, or <strong>Sneak (Shift)</strong> to drop down.",
        "Inside faction claims, only your <strong>faction members and allies</strong> can ride it—raiders are locked out."
      ]
    },
    "stealth-watchstone": {
      title: "Stealth Watchstone",
      tagText: "Perimeter Defense",
      tagClass: "kicker-aqua",
      grid: [
        "obsidian", "amethyst_shard", "obsidian",
        "amethyst_shard", "sculk_sensor", "amethyst_shard",
        "obsidian", "amethyst_shard", "obsidian"
      ],
      output: { item: "stealth_watchstone", count: 1 },
      summary: "Your counter to Silent Raids. Quietly scans for intruders near your base and alerts online faction members without making a sound to the raider.",
      stats: [
        { label: "Detection Radius", value: "10 Blocks (3D)" },
        { label: "Alert Cooldown", value: "60s per intruder" },
        { label: "Placement", value: "Own mature claim only" },
        { label: "Ignores", value: "Faction members & Allies" }
      ],
      materials: [
        "1x Sculk Sensor",
        "4x Amethyst Shards",
        "4x Obsidian"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Wait until your chunk finishes its <strong>10-minute claim warmup</strong>—Watchstones can only be placed inside your own mature claim.",
        "Hide it inside a chimney, under floorboards, or beneath trees/rocks in your outer claim ring (never on an exposed wall).",
        "Whenever a non-member/non-ally walks within <strong>10 blocks</strong>, all online faction members get a quiet chat alert with exact coordinates.",
        "Immediately run <code>/f home</code>, grab <strong>Shears</strong>, and defend inside your Core chunk!"
      ]
    }
  };

  /* ------------------------------------------------------------------------
     Command Cheatsheet Dataset (Verified against plugin.yml & Discord /mc)
     ------------------------------------------------------------------------ */
  const COMMANDS = [
    // Discord (/mc)
    { cmd: "/mc start", category: "discord", label: "Discord", desc: "Start the SlopFactions server on-demand from Discord." },
    { cmd: "/mc status", category: "discord", label: "Discord", desc: "Check whether the server is online, starting, or stopped." },
    { cmd: "/mc stop", category: "discord", label: "Discord", desc: "Gracefully stop the server from Discord when everyone is done playing." },

    // Factions (/f)
    { cmd: "/f create <name>", category: "factions", label: "Factions", desc: "Create a new faction (3–16 letters, numbers, or underscores)." },
    { cmd: "/f invite <player>", category: "factions", label: "Factions", desc: "Invite a friend to your faction (Officers & Leader)." },
    { cmd: "/f join <faction>", category: "factions", label: "Factions", desc: "Accept an invite and join a faction." },
    { cmd: "/f leave", category: "factions", label: "Factions", desc: "Leave your current faction." },
    { cmd: "/f disband", category: "factions", label: "Factions", desc: "Permanently disband your faction and unclaim all chunks (Leader only)." },
    { cmd: "/f claim", category: "factions", label: "Factions", desc: "Claim your current chunk (10m warmup, within 2 chunks of own claims, 3-chunk enemy buffer)." },
    { cmd: "/f core", category: "factions", label: "Factions", desc: "Toggle your current claimed chunk between Standard and Core/Citadel (max 4, 2x wall HP, 97% DR, 0 extra power)." },
    { cmd: "/f citadel", category: "factions", label: "Factions", desc: "Alias for /f core — upgrades or downgrades the chunk you're standing in." },
    { cmd: "/f unclaim", category: "factions", label: "Factions", desc: "Unclaim the chunk you are standing in (or cancel its pending warmup)." },
    { cmd: "/f unclaimall", category: "factions", label: "Factions", desc: "Unclaim every chunk owned by your faction (Leader only)." },
    { cmd: "/f sethome", category: "factions", label: "Factions", desc: "Set your faction's shared home inside a claim (auto-upgrades that chunk to Core if under 4)." },
    { cmd: "/f home", category: "factions", label: "Factions", desc: "Teleport to your faction home (15s stand-still warmup, 5-min cooldown)." },
    { cmd: "/f map", category: "factions", label: "Factions", desc: "Show nearby own (+ Standard, # Core), Ally (A), and SafeZone (S) chunks. Enemy claims stay hidden (-)." },
    { cmd: "/f info [faction]", category: "factions", label: "Factions", desc: "View faction power, claims, Core count, allies, members, and raidable status." },
    { cmd: "/f power [player]", category: "factions", label: "Factions", desc: "Check your power (or another player's) out of 20.0 max." },
    { cmd: "/f list", category: "factions", label: "Factions", desc: "List all factions on the server with member, claim, and power counts." },
    { cmd: "/f ally <faction>", category: "factions", label: "Factions", desc: "Request or accept a mutual alliance (allies share Elevators and don't trip Watchstones)." },
    { cmd: "/f neutral <faction>", category: "factions", label: "Factions", desc: "End an alliance (aliases: /f unally, /f enemy)." },
    { cmd: "/f promote <player>", category: "factions", label: "Factions", desc: "Promote a Member to Officer, or transfer leadership from Officer to Leader." },
    { cmd: "/f demote <player>", category: "factions", label: "Factions", desc: "Demote an Officer back to Member (Leader only)." },
    { cmd: "/f kick <player>", category: "factions", label: "Factions", desc: "Remove a member from your faction." },

    // Personal Homes
    { cmd: "/sethome [name]", category: "homes", label: "Homes", desc: "Save a personal home (up to 3 total; blocked inside enemy claims)." },
    { cmd: "/home [name]", category: "homes", label: "Homes", desc: "Teleport to your personal home (10s stand-still warmup, 2-min cooldown)." },
    { cmd: "/homes", category: "homes", label: "Homes", desc: "List all of your saved personal homes." },
    { cmd: "/delhome [name]", category: "homes", label: "Homes", desc: "Delete one of your saved personal homes." },

    // Economy & Bounties
    { cmd: "/shop", category: "economy", label: "Economy", desc: "Open the SlopFactions Market GUI (Building, Redstone, Farm/Ore, Rare Raid Mats)." },
    { cmd: "/bal [player]", category: "economy", label: "Economy", desc: "Check your SlopCoins balance or another player's (alias: /balance)." },
    { cmd: "/pay <player> <amount>", category: "economy", label: "Economy", desc: "Send SlopCoins directly to another player." },
    { cmd: "/bounty set <player> <amount>", category: "economy", label: "Economy", desc: "Post a SlopCoins bounty on a player (min $10). Killer earns cash + Trophy Head." },
    { cmd: "/bounty list", category: "economy", label: "Economy", desc: "List all active bounties across the server." },
    { cmd: "/bounty check <player>", category: "economy", label: "Economy", desc: "Check whether a specific player has an active bounty." }
  ];

  /* ------------------------------------------------------------------------
     DOM References
     ------------------------------------------------------------------------ */
  const recipeTabsEl = document.getElementById("recipe-tabs");
  const breachChainBarEl = document.getElementById("breach-chain-bar");
  const craftingGridEl = document.getElementById("crafting-grid");
  const recipeTagEl = document.getElementById("recipe-tag");
  const recipeTitleEl = document.getElementById("recipe-title");
  const recipeSummaryEl = document.getElementById("recipe-summary");
  const recipeStatsEl = document.getElementById("recipe-stats");
  const recipeMaterialsEl = document.getElementById("recipe-materials");
  const recipeHowtoHeadingEl = document.getElementById("recipe-howto-heading");
  const recipeHowtoListEl = document.getElementById("recipe-howto-list");
  const slotInspectorEl = document.getElementById("slot-inspector");
  const tooltipEl = document.getElementById("craft-tooltip");

  const commandSearchEl = document.getElementById("command-search");
  const commandClearBtnEl = document.getElementById("command-clear-btn");
  const commandFiltersEl = document.getElementById("command-filters");
  const commandCountEl = document.getElementById("command-count");
  const commandTableBodyEl = document.getElementById("command-table-body");
  const commandEmptyEl = document.getElementById("command-empty");

  const mobileNavToggleEl = document.getElementById("mobile-nav-toggle");
  const navLinksEl = document.getElementById("nav-links");
  const toastEl = document.getElementById("toast");

  let activeRecipeId = "breach-tnt";
  let activeCommandCategory = "all";
  let toastTimeout = null;

  /* ------------------------------------------------------------------------
     Toast & Copy Helpers
     ------------------------------------------------------------------------ */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(function () {
      toastEl.hidden = true;
    }, 2000);
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () { showToast("Copied: " + text); },
        function () { fallbackCopy(text); }
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand("copy");
      showToast("Copied: " + text);
    } catch (_err) {
      showToast("Command: " + text);
    }
    document.body.removeChild(temp);
  }

  /* ------------------------------------------------------------------------
     Tooltip & Slot Inspector
     ------------------------------------------------------------------------ */
  function showTooltip(item, x, y) {
    if (!tooltipEl || !item) return;
    tooltipEl.innerHTML =
      `<span class="mc-tooltip-name">${item.name}</span>` +
      `<span class="mc-tooltip-desc">${item.desc}</span>`;
    tooltipEl.hidden = false;

    const pad = 14;
    const rect = tooltipEl.getBoundingClientRect();
    let left = x + pad;
    let top = y + pad;
    if (left + rect.width > window.innerWidth - 10) {
      left = x - rect.width - pad;
    }
    if (top + rect.height > window.innerHeight - 10) {
      top = y - rect.height - pad;
    }
    tooltipEl.style.left = Math.max(8, left) + "px";
    tooltipEl.style.top = Math.max(8, top) + "px";
  }

  function hideTooltip() {
    if (tooltipEl) tooltipEl.hidden = true;
  }

  function inspectSlot(item) {
    if (!slotInspectorEl || !item) return;
    slotInspectorEl.innerHTML = `<strong>${item.name}:</strong> ${item.desc}`;
  }

  function bindSlotEvents(slotEl, item) {
    slotEl.addEventListener("mouseenter", function (e) {
      inspectSlot(item);
      showTooltip(item, e.clientX, e.clientY);
    });
    slotEl.addEventListener("mousemove", function (e) {
      showTooltip(item, e.clientX, e.clientY);
    });
    slotEl.addEventListener("mouseleave", hideTooltip);
    slotEl.addEventListener("focus", function () {
      inspectSlot(item);
    });
    slotEl.addEventListener("click", function () {
      inspectSlot(item);
    });
  }

  /* ------------------------------------------------------------------------
     Render 3x3 Crafting Workbench
     ------------------------------------------------------------------------ */
  function selectRecipe(recipeId) {
    const recipe = RECIPES[recipeId];
    const outEl = document.getElementById("crafting-output");
    if (!recipe || !outEl) return;
    activeRecipeId = recipeId;

    if (recipeTabsEl) {
      recipeTabsEl.querySelectorAll(".recipe-tab").forEach(function (btn) {
        const isActive = btn.dataset.recipe === recipeId;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });
    }

    if (breachChainBarEl) {
      breachChainBarEl.querySelectorAll(".chain-step").forEach(function (btn) {
        btn.classList.toggle("active", btn.dataset.recipe === recipeId);
      });
    }

    if (recipeTagEl) {
      recipeTagEl.textContent = recipe.tagText;
      recipeTagEl.className = "kicker-pill " + recipe.tagClass;
    }
    if (recipeTitleEl) recipeTitleEl.textContent = recipe.title;
    if (recipeSummaryEl) recipeSummaryEl.textContent = recipe.summary;
    if (recipeHowtoHeadingEl) recipeHowtoHeadingEl.textContent = recipe.howtoHeading;

    if (craftingGridEl) {
      craftingGridEl.innerHTML = "";
      recipe.grid.forEach(function (itemKey, idx) {
        const item = ITEMS[itemKey];
        const slot = document.createElement("button");
        slot.type = "button";
        slot.className = "mc-slot";
        slot.setAttribute("role", "gridcell");
        slot.setAttribute("aria-label", `Slot ${idx + 1}: ${item.name}`);
        const tierPip = item.tier ? `<span class="slot-tier-pip">${item.tier}</span>` : "";
        slot.innerHTML = tierPip + item.svg;
        bindSlotEvents(slot, item);
        craftingGridEl.appendChild(slot);
      });
    }

    const outItem = ITEMS[recipe.output.item];
    const countHtml = recipe.output.count > 1 ? `<span class="slot-count">${recipe.output.count}</span>` : "";
    const tierPip = outItem.tier ? `<span class="slot-tier-pip">${outItem.tier}</span>` : "";
    const freshOut = outEl.cloneNode(false);
    freshOut.id = "crafting-output";
    freshOut.innerHTML = tierPip + outItem.svg + countHtml;
    freshOut.setAttribute("aria-label", `Output: ${recipe.output.count}x ${outItem.name}`);
    outEl.parentNode.replaceChild(freshOut, outEl);
    bindSlotEvents(freshOut, outItem);
    inspectSlot(outItem);

    if (recipeMaterialsEl) {
      recipeMaterialsEl.innerHTML = recipe.materials
        .map(function (m) { return `<li>${m}</li>`; })
        .join("");
    }

    if (recipeStatsEl) {
      recipeStatsEl.innerHTML = recipe.stats
        .map(function (s) {
          return `<div class="recipe-stat"><dt>${s.label}</dt><dd>${s.value}</dd></div>`;
        })
        .join("");
    }

    if (recipeHowtoListEl) {
      recipeHowtoListEl.innerHTML = recipe.howto
        .map(function (step) { return `<li>${step}</li>`; })
        .join("");
    }
  }

  /* ------------------------------------------------------------------------
     Searchable Command Cheatsheet
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderCommands() {
    if (!commandTableBodyEl) return;
    const query = (commandSearchEl ? commandSearchEl.value : "").trim().toLowerCase();

    if (commandClearBtnEl) {
      commandClearBtnEl.hidden = query.length === 0;
    }

    const filtered = COMMANDS.filter(function (entry) {
      const catMatch = activeCommandCategory === "all" || entry.category === activeCommandCategory;
      if (!catMatch) return false;
      if (!query) return true;
      return (
        entry.cmd.toLowerCase().includes(query) ||
        entry.desc.toLowerCase().includes(query) ||
        entry.label.toLowerCase().includes(query)
      );
    });

    if (commandCountEl) {
      commandCountEl.textContent = `Showing ${filtered.length} of ${COMMANDS.length} commands`;
    }

    if (filtered.length === 0) {
      commandTableBodyEl.innerHTML = "";
      if (commandEmptyEl) commandEmptyEl.hidden = false;
      return;
    }

    if (commandEmptyEl) commandEmptyEl.hidden = true;

    commandTableBodyEl.innerHTML = filtered
      .map(function (entry) {
        const safeCmd = escapeHtml(entry.cmd);
        const safeDesc = escapeHtml(entry.desc);
        return `<tr>
          <td>
            <button type="button" class="cmd-copy-btn" data-copy="${safeCmd}" title="Copy ${safeCmd}">
              ${safeCmd}
            </button>
          </td>
          <td><span class="cat-tag cat-${entry.category}">${entry.label}</span></td>
          <td>${safeDesc}</td>
        </tr>`;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     Event Wiring & Scroll Spy
     ------------------------------------------------------------------------ */
  function initEvents() {
    if (recipeTabsEl) {
      recipeTabsEl.addEventListener("click", function (e) {
        const btn = e.target.closest(".recipe-tab");
        if (btn && btn.dataset.recipe) {
          selectRecipe(btn.dataset.recipe);
        }
      });
    }

    if (breachChainBarEl) {
      breachChainBarEl.addEventListener("click", function (e) {
        const btn = e.target.closest(".chain-step");
        if (btn && btn.dataset.recipe) {
          selectRecipe(btn.dataset.recipe);
        }
      });
    }

    if (commandSearchEl) {
      commandSearchEl.addEventListener("input", renderCommands);
    }

    if (commandClearBtnEl) {
      commandClearBtnEl.addEventListener("click", function () {
        if (commandSearchEl) {
          commandSearchEl.value = "";
          commandSearchEl.focus();
        }
        renderCommands();
      });
    }

    if (commandFiltersEl) {
      commandFiltersEl.addEventListener("click", function (e) {
        const btn = e.target.closest(".filter-btn");
        if (!btn || !btn.dataset.category) return;
        activeCommandCategory = btn.dataset.category;
        commandFiltersEl.querySelectorAll(".filter-btn").forEach(function (el) {
          el.classList.toggle("active", el === btn);
        });
        renderCommands();
      });
    }

    document.addEventListener("click", function (e) {
      const target = e.target.closest("[data-copy]");
      if (target) {
        copyToClipboard(target.getAttribute("data-copy"));
      }
    });

    if (mobileNavToggleEl && navLinksEl) {
      mobileNavToggleEl.addEventListener("click", function () {
        const isOpen = navLinksEl.classList.toggle("open");
        mobileNavToggleEl.setAttribute("aria-expanded", String(isOpen));
      });
      navLinksEl.addEventListener("click", function (e) {
        if (e.target.closest(".nav-link")) {
          navLinksEl.classList.remove("open");
          mobileNavToggleEl.setAttribute("aria-expanded", "false");
        }
      });
    }

    const navAnchors = Array.from(document.querySelectorAll(".nav-link"));
    const sections = navAnchors
      .map(function (a) { return document.querySelector(a.getAttribute("href")); })
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length > 0) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              const id = "#" + entry.target.id;
              navAnchors.forEach(function (a) {
                a.classList.toggle("active", a.getAttribute("href") === id);
              });
            }
          });
        },
        { rootMargin: "-25% 0px -65% 0px" }
      );
      sections.forEach(function (sec) { observer.observe(sec); });
    }
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  initEvents();
  selectRecipe(activeRecipeId);
  renderCommands();
})();
