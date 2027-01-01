/* ==========================================================================
   SlopFactions — Interactive Portal Logic (Zero External Dependencies)
   Handles: 3x3 Crafting Recipe Viewer, Tooltips, Command Search/Filter,
            Copy-to-Clipboard, Mobile Nav, and Active Section Highlighting.
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Inline SVG Item Icons for the 3x3 Crafting Grid
     ------------------------------------------------------------------------ */
  const ITEMS = {
    tnt: {
      name: "TNT",
      desc: "Standard Minecraft explosive block. Base ingredient for the 3-tier Breach TNT chain.",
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
      desc: "Tier 1 Explosive (9x TNT). Also drops from Random Tank Mobs outside the SafeZone.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="3" y="3" width="26" height="26" rx="3" fill="#b8322c" stroke="#d9823b" stroke-width="2"/>
        <rect x="4" y="11.5" width="24" height="9" fill="#f3e5d0"/>
        <rect x="7" y="14.5" width="18" height="3" rx="1" fill="#8f241f"/>
        <path d="M4 4l4 4M28 4l-4 4M4 28l4-4M28 28l-4-4" stroke="#f0b354" stroke-width="1.6"/>
      </svg>`
    },
    double_compressed_tnt: {
      name: "Double-Compressed TNT",
      tier: "T2",
      desc: "Tier 2 Explosive (9x Compressed TNT = 81x TNT). Heavy siege component.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="3" y="3" width="26" height="26" rx="3" fill="#8c1d24" stroke="#f0b354" stroke-width="2.2"/>
        <rect x="4" y="11" width="24" height="10" fill="#fde68a"/>
        <path d="M9 16h14" stroke="#7c1d19" stroke-width="3" stroke-linecap="round"/>
        <circle cx="16" cy="16" r="3" fill="#d9823b"/>
        <rect x="6" y="6" width="20" height="20" rx="2" fill="none" stroke="#f0b354" stroke-opacity="0.45" stroke-dasharray="3 2"/>
      </svg>`
    },
    breach_tnt: {
      name: "Breach TNT",
      tier: "T3",
      desc: "Ultimate Siege Charge (324x TNT). 28 HP blast + 5-min regen suppression. Prime with Fire Charge!",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="3" y="3" width="26" height="26" rx="4" fill="#231226" stroke="#e5534b" stroke-width="2.2"/>
        <rect x="6" y="6" width="20" height="20" rx="2" fill="#7c1927" stroke="#c084fc" stroke-width="1.4"/>
        <path d="M16 8l5.5 8L16 24l-5.5-8L16 8Z" fill="#f0b354" stroke="#fff3c4" stroke-width="1.2"/>
        <circle cx="16" cy="16" r="2.6" fill="#e5534b"/>
      </svg>`
    },
    netherite_ingot: {
      name: "Netherite Ingot",
      desc: "Reinforced ancient alloy used to stabilize Breach TNT and Scout Compasses.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M6 19l6-9h12l2 5-6 9H8l-2-5Z" fill="#47424a" stroke="#857b8c" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M12 10h12l-5 7H7l5-7Z" fill="#635c68"/>
        <path d="M10 13h8" stroke="#a69aad" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`
    },
    nether_star: {
      name: "Nether Star",
      desc: "Radiant Wither core that powers high-tier siege explosives and long-range tracking.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16 3l3.2 9.2L29 16l-9.8 3.8L16 29l-3.2-9.2L3 16l9.8-3.8L16 3Z" fill="#f8fafc" stroke="#c495ff" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="16" cy="16" r="3.4" fill="#f0b354"/>
      </svg>`
    },
    recovery_compass: {
      name: "Recovery Compass",
      desc: "Sculk-infused compass core upgraded into the enemy-tracking Scout Compass.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="11" fill="#10212b" stroke="#22b8cf" stroke-width="2"/>
        <circle cx="16" cy="16" r="7.5" fill="#09131a"/>
        <path d="M16 9l2.6 7-2.6 7-2.6-7L16 9Z" fill="#3bc9db"/>
        <circle cx="16" cy="16" r="1.8" fill="#e6fcf5"/>
      </svg>`
    },
    echo_shard: {
      name: "Echo Shard",
      desc: "Deep Dark resonant crystal. Drops from Ancient Cities and Random Tank Mobs.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M17 4l7 8-4 15-9 1-4-11 10-13Z" fill="#0d4f5c" stroke="#3bc9db" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M16 8l4 6-3 9-5-5 4-10Z" fill="#22b8cf" fill-opacity="0.55"/>
      </svg>`
    },
    scout_compass: {
      name: "Scout Compass",
      desc: "60m cooldown, 3 charges. Pings enemy territory within a ~400-block fuzzy radius.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="11.5" fill="#1b1429" stroke="#f0b354" stroke-width="2"/>
        <circle cx="16" cy="16" r="8" fill="#0e0b16" stroke="#a86bf5" stroke-width="1.4"/>
        <path d="M16 8l3 8-3 8-3-8 3-8Z" fill="#c084fc"/>
        <path d="M16 8l3 8h-6l3-8Z" fill="#f0b354"/>
        <circle cx="16" cy="16" r="2" fill="#fff"/>
      </svg>`
    },
    wool: {
      name: "Wool (Any Color)",
      desc: "Soft cushioning outer ring for crafting Elevator Blocks.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="4" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.6"/>
        <path d="M9 11h5M18 11h5M11 16h10M9 21h6M18 21h5" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/>
      </svg>`
    },
    ender_pearl: {
      name: "Ender Pearl",
      desc: "Teleportation core powering vertical Elevator Block travel.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="10.5" fill="#0d5c54" stroke="#3fb984" stroke-width="1.8"/>
        <circle cx="13" cy="12" r="3.5" fill="#6ee7b7" fill-opacity="0.65"/>
        <circle cx="18" cy="18" r="2.5" fill="#062e2a"/>
      </svg>`
    },
    elevator_block: {
      name: "Elevator Block",
      desc: "Craft yields 2x blocks. Jump to go up, Sneak to go down. Faction-locked.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="4" fill="#18272b" stroke="#3fb984" stroke-width="2"/>
        <path d="M16 9l5 5h-3.2v4H21l-5 5-5-5h3.2v-4H11l5-5Z" fill="#6ee7b7"/>
      </svg>`
    },
    sculk_sensor: {
      name: "Sculk Sensor",
      desc: "Vibration detector at the heart of the Stealth Watchstone.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="16" width="24" height="11" rx="2" fill="#0c2f3a" stroke="#22b8cf" stroke-width="1.6"/>
        <path d="M9 16l-2-8M14 16l-1-9M18 16l1-9M23 16l2-8" stroke="#3bc9db" stroke-width="2" stroke-linecap="round"/>
        <circle cx="16" cy="21.5" r="2.2" fill="#6ee7b7"/>
      </svg>`
    },
    amethyst_shard: {
      name: "Amethyst Shard",
      desc: "Resonant crystal cluster used to focus perimeter alerts.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16 4l7 10-3 13H12L9 14l7-10Z" fill="#8b4de8" stroke="#d8b4fe" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M16 4l2 12-2 11" stroke="#e9d5ff" stroke-opacity="0.65" stroke-width="1.3"/>
      </svg>`
    },
    obsidian: {
      name: "Obsidian",
      desc: "Dense volcanic anchor casing for the Stealth Watchstone.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="3" fill="#181226" stroke="#5b4384" stroke-width="1.8"/>
        <path d="M9 10l4 3-2 6M22 9l-3 5 3 7M13 22l5-3" stroke="#7c5bb5" stroke-opacity="0.7" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`
    },
    stealth_watchstone: {
      name: "Stealth Watchstone",
      desc: "Quiet online-owner perimeter alarm. Alerts faction owners silently without tipping off raiders.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="5" fill="#181326" stroke="#a86bf5" stroke-width="2"/>
        <circle cx="16" cy="16" r="7.5" fill="#0d2a33" stroke="#c495ff" stroke-width="1.5"/>
        <circle cx="16" cy="16" r="3" fill="#3bc9db"/>
        <path d="M16 6v2M16 24v2M6 16h2M24 16h2" stroke="#f0b354" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`
    }
  };

  /* ------------------------------------------------------------------------
     Custom Recipes Dataset
     ------------------------------------------------------------------------ */
  const RECIPES = {
    "compressed-tnt": {
      title: "Compressed TNT",
      badgeText: "Tier 1 • Breach Chain",
      badgeClass: "badge-copper",
      isBreachChain: true,
      grid: [
        "tnt", "tnt", "tnt",
        "tnt", "tnt", "tnt",
        "tnt", "tnt", "tnt"
      ],
      output: { item: "compressed_tnt", count: 1 },
      summary: "The first step of the 3-tier Breach TNT progression. Compacts 9 standard TNT into a dense siege component—also dropped directly by Random Tank Mobs outside the SafeZone.",
      stats: [
        { label: "TNT Equivalent", value: "9x Standard TNT" },
        { label: "Chain Role", value: "Tier 1 Component" },
        { label: "Mob Shortcut", value: "Drops from Tank Mobs" },
        { label: "Next Upgrade", value: "9x -> Double-Compressed" }
      ],
      materials: [
        { qty: "9x", name: "TNT" }
      ],
      rulesHeading: "Progression Notes",
      rules: [
        "Fill all <strong>9 crafting slots</strong> with standard TNT to forge 1x Compressed TNT.",
        "Hunting <strong>Slop Titans, Iron Behemoths, or Nether Colossi</strong> lets your faction skip gunpowder farming by looting Compressed TNT directly.",
        "Combine <strong>9x Compressed TNT</strong> in a crafting table to produce Tier 2 Double-Compressed TNT (81 TNT)."
      ]
    },
    "double-compressed-tnt": {
      title: "Double-Compressed TNT",
      badgeText: "Tier 2 • Breach Chain",
      badgeClass: "badge-copper",
      isBreachChain: true,
      grid: [
        "compressed_tnt", "compressed_tnt", "compressed_tnt",
        "compressed_tnt", "compressed_tnt", "compressed_tnt",
        "compressed_tnt", "compressed_tnt", "compressed_tnt"
      ],
      output: { item: "double_compressed_tnt", count: 1 },
      summary: "Packs 9 Compressed TNT blocks—81 standard TNT total—into an ultra-dense volatile casing. Four of these form the explosive core of a Breach TNT.",
      stats: [
        { label: "TNT Equivalent", value: "81x Standard TNT" },
        { label: "Chain Role", value: "Tier 2 Component" },
        { label: "Compressed Needed", value: "9x Compressed TNT" },
        { label: "Next Upgrade", value: "4x + Netherite + Star" }
      ],
      materials: [
        { qty: "9x", name: "Compressed TNT" },
        { qty: "81x", name: "Total Raw TNT" }
      ],
      rulesHeading: "Progression Notes",
      rules: [
        "Requires <strong>9x Compressed TNT</strong> across the full 3&times;3 grid (<strong>81 TNT</strong> equivalent).",
        "Store Double-Compressed TNT inside protected claims—losing a raid stash sets a rival faction up for a Breach TNT.",
        "Pair <strong>4x Double-Compressed TNT</strong> with <strong>4x Netherite Ingots</strong> and <strong>1x Nether Star</strong> to craft Breach TNT."
      ]
    },
    "breach-tnt": {
      title: "Breach TNT",
      badgeText: "Tier 3 • Volatile Siege",
      badgeClass: "badge-crimson",
      isBreachChain: true,
      grid: [
        "netherite_ingot", "double_compressed_tnt", "netherite_ingot",
        "double_compressed_tnt", "nether_star", "double_compressed_tnt",
        "netherite_ingot", "double_compressed_tnt", "netherite_ingot"
      ],
      output: { item: "breach_tnt", count: 1 },
      summary: "The apex siege explosive of SlopFactions, condensing 324 TNT, 4 Netherite Ingots, and a Nether Star into a high-stakes breach charge with counterplay for both raiders and defenders.",
      stats: [
        { label: "Total Explosive", value: "324x TNT Equivalent" },
        { label: "Block Damage", value: "28 HP Siege Blast" },
        { label: "Fuse / Defuse", value: "8s (Shears Defusable)" },
        { label: "Regen Lockout", value: "5-Min Suppression" }
      ],
      materials: [
        { qty: "4x", name: "Double-Compressed TNT (324 TNT)" },
        { qty: "4x", name: "Netherite Ingot" },
        { qty: "1x", name: "Nether Star" }
      ],
      rulesHeading: "Volatile Breach TNT Rules",
      rules: [
        "<strong>Fire Charge Prime:</strong> Must be primed deliberately using a <strong>Fire Charge</strong>.",
        "<strong>8-Second Defusable Fuse:</strong> Once primed, Breach TNT ticks for <strong>8 seconds</strong>—defenders can rush in and defuse it with <strong>Shears</strong>!",
        "<strong>Arrow Instant Detonation:</strong> Shooting a primed Breach TNT with an <strong>arrow</strong> triggers immediate detonation—protect the charge or snipe it early.",
        "<strong>28 HP + 5-Min Regen Suppression:</strong> Deals <strong>28 HP</strong> block damage (obliterating 15 HP Standard walls and cracking 30 HP Cores) while suppressing block regeneration for <strong>5 full minutes</strong>."
      ]
    },
    "scout-compass": {
      title: "Scout Compass",
      badgeText: "Intel & Tracking",
      badgeClass: "badge-amethyst",
      isBreachChain: false,
      grid: [
        "netherite_ingot", "nether_star", "netherite_ingot",
        "echo_shard", "recovery_compass", "echo_shard",
        "netherite_ingot", "nether_star", "netherite_ingot"
      ],
      output: { item: "scout_compass", count: 1 },
      summary: "Enemy claims are invisible on SlopFactions—so the Scout Compass is your premier recon tool. It narrows down rival territory without handing you exact coordinates on a silver platter.",
      stats: [
        { label: "Cooldown", value: "60 Minutes" },
        { label: "Durability", value: "3 Charges" },
        { label: "Ping Accuracy", value: "~400-Block Fuzzy Ping" },
        { label: "Key Drop Source", value: "Echo Shards (Tank Mobs)" }
      ],
      materials: [
        { qty: "1x", name: "Recovery Compass" },
        { qty: "4x", name: "Netherite Ingot" },
        { qty: "2x", name: "Nether Star" },
        { qty: "2x", name: "Echo Shard" }
      ],
      rulesHeading: "Recon & Tracking Mechanics",
      rules: [
        "<strong>~400-Block Fuzzy Ping:</strong> Points toward a general ~400-block zone around enemy territory—you still have to scout the terrain with your eyes.",
        "<strong>3 Charges Total:</strong> Each Scout Compass holds <strong>3 uses</strong> before breaking, making every ping a strategic decision.",
        "<strong>60-Minute Cooldown:</strong> Prevents spam-scanning the 6,000-block world and keeps stealth bases viable.",
        "Farm <strong>Echo Shards</strong> from Random Tank Mobs outside the SafeZone to fund your faction's recon kit."
      ]
    },
    "elevator-block": {
      title: "Elevator Block",
      badgeText: "Base Mobility",
      badgeClass: "badge-emerald",
      isBreachChain: false,
      grid: [
        "wool", "wool", "wool",
        "wool", "ender_pearl", "wool",
        "wool", "wool", "wool"
      ],
      output: { item: "elevator_block", count: 2 },
      summary: "Clean, redstone-free vertical travel for multi-story cottages, underground vaults, and secret bunkers. Crafted in pairs and automatically locked to your faction.",
      stats: [
        { label: "Craft Output", value: "2x Elevator Blocks" },
        { label: "Ascend", value: "Press Jump (Space)" },
        { label: "Descend", value: "Press Sneak (Shift)" },
        { label: "Security", value: "Faction-Locked" }
      ],
      materials: [
        { qty: "8x", name: "Wool (Any Color)" },
        { qty: "1x", name: "Ender Pearl" }
      ],
      rulesHeading: "Placement & Security Rules",
      rules: [
        "<strong>Vertical Alignment:</strong> Place two or more Elevator Blocks along the same X/Z column to link floors instantaneously.",
        "<strong>Jump Up / Sneak Down:</strong> Stand on an elevator and tap <strong>Jump</strong> to warp up, or <strong>Sneak</strong> to drop down a floor.",
        "<strong>Faction-Locked:</strong> Only members of your faction can activate your claimed elevators—raiders cannot hijack your shafts."
      ]
    },
    "stealth-watchstone": {
      title: "Stealth Watchstone",
      badgeText: "Perimeter Defense",
      badgeClass: "badge-amethyst",
      isBreachChain: false,
      grid: [
        "obsidian", "amethyst_shard", "obsidian",
        "amethyst_shard", "sculk_sensor", "amethyst_shard",
        "obsidian", "amethyst_shard", "obsidian"
      ],
      output: { item: "stealth_watchstone", count: 1 },
      summary: "A silent perimeter sentry hidden inside your walls or garden. Detects encroaching outsiders and quietly notifies online faction owners so you can ambush raiders on Home Turf.",
      stats: [
        { label: "Alert Mode", value: "Quiet Owner Ping" },
        { label: "Trigger", value: "Perimeter Intrusion" },
        { label: "Recipient", value: "Online Faction Owners" },
        { label: "Synergy", value: "Pairs w/ Home Turf 92% DR" }
      ],
      materials: [
        { qty: "1x", name: "Sculk Sensor" },
        { qty: "4x", name: "Amethyst Shard" },
        { qty: "4x", name: "Obsidian" }
      ],
      rulesHeading: "Silent Alarm Mechanics",
      rules: [
        "<strong>Quiet Perimeter Alarm:</strong> Discreetly alerts <strong>online faction owners</strong> when an outsider trips the perimeter—no loud sirens that tip off the intruder.",
        "<strong>Home Turf Ambush:</strong> Use the early warning to warp home with <code>/f home</code> and leverage your <strong>92% Home Turf damage reduction</strong> + Shears to shut down Breach TNT.",
        "Tuck Watchstones behind floors, hedges, or attic walls for maximum stealth."
      ]
    }
  };

  /* ------------------------------------------------------------------------
     Command Reference Dataset
     ------------------------------------------------------------------------ */
  const COMMANDS = [
    // Factions (/f)
    { cmd: "/f create <name>", category: "factions", label: "Factions", desc: "Found a new faction with your friends." },
    { cmd: "/f claim", category: "factions", label: "Factions", desc: "Claim your current chunk (invisible to enemies; 10-min warmup & anti-radar buffer apply)." },
    { cmd: "/f unclaim", category: "factions", label: "Factions", desc: "Release your claim on the current chunk." },
    { cmd: "/f invite <player>", category: "factions", label: "Factions", desc: "Invite a friend to join your faction." },
    { cmd: "/f join <faction>", category: "factions", label: "Factions", desc: "Accept an invitation and join a faction." },
    { cmd: "/f sethome", category: "factions", label: "Factions", desc: "Set your faction's shared rally point inside claimed land." },
    { cmd: "/f home", category: "factions", label: "Factions", desc: "Teleport straight to your faction home—ideal when a Watchstone pings!" },
    { cmd: "/f info [faction]", category: "factions", label: "Factions", desc: "View faction roster, status, and claim overview." },
    { cmd: "/f leave", category: "factions", label: "Factions", desc: "Leave your current faction." },

    // Homes (/sethome, /home)
    { cmd: "/sethome [name]", category: "homes", label: "Homes", desc: "Save your personal home warp point." },
    { cmd: "/home [name]", category: "homes", label: "Homes", desc: "Teleport back to your saved personal home." },
    { cmd: "/delhome [name]", category: "homes", label: "Homes", desc: "Delete an old personal home marker." },

    // Economy & Bounties (/shop, /bal, /pay, /bounty)
    { cmd: "/shop", category: "economy", label: "Economy", desc: "Open the SlopFactions server shop to spend or earn SlopCoins." },
    { cmd: "/bal [player]", category: "economy", label: "Economy", desc: "Check your current SlopCoins balance (or another player's)." },
    { cmd: "/pay <player> <amount>", category: "economy", label: "Economy", desc: "Send SlopCoins directly to a friend or trading partner." },
    { cmd: "/bounty", category: "economy", label: "Economy", desc: "Browse active player bounties posted across the server." },
    { cmd: "/bounty set <player> <amount>", category: "economy", label: "Economy", desc: "Place a SlopCoins bounty on a rival's head." },

    // Discord Server Controls
    { cmd: "/start", category: "discord", label: "Discord", desc: "Run in Discord to boot up the Paper 26.4.1 server on demand." },
    { cmd: "/stop", category: "discord", label: "Discord", desc: "Run in Discord to gracefully shut down the server when nobody is playing." },
    { cmd: "/status", category: "discord", label: "Discord", desc: "Run in Discord to inspect live server status, uptime, and online players." }
  ];

  /* ------------------------------------------------------------------------
     DOM References
     ------------------------------------------------------------------------ */
  const recipeTabsEl = document.getElementById("recipe-tabs");
  const breachChainBarEl = document.getElementById("breach-chain-bar");
  const craftingGridEl = document.getElementById("crafting-grid");
  const recipeCategoryBadgeEl = document.getElementById("recipe-category-badge");
  const recipeTitleEl = document.getElementById("recipe-title");
  const recipeSummaryEl = document.getElementById("recipe-summary");
  const recipeStatsEl = document.getElementById("recipe-stats");
  const recipeRulesHeadingEl = document.getElementById("recipe-rules-heading");
  const recipeRulesListEl = document.getElementById("recipe-rules-list");
  const recipeRawMaterialsEl = document.getElementById("recipe-raw-materials");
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
    }, 2200);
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
     Tooltip & Slot Inspection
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
     Render 3x3 Crafting Recipe Viewer
     ------------------------------------------------------------------------ */
  function selectRecipe(recipeId) {
    const outEl = document.getElementById("crafting-output");
    if (outEl) {
      renderRecipeWithOutput(recipeId, outEl);
    }
  }

  function renderRecipeWithOutput(recipeId, outEl) {
    const recipe = RECIPES[recipeId];
    if (!recipe) return;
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

    if (recipeCategoryBadgeEl) {
      recipeCategoryBadgeEl.textContent = recipe.badgeText;
      recipeCategoryBadgeEl.className = "badge " + recipe.badgeClass;
    }
    if (recipeTitleEl) recipeTitleEl.textContent = recipe.title;
    if (recipeSummaryEl) recipeSummaryEl.textContent = recipe.summary;
    if (recipeRulesHeadingEl) recipeRulesHeadingEl.textContent = recipe.rulesHeading;

    if (craftingGridEl) {
      craftingGridEl.innerHTML = "";
      recipe.grid.forEach(function (itemKey, index) {
        const item = ITEMS[itemKey];
        const slot = document.createElement("button");
        slot.type = "button";
        slot.className = "mc-slot";
        slot.setAttribute("role", "gridcell");
        slot.setAttribute("aria-label", `Slot ${index + 1}: ${item.name}`);
        const tierBadge = item.tier ? `<span class="slot-tier-pip">${item.tier}</span>` : "";
        slot.innerHTML = tierBadge + item.svg;
        bindSlotEvents(slot, item);
        craftingGridEl.appendChild(slot);
      });
    }

    const outItem = ITEMS[recipe.output.item];
    const countBadge = recipe.output.count > 1 ? `<span class="slot-count">${recipe.output.count}</span>` : "";
    const tierBadge = outItem.tier ? `<span class="slot-tier-pip">${outItem.tier}</span>` : "";
    const freshOut = outEl.cloneNode(false);
    freshOut.id = "crafting-output";
    freshOut.innerHTML = tierBadge + outItem.svg + countBadge;
    freshOut.setAttribute("aria-label", `Output: ${recipe.output.count}x ${outItem.name}`);
    outEl.parentNode.replaceChild(freshOut, outEl);
    bindSlotEvents(freshOut, outItem);
    inspectSlot(outItem);

    if (recipeRawMaterialsEl) {
      recipeRawMaterialsEl.innerHTML = recipe.materials
        .map(function (m) { return `<li><strong>${m.qty}</strong> ${m.name}</li>`; })
        .join("");
    }

    if (recipeStatsEl) {
      recipeStatsEl.innerHTML = recipe.stats
        .map(function (s) { return `<div class="recipe-stat-box"><span>${s.label}</span><strong>${s.value}</strong></div>`; })
        .join("");
    }

    if (recipeRulesListEl) {
      recipeRulesListEl.innerHTML = recipe.rules
        .map(function (rule) { return `<li>${rule}</li>`; })
        .join("");
    }
  }

  /* ------------------------------------------------------------------------
     Searchable Command Reference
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
      const catOk = activeCommandCategory === "all" || entry.category === activeCommandCategory;
      if (!catOk) return false;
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
          <td><span class="cat-badge cat-${entry.category}">${entry.label}</span></td>
          <td>${safeDesc}</td>
        </tr>`;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     Event Wiring & Navigation Highlighting
     ------------------------------------------------------------------------ */
  function initEvents() {
    // Recipe selector tabs
    if (recipeTabsEl) {
      recipeTabsEl.addEventListener("click", function (e) {
        const btn = e.target.closest(".recipe-tab");
        if (btn && btn.dataset.recipe) {
          selectRecipe(btn.dataset.recipe);
        }
      });
    }

    // Breach chain stepper
    if (breachChainBarEl) {
      breachChainBarEl.addEventListener("click", function (e) {
        const btn = e.target.closest(".chain-step");
        if (btn && btn.dataset.recipe) {
          selectRecipe(btn.dataset.recipe);
        }
      });
    }

    // Command search & clear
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

    // Command category filters
    if (commandFiltersEl) {
      commandFiltersEl.addEventListener("click", function (e) {
        const btn = e.target.closest(".filter-pill");
        if (!btn || !btn.dataset.category) return;
        activeCommandCategory = btn.dataset.category;
        commandFiltersEl.querySelectorAll(".filter-pill").forEach(function (pill) {
          pill.classList.toggle("active", pill === btn);
        });
        renderCommands();
      });
    }

    // Global click-to-copy for Discord chips & command table buttons
    document.addEventListener("click", function (e) {
      const copyTarget = e.target.closest("[data-copy]");
      if (copyTarget) {
        copyToClipboard(copyTarget.getAttribute("data-copy"));
      }
    });

    // Mobile navigation drawer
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

    // Active nav highlight on scroll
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
        { rootMargin: "-30% 0px -60% 0px" }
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
