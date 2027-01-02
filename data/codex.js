/**
 * SlopFactions Wiki Codex Data Module
 * Single source of truth audited directly against live Paper plugin configs & Java services.
 * Plain browser global (window.SLOP_CODEX) — zero build step required.
 */
window.SLOP_CODEX = {
  meta: {
    name: "SlopFactions",
    serverVersion: "Paper 26.4.1",
    packVersion: "v5",
    packDownloadPath: "slopfactions-resourcepack-v5.zip",
    worldBorderRadius: 6000,
    safezoneRadius: 500,
    onePlayerSleep: true,
    currencyName: "SlopCoins",
    currencySymbol: "$",
    startingBalance: 100,
    textureBaseUrl: "assets/textures/item/",
    modelBaseUrl: "assets/models/"
  },

  spawnCitadel: {
    coordinates: "(0, 0)",
    safezoneRadius: 500,
    uneditable: true,
    onePlayerSleep: true,
    summary: "100% uneditable 500-block sanctuary centered at (0, 0). Block edits and PvP are disabled; public crafting, smithing, Lv.30 enchanting, pre-fueled brewing stands, and Ender Chests are open to all players.",
    sleepSummary: "1 sleeping player in any Overworld bed skips night and thunderstorms to dawn.",
    districts: [
      {
        name: "Arcane Athenaeum & Alchemist Apothecary",
        zone: "North-West",
        badge: "Lv.30 + Auto-Fuel",
        details: "Full Lv.30 Enchanting Altar and pre-fueled public Alchemist Brewing Stands (auto-fueled; no Blaze Powder required at Spawn)."
      },
      {
        name: "Master Blacksmith Great Forge",
        zone: "North-East",
        badge: "Public Forge",
        details: "Public Anvils, Smithing Tables, Grindstones, Stonecutters, Looms, Crafting Tables, Cartography Table, and Ender Chests."
      },
      {
        name: "Royal Slop Airfield & Civic Motor Court",
        zone: "East",
        badge: "East Runway",
        details: "Unobstructed Bush Plane takeoff runway, ATC tower, and 3-bay Honda Civic deployment court."
      },
      {
        name: "Hearth Tavern, Koi Lagoon & Nether Bastion",
        zone: "South & West",
        badge: "Portal & Tavern",
        details: "Lakeside Hearth Tavern (with pre-fueled public Brewing Stand) and Koi Lagoon to the South; Nether Bastion Portal and Faction War Hall wall-tier display to the West."
      }
    ],
    transit: [
      "4 Cardinal Mountain Viaducts: Terrain-reaching stairways linking the citadel plaza to surrounding valleys and ridges.",
      "Express Water Cliff Drops: Clear 3×3 vertical free-fall shafts into 2-block-deep water plunge pools at all 4 cardinal gates.",
      "Soul-Sand Bubble Up-Elevators: Enclosed upward bubble columns returning from valley terrain directly to the gatehouse plaza."
    ]
  },

  recipes: [
    {
      id: "compressed_tnt",
      name: "Compressed TNT",
      category: "raiding",
      yield: 1,
      texture: "assets/textures/item/compressed_tnt.png",
      pdcCustom: true,
      description: "9x TNT compressed into a dense charge. Crafting component for Double-Compressed TNT, Siege Banners, Thermite Paste, and The Tater Cannon.",
      grid: [
        "TNT", "TNT", "TNT",
        "TNT", "TNT", "TNT",
        "TNT", "TNT", "TNT"
      ],
      ingredients: {
        TNT: { label: "TNT", custom: false }
      },
      rawMaterials: [
        { item: "TNT", count: 9 }
      ]
    },
    {
      id: "double_compressed_tnt",
      name: "Double-Compressed TNT",
      category: "raiding",
      yield: 1,
      texture: "assets/textures/item/double_compressed_tnt.png",
      pdcCustom: true,
      description: "81x TNT compressed into a single block. Required to forge Breach TNT.",
      grid: [
        "compressed_tnt", "compressed_tnt", "compressed_tnt",
        "compressed_tnt", "compressed_tnt", "compressed_tnt",
        "compressed_tnt", "compressed_tnt", "compressed_tnt"
      ],
      ingredients: {
        compressed_tnt: { label: "Compressed TNT", custom: true, texture: "assets/textures/item/compressed_tnt.png" }
      },
      rawMaterials: [
        { item: "TNT", count: 81 }
      ]
    },
    {
      id: "breach_tnt",
      name: "Breach TNT",
      category: "raiding",
      yield: 1,
      texture: "assets/textures/item/breach_tnt.png",
      pdcCustom: true,
      description: "324x TNT siege charge. Deals 28 wall HP damage in a 3.5-block radius and suppresses durability regen for 5 minutes (5-block radius). Prime with Fire Charge; defuse with Shears.",
      grid: [
        "GOLD_BLOCK", "double_compressed_tnt", "GOLD_BLOCK",
        "double_compressed_tnt", "DIAMOND_BLOCK", "double_compressed_tnt",
        "GOLD_BLOCK", "double_compressed_tnt", "GOLD_BLOCK"
      ],
      ingredients: {
        GOLD_BLOCK: { label: "Block of Gold", custom: false },
        double_compressed_tnt: { label: "Double-Compressed TNT", custom: true, texture: "assets/textures/item/double_compressed_tnt.png" },
        DIAMOND_BLOCK: { label: "Block of Diamond", custom: false }
      },
      rawMaterials: [
        { item: "TNT", count: 324 },
        { item: "Block of Gold", count: 4 },
        { item: "Block of Diamond", count: 1 }
      ]
    },
    {
      id: "siege_banner",
      name: "Siege Banner",
      category: "raiding",
      yield: 1,
      texture: "assets/textures/item/siege_banner.png",
      pdcCustom: true,
      description: "Plant in Wilderness within 64 blocks of an online enemy claim. After a 2-minute alert warmup, grants 4.0x reinforced explosion damage and pauses wall regen for 30 minutes.",
      grid: [
        "GOLD_BLOCK", "DIAMOND_BLOCK", "GOLD_BLOCK",
        "compressed_tnt", "WHITE_BANNER", "compressed_tnt",
        "OBSIDIAN", "OBSIDIAN", "OBSIDIAN"
      ],
      ingredients: {
        GOLD_BLOCK: { label: "Block of Gold", custom: false },
        DIAMOND_BLOCK: { label: "Block of Diamond", custom: false },
        compressed_tnt: { label: "Compressed TNT", custom: true, texture: "assets/textures/item/compressed_tnt.png" },
        WHITE_BANNER: { label: "White Banner", custom: false },
        OBSIDIAN: { label: "Obsidian", custom: false }
      },
      rawMaterials: [
        { item: "TNT", count: 18 },
        { item: "Block of Gold", count: 2 },
        { item: "Block of Diamond", count: 1 },
        { item: "Obsidian", count: 3 },
        { item: "White Banner", count: 1 }
      ]
    },
    {
      id: "lockpick",
      name: "Lockpick",
      category: "raiding",
      yield: 1,
      texture: "assets/textures/item/lockpick.png",
      pdcCustom: true,
      description: "Unbreakable stealth infiltration tool. Channels open online enemy doors (20s), chests (35s), or walls (60s). User takes 2.25x Exposed damage while channeling; interruption triggers a 5-minute Caught Red-Handed alert.",
      grid: [
        "DIAMOND_BLOCK", "GOLD_BLOCK", "DIAMOND_BLOCK",
        "AMETHYST_SHARD", "TRIPWIRE_HOOK", "AMETHYST_SHARD",
        "DIAMOND_BLOCK", "GOLD_BLOCK", "DIAMOND_BLOCK"
      ],
      ingredients: {
        DIAMOND_BLOCK: { label: "Block of Diamond", custom: false },
        GOLD_BLOCK: { label: "Block of Gold", custom: false },
        AMETHYST_SHARD: { label: "Amethyst Shard", custom: false },
        TRIPWIRE_HOOK: { label: "Tripwire Hook", custom: false }
      },
      rawMaterials: [
        { item: "Block of Diamond", count: 4 },
        { item: "Block of Gold", count: 2 },
        { item: "Amethyst Shard", count: 2 },
        { item: "Tripwire Hook", count: 1 }
      ]
    },
    {
      id: "thermite_paste",
      name: "Thermite Paste",
      category: "raiding",
      yield: 1,
      texture: "assets/textures/item/thermite_paste.png",
      pdcCustom: true,
      description: "Melts 1 online enemy wall block over 45 seconds with no explosion or global alert. Extinguishable with a Water Bucket. Cannot melt containers, Bedrock, or Reinforced Deepslate.",
      grid: [
        "REDSTONE_BLOCK", "GOLD_BLOCK", "FLINT_AND_STEEL",
        "compressed_tnt", "DIAMOND_BLOCK", "compressed_tnt",
        "FLINT_AND_STEEL", "GOLD_BLOCK", "REDSTONE_BLOCK"
      ],
      ingredients: {
        REDSTONE_BLOCK: { label: "Block of Redstone", custom: false },
        GOLD_BLOCK: { label: "Block of Gold", custom: false },
        FLINT_AND_STEEL: { label: "Flint and Steel", custom: false },
        compressed_tnt: { label: "Compressed TNT", custom: true, texture: "assets/textures/item/compressed_tnt.png" },
        DIAMOND_BLOCK: { label: "Block of Diamond", custom: false }
      },
      rawMaterials: [
        { item: "TNT", count: 18 },
        { item: "Block of Diamond", count: 1 },
        { item: "Block of Redstone", count: 2 },
        { item: "Block of Gold", count: 2 },
        { item: "Flint and Steel", count: 2 }
      ]
    },
    {
      id: "scout_compass",
      name: "Scout Compass",
      category: "utility",
      yield: 1,
      texture: "assets/textures/item/scout_compass.png",
      pdcCustom: true,
      description: "3-charge directional tracker with a 60-minute cooldown. Right-click for a fuzzy ping (~400b offset, +/-100b jitter) toward an online enemy claim. Consumed when empty.",
      grid: [
        "GOLD_BLOCK", "DIAMOND_BLOCK", "GOLD_BLOCK",
        "AMETHYST_SHARD", "COMPASS", "AMETHYST_SHARD",
        "GOLD_BLOCK", "DIAMOND_BLOCK", "GOLD_BLOCK"
      ],
      ingredients: {
        GOLD_BLOCK: { label: "Block of Gold", custom: false },
        DIAMOND_BLOCK: { label: "Block of Diamond", custom: false },
        AMETHYST_SHARD: { label: "Amethyst Shard", custom: false },
        COMPASS: { label: "Compass", custom: false }
      },
      rawMaterials: [
        { item: "Block of Gold", count: 4 },
        { item: "Block of Diamond", count: 2 },
        { item: "Amethyst Shard", count: 2 },
        { item: "Compass", count: 1 }
      ]
    },
    {
      id: "elevator_block",
      name: "Elevator Block",
      category: "utility",
      yield: 2,
      texture: "assets/textures/item/elevator_block.png",
      pdcCustom: true,
      description: "Instant vertical base transit up to 64 blocks apart. Jump to ascend, Sneak to descend. Faction & ally locked inside claimed territory.",
      grid: [
        "WHITE_WOOL", "WHITE_WOOL", "WHITE_WOOL",
        "WHITE_WOOL", "ENDER_PEARL", "WHITE_WOOL",
        "WHITE_WOOL", "WHITE_WOOL", "WHITE_WOOL"
      ],
      ingredients: {
        WHITE_WOOL: { label: "White Wool", custom: false },
        ENDER_PEARL: { label: "Ender Pearl", custom: false }
      },
      rawMaterials: [
        { item: "White Wool", count: 8 },
        { item: "Ender Pearl", count: 1 }
      ]
    },
    {
      id: "watchstone",
      name: "Stealth Watchstone",
      category: "utility",
      yield: 1,
      texture: "assets/textures/item/watchstone.png",
      pdcCustom: true,
      description: "Perimeter alarm placed inside your own mature claim. Silently alerts online faction members when an enemy enters within 10 blocks (60s cooldown).",
      grid: [
        "OBSIDIAN", "AMETHYST_SHARD", "OBSIDIAN",
        "AMETHYST_SHARD", "REDSTONE_BLOCK", "AMETHYST_SHARD",
        "OBSIDIAN", "AMETHYST_SHARD", "OBSIDIAN"
      ],
      ingredients: {
        OBSIDIAN: { label: "Obsidian", custom: false },
        AMETHYST_SHARD: { label: "Amethyst Shard", custom: false },
        REDSTONE_BLOCK: { label: "Block of Redstone", custom: false }
      },
      rawMaterials: [
        { item: "Obsidian", count: 4 },
        { item: "Amethyst Shard", count: 4 },
        { item: "Block of Redstone", count: 1 }
      ]
    },
    {
      id: "slop_pistol",
      name: "Slop Glock 9000",
      category: "guns",
      yield: 1,
      texture: "assets/textures/item/slop_pistol.png",
      pdcCustom: true,
      description: "Fast-handling hitscan sidearm. 9.0 base dmg, 1.25x headshot, 45b range. Fires Spicy Pellets directly from inventory, hotbar, or off-hand on right-click.",
      grid: [
        "IRON_INGOT", "IRON_INGOT", "FLINT_AND_STEEL",
        null, "COPPER_INGOT", null,
        null, "GUNPOWDER", null
      ],
      ingredients: {
        IRON_INGOT: { label: "Iron Ingot", custom: false },
        FLINT_AND_STEEL: { label: "Flint and Steel", custom: false },
        COPPER_INGOT: { label: "Copper Ingot", custom: false },
        GUNPOWDER: { label: "Gunpowder", custom: false }
      },
      rawMaterials: [
        { item: "Iron Ingot", count: 2 },
        { item: "Flint and Steel", count: 1 },
        { item: "Copper Ingot", count: 1 },
        { item: "Gunpowder", count: 1 }
      ]
    },
    {
      id: "marksman_rifle",
      name: "No-Scope 3600",
      category: "guns",
      yield: 1,
      texture: "assets/textures/item/marksman_rifle.png",
      pdcCustom: true,
      description: "Zero-spread long-range hitscan rifle. 16.0 base dmg, 1.5x headshot, 100b range. Fires Spicy Pellets directly from inventory, hotbar, or off-hand on right-click.",
      grid: [
        null, "SPYGLASS", null,
        "IRON_INGOT", "DIAMOND_BLOCK", "IRON_INGOT",
        null, "REDSTONE", null
      ],
      ingredients: {
        SPYGLASS: { label: "Spyglass", custom: false },
        IRON_INGOT: { label: "Iron Ingot", custom: false },
        DIAMOND_BLOCK: { label: "Block of Diamond", custom: false },
        REDSTONE: { label: "Redstone Dust", custom: false }
      },
      rawMaterials: [
        { item: "Spyglass", count: 1 },
        { item: "Iron Ingot", count: 2 },
        { item: "Block of Diamond", count: 1 },
        { item: "Redstone Dust", count: 1 }
      ]
    },
    {
      id: "boomstick_shotgun",
      name: "Grandpa's Blunderbuss",
      category: "guns",
      yield: 1,
      texture: "assets/textures/item/boomstick_shotgun.png",
      pdcCustom: true,
      description: "Double-barrel 6-pellet close-quarters shotgun (21.6 max dmg up close, falloff past 7b). Fires Buckshot Slop directly from inventory, hotbar, or off-hand on right-click.",
      grid: [
        "GOLD_BLOCK", null, "GOLD_BLOCK",
        "IRON_INGOT", "TNT", "IRON_INGOT",
        null, "COPPER_INGOT", null
      ],
      ingredients: {
        GOLD_BLOCK: { label: "Block of Gold", custom: false },
        IRON_INGOT: { label: "Iron Ingot", custom: false },
        TNT: { label: "TNT", custom: false },
        COPPER_INGOT: { label: "Copper Ingot", custom: false }
      },
      rawMaterials: [
        { item: "Block of Gold", count: 2 },
        { item: "Iron Ingot", count: 2 },
        { item: "TNT", count: 1 },
        { item: "Copper Ingot", count: 1 }
      ]
    },
    {
      id: "grenade_launcher",
      name: "The Tater Cannon",
      category: "guns",
      yield: 1,
      texture: "assets/textures/item/grenade_launcher.png",
      pdcCustom: true,
      description: "Explosive siege launcher. 18.0 blast dmg, 3.2b radius, and 4 HP siege damage to reinforced walls. Fires Forbidden Potatoes directly from inventory, hotbar, or off-hand on right-click.",
      grid: [
        "DIAMOND_BLOCK", "GOLD_BLOCK", "DIAMOND_BLOCK",
        "IRON_INGOT", "compressed_tnt", "IRON_INGOT",
        null, "IRON_INGOT", null
      ],
      ingredients: {
        DIAMOND_BLOCK: { label: "Block of Diamond", custom: false },
        GOLD_BLOCK: { label: "Block of Gold", custom: false },
        IRON_INGOT: { label: "Iron Ingot", custom: false },
        compressed_tnt: { label: "Compressed TNT", custom: true, texture: "assets/textures/item/compressed_tnt.png" }
      },
      rawMaterials: [
        { item: "TNT", count: 9 },
        { item: "Block of Diamond", count: 2 },
        { item: "Block of Gold", count: 1 },
        { item: "Iron Ingot", count: 3 }
      ]
    },
    {
      id: "slop_bullets",
      name: "Spicy Pellets",
      category: "ammo",
      yield: 4,
      texture: "assets/textures/item/slop_bullets.png",
      pdcCustom: true,
      description: "Standard ammunition for the Slop Glock 9000 and No-Scope 3600 (4 rounds per craft). Feeds directly from inventory, hotbar, or off-hand on right-click.",
      grid: [
        null, "IRON_BLOCK", null,
        "TNT", "COPPER_BLOCK", "TNT",
        null, "IRON_BLOCK", null
      ],
      ingredients: {
        IRON_BLOCK: { label: "Block of Iron", custom: false },
        TNT: { label: "TNT", custom: false },
        COPPER_BLOCK: { label: "Block of Copper", custom: false }
      },
      rawMaterials: [
        { item: "Iron Ingot", count: 18 },
        { item: "Copper Ingot", count: 9 },
        { item: "TNT", count: 2 }
      ]
    },
    {
      id: "shotgun_shells",
      name: "Buckshot Slop",
      category: "ammo",
      yield: 2,
      texture: "assets/textures/item/shotgun_shells.png",
      pdcCustom: true,
      description: "Spread shells for Grandpa's Blunderbuss (2 shells per craft). Feeds directly from inventory, hotbar, or off-hand on right-click.",
      grid: [
        "PAPER", null, "PAPER",
        "COPPER_BLOCK", "TNT", "COPPER_BLOCK",
        null, "IRON_BLOCK", null
      ],
      ingredients: {
        PAPER: { label: "Paper", custom: false },
        COPPER_BLOCK: { label: "Block of Copper", custom: false },
        TNT: { label: "TNT", custom: false },
        IRON_BLOCK: { label: "Block of Iron", custom: false }
      },
      rawMaterials: [
        { item: "Paper", count: 2 },
        { item: "Copper Ingot", count: 18 },
        { item: "Iron Ingot", count: 9 },
        { item: "TNT", count: 1 }
      ]
    },
    {
      id: "launcher_shells",
      name: "Forbidden Potatoes",
      category: "ammo",
      yield: 1,
      texture: "assets/textures/item/launcher_shells.png",
      pdcCustom: true,
      description: "Explosive ordnance for The Tater Cannon and The Slop Obliterator (1 shell per craft). Feeds directly from inventory, hotbar, or off-hand on right-click.",
      grid: [
        null, "TNT", null,
        "IRON_BLOCK", "TNT", "IRON_BLOCK",
        null, "REDSTONE_BLOCK", null
      ],
      ingredients: {
        TNT: { label: "TNT", custom: false },
        IRON_BLOCK: { label: "Block of Iron", custom: false },
        REDSTONE_BLOCK: { label: "Block of Redstone", custom: false }
      },
      rawMaterials: [
        { item: "Iron Ingot", count: 18 },
        { item: "TNT", count: 2 },
        { item: "Redstone Dust", count: 9 }
      ]
    },
    {
      id: "refined_coal",
      name: "Refined Coal",
      category: "vehicles",
      yield: 2,
      texture: "assets/textures/item/refined_coal.png",
      pdcCustom: true,
      description: "Compressed from 4 Coal Blocks (36 Coal -> 2 Refined Coal). Distilled into Slop Gas Cans for vehicles.",
      grid: [
        null, "COAL_BLOCK", null,
        "COAL_BLOCK", null, "COAL_BLOCK",
        null, "COAL_BLOCK", null
      ],
      ingredients: {
        COAL_BLOCK: { label: "Block of Coal", custom: false }
      },
      rawMaterials: [
        { item: "Coal", count: 36 },
        { item: "Coal Block (alt)", count: 4 }
      ]
    },
    {
      id: "gas_can",
      name: "Slop Gas Can",
      category: "vehicles",
      yield: 2,
      texture: "assets/textures/item/gas_can.png",
      pdcCustom: true,
      description: "Right-click any vehicle to restore +100.0 fuel. Distilled from 4 Refined Coal (72 raw Coal -> 2 Gas Cans).",
      grid: [
        "IRON_INGOT", "refined_coal", "IRON_INGOT",
        "refined_coal", "BUCKET", "refined_coal",
        "IRON_INGOT", "refined_coal", "IRON_INGOT"
      ],
      ingredients: {
        IRON_INGOT: { label: "Iron Ingot", custom: false },
        refined_coal: { label: "Refined Coal", custom: true, texture: "assets/textures/item/refined_coal.png" },
        BUCKET: { label: "Bucket", custom: false }
      },
      rawMaterials: [
        { item: "Coal", count: 72 },
        { item: "Iron Ingot", count: 4 },
        { item: "Bucket", count: 1 }
      ]
    },
    {
      id: "civic_key",
      name: "Grey Honda Civic",
      category: "vehicles",
      yield: 1,
      texture: "assets/textures/item/civic_key.png",
      pdcCustom: true,
      description: "Deployable all-terrain faction sedan (80 HP, 100 fuel, 1.6-block hill-climb assist). Right-click ground to deploy; Shift+Right-click to pick up.",
      grid: [
        "IRON_BLOCK", "GLASS", "IRON_BLOCK",
        "REDSTONE_BLOCK", "FURNACE", "REDSTONE_BLOCK",
        "IRON_BLOCK", "GOLD_BLOCK", "IRON_BLOCK"
      ],
      ingredients: {
        IRON_BLOCK: { label: "Block of Iron", custom: false },
        GLASS: { label: "Glass", custom: false },
        REDSTONE_BLOCK: { label: "Block of Redstone", custom: false },
        FURNACE: { label: "Furnace", custom: false },
        GOLD_BLOCK: { label: "Block of Gold", custom: false }
      },
      rawMaterials: [
        { item: "Block of Iron", count: 4 },
        { item: "Block of Redstone", count: 2 },
        { item: "Glass", count: 1 },
        { item: "Furnace", count: 1 },
        { item: "Block of Gold", count: 1 }
      ]
    },
    {
      id: "plane_key",
      name: "Slop Bush Plane",
      category: "vehicles",
      yield: 1,
      texture: "assets/textures/item/plane_key.png",
      pdcCustom: true,
      description: "3D-steerable bush plane (100 HP, 120 fuel, 19.0 b/s cruise, safe unpowered glide). Look up/down to climb & descend.",
      grid: [
        "IRON_BLOCK", "GLASS", "IRON_BLOCK",
        "DIAMOND_BLOCK", "GOLD_BLOCK", "DIAMOND_BLOCK",
        "IRON_BLOCK", "REDSTONE_BLOCK", "IRON_BLOCK"
      ],
      ingredients: {
        IRON_BLOCK: { label: "Block of Iron", custom: false },
        GLASS: { label: "Glass", custom: false },
        DIAMOND_BLOCK: { label: "Block of Diamond", custom: false },
        GOLD_BLOCK: { label: "Block of Gold", custom: false },
        REDSTONE_BLOCK: { label: "Block of Redstone", custom: false }
      },
      rawMaterials: [
        { item: "Block of Iron", count: 4 },
        { item: "Block of Diamond", count: 2 },
        { item: "Glass", count: 1 },
        { item: "Block of Gold", count: 1 },
        { item: "Block of Redstone", count: 1 }
      ]
    },
    {
      id: "prime_dino_bait",
      name: "Michelin-Star Slop",
      category: "dinos",
      yield: 1,
      texture: "assets/textures/item/prime_dino_bait.png",
      pdcCustom: true,
      description: "Taming bait for Turbo Chicken / Velociraptor (3 feeds), Angry Roomba / Ankylosaurus (4 feeds), and Sky Rat / Pterodactyl (3 feeds).",
      grid: [
        "GOLD_BLOCK", "COOKED_BEEF", "GOLD_BLOCK",
        "COOKED_BEEF", "GOLDEN_APPLE", "COOKED_BEEF",
        "GOLD_BLOCK", "COOKED_BEEF", "GOLD_BLOCK"
      ],
      ingredients: {
        GOLD_BLOCK: { label: "Block of Gold", custom: false },
        COOKED_BEEF: { label: "Steak", custom: false },
        GOLDEN_APPLE: { label: "Golden Apple", custom: false }
      },
      rawMaterials: [
        { item: "Block of Gold", count: 4 },
        { item: "Steak", count: 4 },
        { item: "Golden Apple", count: 1 }
      ]
    },
    {
      id: "apex_trex_feast",
      name: "The $10,000 Happy Meal",
      category: "dinos",
      yield: 1,
      texture: "assets/textures/item/apex_trex_feast.png",
      pdcCustom: true,
      description: "Apex taming feast required for Chonkzilla / T-Rex (3 feasts).",
      grid: [
        "DIAMOND_BLOCK", "GOLDEN_APPLE", "DIAMOND_BLOCK",
        "GOLDEN_CARROT", "GOLD_BLOCK", "GOLDEN_CARROT",
        "DIAMOND_BLOCK", "GOLDEN_APPLE", "DIAMOND_BLOCK"
      ],
      ingredients: {
        DIAMOND_BLOCK: { label: "Block of Diamond", custom: false },
        GOLDEN_APPLE: { label: "Golden Apple", custom: false },
        GOLDEN_CARROT: { label: "Golden Carrot", custom: false },
        GOLD_BLOCK: { label: "Block of Gold", custom: false }
      },
      rawMaterials: [
        { item: "Block of Diamond", count: 4 },
        { item: "Golden Apple", count: 2 },
        { item: "Golden Carrot", count: 2 },
        { item: "Block of Gold", count: 1 }
      ]
    }
  ],

  guns: [
    {
      id: "slop_pistol",
      name: "Slop Glock 9000",
      tier: "Sidearm",
      craftable: true,
      recipeId: "slop_pistol",
      ammoId: "slop_bullets",
      ammoName: "Spicy Pellets",
      texture: "assets/textures/item/slop_pistol.png",
      damage: 9.0,
      pellets: 1,
      headshotMultiplier: 1.25,
      magSize: 10,
      fireDelaySeconds: 0.35,
      reloadSeconds: 1.6,
      range: 45,
      spread: 0.02,
      projectileType: "HITSCAN",
      explosionRadius: 0,
      wallDamageHp: 0,
      falloffStart: 0,
      falloffMinMultiplier: 1.0,
      traits: ["Hitscan", "Fast 0.35s fire cycle", "1.25x headshot multiplier", "Fires directly from inventory, hotbar, or off-hand on right-click"]
    },
    {
      id: "marksman_rifle",
      name: "No-Scope 3600",
      tier: "Marksman",
      craftable: true,
      recipeId: "marksman_rifle",
      ammoId: "slop_bullets",
      ammoName: "Spicy Pellets",
      texture: "assets/textures/item/marksman_rifle.png",
      damage: 16.0,
      pellets: 1,
      headshotMultiplier: 1.5,
      magSize: 5,
      fireDelaySeconds: 1.25,
      reloadSeconds: 2.6,
      range: 100,
      spread: 0.0,
      projectileType: "HITSCAN",
      explosionRadius: 0,
      wallDamageHp: 0,
      falloffStart: 0,
      falloffMinMultiplier: 1.0,
      traits: ["Zero spread", "100-block hitscan range", "1.5x headshot (24.0 raw)", "Fires directly from inventory, hotbar, or off-hand on right-click"]
    },
    {
      id: "boomstick_shotgun",
      name: "Grandpa's Blunderbuss",
      tier: "Shotgun",
      craftable: true,
      recipeId: "boomstick_shotgun",
      ammoId: "shotgun_shells",
      ammoName: "Buckshot Slop",
      texture: "assets/textures/item/boomstick_shotgun.png",
      damage: 3.6,
      pellets: 6,
      headshotMultiplier: 1.0,
      magSize: 2,
      fireDelaySeconds: 1.15,
      reloadSeconds: 2.2,
      range: 20,
      spread: 0.14,
      projectileType: "HITSCAN",
      explosionRadius: 0,
      wallDamageHp: 0,
      falloffStart: 7,
      falloffMinMultiplier: 0.4,
      traits: ["6 pellets x 3.6 dmg (21.6 point-blank)", "Falloff past 7b (min 40%)", "Fires directly from inventory, hotbar, or off-hand on right-click"]
    },
    {
      id: "grenade_launcher",
      name: "The Tater Cannon",
      tier: "Heavy Ordnance",
      craftable: true,
      recipeId: "grenade_launcher",
      ammoId: "launcher_shells",
      ammoName: "Forbidden Potatoes",
      texture: "assets/textures/item/grenade_launcher.png",
      damage: 18.0,
      pellets: 1,
      headshotMultiplier: 1.0,
      magSize: 2,
      fireDelaySeconds: 1.0,
      reloadSeconds: 3.8,
      range: 45,
      spread: 0.01,
      projectileType: "PROJECTILE",
      explosionRadius: 3.2,
      wallDamageHp: 4,
      falloffStart: 0,
      falloffMinMultiplier: 1.0,
      traits: ["3.2-block blast radius", "Deals 4 HP damage to reinforced walls", "Fires directly from inventory, hotbar, or off-hand on right-click"]
    },
    {
      id: "slop_obliterator",
      name: "The Slop Obliterator",
      tier: "Mythic Drop",
      craftable: false,
      recipeId: null,
      ammoId: "launcher_shells",
      ammoName: "Forbidden Potatoes",
      texture: "assets/textures/item/slop_obliterator.png",
      damage: 36.0,
      pellets: 1,
      headshotMultiplier: 1.5,
      magSize: 6,
      fireDelaySeconds: 0.55,
      reloadSeconds: 3.5,
      range: 120,
      spread: 0.0,
      projectileType: "HITSCAN",
      explosionRadius: 3.5,
      wallDamageHp: 0,
      falloffStart: 0,
      falloffMinMultiplier: 1.0,
      traits: ["Non-craftable Mythic drop (0.5%-0.8% Tank Mobs, 1.5% Slop Drops)", "120b zero-spread explosive hitscan (3.5b blast, 0 wall dmg)", "Fires directly from inventory, hotbar, or off-hand on right-click"]
    }
  ],

  vehicles: {
    fuelChain: {
      coalPerBlock: 9,
      blocksPerRefinedCoal: 9,
      coalPerRefinedCoal: 81,
      refinedCoalPerGasCan: 4,
      coalBlocksPerGasCan: 36,
      coalPerGasCan: 36,
      ironIngotsPerGasCan: 4,
      bucketsPerGasCan: 1,
      fuelPerGasCan: 60.0
    },
    rules: {
      allowInSafezone: false,
      allowInEnemyClaims: false,
      stealableSummary: "Parked vehicles in Wilderness or online-raidable claims can be boarded, damaged, or picked up (Shift+Right-click when empty) by any player. Parked vehicles are locked inside SafeZone (owner only) and inside offline faction claims (members and allies only).",
      controls: [
        "Deploy: Right-click ground with vehicle key",
        "Board: Right-click any part of the vehicle (hull, wings, nose, cockpit, or hood)",
        "Airplane Throttle: Hold W to accelerate, hold S to airbrake, release for cruise hold",
        "Airplane Pitch: Hold Space or look up to take off and climb; look down to descend",
        "Refuel: Right-click with a Slop Gas Can while parked or seated (+100.0 fuel)",
        "Condition & Repair: Operation degrades condition (smoke below 35%, breakdown at 0%; airplanes glide safely). Right-click with a Block of Iron (parked or mid-flight) for a 4s repair channel (+50 condition). Condition persists on pickup.",
        "Pickup: Shift+Right-click an empty vehicle with an empty hand (preserves fuel and condition)"
      ]
    },
    items: [
      {
        id: "civic",
        name: "Grey Honda Civic",
        role: "All-Terrain Ground Sedan",
        hp: 80,
        maxFuel: 100.0,
        fuelBurnPerSecond: 0.15,
        maxSpeedTicks: 0.52,
        speedBlocksPerSec: 10.4,
        stepHeight: 1.6,
        canClimbWater: true,
        modelPath: "assets/models/vehicle_civic.json",
        texturePath: "assets/textures/item/vehicle_civic.png",
        keyTexturePath: "assets/textures/item/civic_key.png",
        recipeId: "civic_key",
        traits: [
          "1.6-block smooth hill-climb assist",
          "Water-crossing capable",
          "Left-click while driving to honk",
          "~3m 42s continuous drive per full tank"
        ]
      },
      {
        id: "airplane",
        name: "Slop Bush Plane",
        role: "Long-Range 3D Aircraft",
        hp: 100,
        maxFuel: 120.0,
        fuelBurnPerSecond: 0.25,
        cruiseSpeedTicks: 0.95,
        speedBlocksPerSec: 19.0,
        takeoffSpeed: 0.45,
        climbRate: 0.45,
        glideDescentRate: 0.12,
        modelPath: "assets/models/vehicle_airplane.json",
        texturePath: "assets/textures/item/vehicle_airplane.png",
        keyTexturePath: "assets/textures/item/plane_key.png",
        recipeId: "plane_key",
        traits: [
          "3D pitch steering — look up/down to climb & descend",
          "Safe unpowered glide (0.12 descent rate) if fuel hits 0%",
          "19.0 blocks/sec cruise speed",
          "~2m 21s continuous flight per full tank"
        ]
      }
    ]
  },

  dinos: [
    {
      id: "velociraptor",
      name: "Turbo Chicken",
      species: "Velociraptor",
      scale: 0.85,
      hp: 120,
      speed: 0.36,
      jumpStrength: 1.05,
      knockbackResistance: 0.2,
      tameItemId: "prime_dino_bait",
      tameItemName: "Michelin-Star Slop",
      tameFeeds: 3,
      abilityName: "Dash Leap",
      abilityCooldown: 4,
      abilitySummary: "Forward-upward pounce burst (1.35 power, 0.55 vertical) every 4s.",
      minDistanceFromSpawn: 520,
      spawnChance: "12.0%",
      worlds: ["Overworld"],
      modelPath: "assets/models/dino_velociraptor.json",
      texturePath: "assets/textures/item/dino_velociraptor.png"
    },
    {
      id: "ankylosaurus",
      name: "Angry Roomba",
      species: "Ankylosaurus",
      scale: 1.35,
      hp: 350,
      speed: 0.2,
      jumpStrength: 0.45,
      knockbackResistance: 0.95,
      tameItemId: "prime_dino_bait",
      tameItemName: "Michelin-Star Slop",
      tameFeeds: 4,
      abilityName: "Tail Slam",
      abilityCooldown: 8,
      abilitySummary: "5-block AoE tail slam dealing 4.0 damage and 1.60 knockback every 8s.",
      minDistanceFromSpawn: 540,
      spawnChance: "8.0%",
      worlds: ["Overworld"],
      modelPath: "assets/models/dino_ankylosaurus.json",
      texturePath: "assets/textures/item/dino_ankylosaurus.png"
    },
    {
      id: "trex",
      name: "Chonkzilla",
      species: "T-Rex",
      scale: 2.2,
      hp: 500,
      speed: 0.28,
      jumpStrength: 0.7,
      knockbackResistance: 0.85,
      tameItemId: "apex_trex_feast",
      tameItemName: "The $10,000 Happy Meal",
      tameFeeds: 3,
      abilityName: "Stomp Roar",
      abilityCooldown: 10,
      abilitySummary: "7-block AoE seismic stomp dealing 8.0 damage and 1.80 knockback every 10s.",
      minDistanceFromSpawn: 650,
      spawnChance: "4.0%",
      worlds: ["Overworld"],
      modelPath: "assets/models/dino_trex.json",
      texturePath: "assets/textures/item/dino_trex.png"
    },
    {
      id: "pterodactyl",
      name: "Sky Rat",
      species: "Pterodactyl",
      scale: 1.4,
      hp: 220,
      speed: 0.3,
      jumpStrength: 1.15,
      knockbackResistance: 0.3,
      tameItemId: "prime_dino_bait",
      tameItemName: "Michelin-Star Slop",
      tameFeeds: 3,
      abilityName: "Glide Flap",
      abilityCooldown: 3,
      abilitySummary: "Mid-air wing boost (0.65 forward, 0.75 lift) every 3s with zero fall damage.",
      minDistanceFromSpawn: 540,
      spawnChance: "8.0%",
      worlds: ["Overworld"],
      modelPath: "assets/models/dino_pterodactyl.json",
      texturePath: "assets/textures/item/dino_pterodactyl.png"
    }
  ],

  mobs: {
    antiTrap: {
      enabled: true,
      intervalSeconds: 2.0,
      maxBlocksPerSmash: 12,
      lungeVerticalThreshold: 2.5,
      summary: "Overworld bosses spawn strictly on the open surface (never underground in caves, max 1 boss per 160 blocks, no X-ray glow). Every boss features a scaled 3D hitbox, 6 Armor / 2 Toughness (~24% DR), and a live Boss HP ActionBar readout on hit. Bosses are 100% untrappable: they shatter Boats and Minecarts on contact, track attackers across half-slab gaps, detonate 3×4×3 Creeper-style breach blasts (up to 12 blocks every 2s in Wilderness and engaged online claims; never SafeZone, containers, or offline claims), and execute a Phase-Slam teleport strike (4.0 shockwave damage) onto players attacking from pits, cages, water currents, or pillars."
    },
    uniqueDrops: [
      {
        id: "obsidian_shredder",
        name: "Obsidian-Shredder Pickaxe",
        texture: "assets/textures/item/obsidian_shredder.png",
        description: "Non-craftable Netherite Pickaxe (Efficiency V, Unbreaking III) that grants Haste III for 3 seconds whenever mining Obsidian or Crying Obsidian."
      },
      {
        id: "slop_obliterator",
        name: "The Slop Obliterator",
        texture: "assets/textures/item/slop_obliterator.png",
        description: "Non-craftable Mythic hitscan explosive rifle (0.5%-0.8% drop from Tank Mobs, 1.5% from Wilderness Slop Drops)."
      }
    ],
    list: [
      {
        id: "slop_titan",
        name: "Slop Titan",
        baseEntity: "Zombie",
        modelPath: "assets/models/mob_slop_titan.json",
        texturePath: "assets/textures/item/mob_slop_titan.png",
        hp: 140,
        attackDamage: 24,
        speed: 0.28,
        knockbackResistance: 1.0,
        hitboxScale: 1.75,
        armor: "6 Armor / 2 Toughness (~24% DR · 1.75× 3D hitbox)",
        weapon: "Heavy Battleaxe (24 Base Melee)",
        buffs: ["Fire Resistance I"],
        spawnWorld: "Overworld (Surface Only)",
        minDistanceFromSpawn: 520,
        spawnChance: "2.50%",
        coinReward: 250,
        drops: [
          "1-3x Netherite Scrap (100%)",
          "1-2x Block of Diamond (65%)",
          "1x Enchanted Golden Apple (25%)"
        ],
        rareDrops: [
          "1-2x Echo Shard (50%)",
          "1-2x Compressed TNT (30%)",
          "Obsidian-Shredder Pickaxe (10%)",
          "The Slop Obliterator (0.5%)"
        ]
      },
      {
        id: "iron_behemoth",
        name: "Iron Behemoth",
        baseEntity: "Husk",
        modelPath: "assets/models/mob_iron_behemoth.json",
        texturePath: "assets/textures/item/mob_iron_behemoth.png",
        hp: 160,
        attackDamage: 22,
        speed: 0.24,
        knockbackResistance: 1.0,
        hitboxScale: 1.85,
        armor: "6 Armor / 2 Toughness (~24% DR · 1.85× 3D hitbox)",
        weapon: "Siege Broadsword (22 Base Melee + Strength I)",
        buffs: ["Strength I"],
        spawnWorld: "Overworld (Surface Only)",
        minDistanceFromSpawn: 560,
        spawnChance: "1.80%",
        coinReward: 300,
        drops: [
          "3-6x Block of Iron (100%)",
          "1-2x Echo Shard (50%)",
          "1x Netherite Ingot (45%)"
        ],
        rareDrops: [
          "1-2x Echo Shard (45%)",
          "1x Compressed TNT (25%)",
          "Obsidian-Shredder Pickaxe (8%)",
          "The Slop Obliterator (0.5%)"
        ]
      },
      {
        id: "nether_colossus",
        name: "Nether Colossus",
        baseEntity: "Wither Skeleton",
        modelPath: "assets/models/mob_nether_colossus.json",
        texturePath: "assets/textures/item/mob_nether_colossus.png",
        hp: 150,
        attackDamage: 25,
        speed: 0.3,
        knockbackResistance: 1.0,
        hitboxScale: 1.55,
        armor: "6 Armor / 2 Toughness (~24% DR · 1.55× 3D hitbox)",
        weapon: "Molten Greatsword (25 Base Melee)",
        buffs: ["Fire Resistance I"],
        spawnWorld: "The Nether",
        minDistanceFromSpawn: 200,
        spawnChance: "0.30%",
        coinReward: 350,
        drops: [
          "2-4x Netherite Scrap (100%)",
          "4-8x Blaze Rod (100%)",
          "1x Nether Star (20%)"
        ],
        rareDrops: [
          "1-2x Echo Shard (55%)",
          "1-2x Compressed TNT (35%)",
          "Obsidian-Shredder Pickaxe (12%)",
          "The Slop Obliterator (0.8%)"
        ]
      }
    ]
  },

  raiding: {
    offlineImmunity: {
      logoutGraceMinutes: 20,
      silentRaids: true,
      waterBlocksExplosions: true,
      allowEnemyContainerAccess: false,
      summary: "Claims can only be raided while at least 1 defender is online, or within 20 minutes after the last member disconnects. Outside that window, offline claims are 100% immune to raid damage and infiltration."
    },
    homeTurf: {
      standardDamageMultiplier: 0.85,
      standardReductionPct: 15,
      coreDamageMultiplier: 0.75,
      coreReductionPct: 25,
      standardBuffs: "Resistance I + Regeneration I",
      coreBuffs: "Resistance I + Regeneration I + Strength I",
      maxCoreChunks: 4
    },
    hotLoot: {
      durationSeconds: 300,
      escapeDistanceBlocks: 400,
      compassFuzzBlocks: 150,
      blockEnderChest: true,
      summary: "Items stolen via Lockpick are tagged as Hot Loot for 5 minutes. Cannot be stored in Ender Chests; defenders can track a ~150b fuzzy pulse until the timer expires or the thief escapes 400+ blocks from the raided claim."
    },
    methods: [
      {
        id: "siege_banner",
        name: "Loud Siege (Siege Banner)",
        style: "Loud Assault",
        recipeId: "siege_banner",
        texture: "assets/textures/item/siege_banner.png",
        defenderRequirement: "Online or within 20m logout grace",
        noiseAlert: "High — broadcasts warmup alert to defenders",
        warmupSeconds: 120,
        activeDurationSeconds: 1800,
        damageMultiplier: 4.0,
        pausesRegen: true,
        bannerMaxHits: 25,
        postSiegeShieldHours: 24,
        riskPenalty: "Defenders have 2m to rally and can break the banner (25 hits) to end the siege and earn a 24h Siege Shield.",
        bestFor: "Breaking heavily fortified Obsidian/Core walls with TNT cannons or Breach TNT."
      },
      {
        id: "lockpick",
        name: "Sneaky Heist (Lockpick)",
        style: "Silent Infiltration",
        recipeId: "lockpick",
        texture: "assets/textures/item/lockpick.png",
        defenderRequirement: "Defender must be CURRENTLY online",
        noiseAlert: "Silent if clean — loud 5m alert if interrupted",
        doorChannelSeconds: 20,
        containerChannelSeconds: 35,
        wallChannelSeconds: 60,
        unlockDurationSeconds: 15,
        exposedDamageMultiplier: 2.25,
        postUseVulnSeconds: 180,
        postUseExposedMultiplier: 1.5,
        caughtPenaltySeconds: 300,
        caughtBacklashDamage: 4.0,
        caughtExposedMultiplier: 2.0,
        unbreakable: true,
        riskPenalty: "Defenseless while channeling (2.25x damage taken). Moving >1.5b or taking damage triggers Caught Red-Handed: 4 dmg backlash, Glowing, TP lock, 2.0x damage taken for 5m. Loot is tagged Hot Loot.",
        bestFor: "Slipping past doors/chests without blowing up the base."
      },
      {
        id: "thermite_paste",
        name: "Silent Thermite Paste",
        style: "Silent Wall Melt",
        recipeId: "thermite_paste",
        texture: "assets/textures/item/thermite_paste.png",
        defenderRequirement: "Online or within 20m logout grace",
        noiseAlert: "Silent — no explosion or global alert",
        meltSeconds: 45,
        extinguishableWithWater: true,
        riskPenalty: "Single-use per block; 45s visible melt that defenders can extinguish with a Water Bucket. Cannot melt containers or Bedrock/Reinforced Deepslate.",
        bestFor: "Creating a quiet 1-block entry hole through an outer wall."
      },
      {
        id: "breach_tnt",
        name: "Breach TNT",
        style: "Heavy Demolition",
        recipeId: "breach_tnt",
        texture: "assets/textures/item/breach_tnt.png",
        defenderRequirement: "Online or within 20m logout grace",
        noiseAlert: "Loud explosion (no faction chat alert)",
        fuseSeconds: 8,
        wallDamageHp: 28,
        blastRadius: 3.5,
        regenSuppressionRadius: 5,
        regenSuppressionSeconds: 300,
        waterBlocks: true,
        defusableWithShears: true,
        riskPenalty: "Costs 324 TNT, 4 Gold Blocks, and 1 Diamond Block per charge. 8s fuse can be defused with Shears (drops intact). Blocked by water.",
        bestFor: "Chunking through high-HP Obsidian walls and locking down wall regeneration for 5 minutes."
      }
    ]
  },

  economy: {
    currencyName: "SlopCoins",
    currencySymbol: "$",
    startingBalance: 100,
    dailyHotItem: {
      enabled: true,
      multiplier: 2.0,
      maxDailyBonusRevenue: 2500,
      summary: "One deterministic /shop sell item per UTC day pays 2.0× base price with zero diminishing returns (up to $2,500/day per player before falling back to normal diminishing returns)."
    },
    marketSummary: "The expanded 12-category /shop stocks 250+ items across Building Blocks, Wood & Nature, Nether & End, Wool/Concrete/Glass, Ores & Gems, Farming & Food, Mob Drops & Brewing, Redstone & Contraptions, Combat & Gear, Enchanting & Utility, Rare Raid Materials, and Endgame Prestige Sinks (Mace, Beacon, Shulker Box, Totems, Tridents, Netherite Upgrades, Armor Trims). All listings enforce strict anti-arbitrage exploit protection (buy prices strictly exceed sell prices across raw, smelted, and crafted conversions). Elytras (banned server-wide so Bush Planes rule the skies), TNT, Breach TNT, Scout Compass, Spawners, and Reinforced Deepslate remain strictly excluded.",
    slopflation: {
      enabled: true,
      walletBuffer: 500,
      decayRatePct: 8,
      intervalMinutes: 30,
      summary: "Slopflation decays liquid personal wallet balances above the $500 safe buffer by 8% every 30 minutes. Spend SlopCoins or store them inside a Physical Faction Vault (/f vault) to shield your wealth from inflation."
    },
    factionVault: {
      command: "/f vault",
      relocationFeePct: 20,
      raidLootPct: 75,
      shieldsFromSlopflation: true,
      summary: "Each faction can place 1 Physical Faction Vault (Lodestone) inside their claimed territory via /f vault place. SlopCoins stored in the vault are 100% immune to Slopflation, and earnings above the $500 wallet buffer auto-route into a placed vault. Relocating an active vault (/f vault move) incurs a 20% fee (80% banked until re-placed), and enemies who breach the physical vault while defenders are online (or within logout grace) loot 75% of its stored balance."
    },
    diminishingReturns: {
      appliesTo: "Applies only to server /shop selling. Player [Shop] Chest Shops, Daily Contracts, Grand Challenges & World-Firsts, Biome Discovery, Jackpots, Tank Mobs, Bounties, and Slop Drops always pay 100%.",
      formula: "Effective Multiplier = Daily × Monthly × Yearly (UTC calendar windows)",
      daily: [
        { threshold: 0, multiplier: 1.0, label: "$0 – $500" },
        { threshold: 500, multiplier: 0.6, label: "$500 – $1,000" },
        { threshold: 1000, multiplier: 0.25, label: "$1,000 – $1,500" },
        { threshold: 1500, multiplier: 0.1, label: "$1,500+" }
      ],
      monthly: [
        { threshold: 0, multiplier: 1.0, label: "$0 – $10,000" },
        { threshold: 10000, multiplier: 0.5, label: "$10,000 – $20,000" },
        { threshold: 20000, multiplier: 0.2, label: "$20,000+" }
      ],
      yearly: [
        { threshold: 0, multiplier: 1.0, label: "$0 – $100,000" },
        { threshold: 100000, multiplier: 0.5, label: "$100,000 – $200,000" },
        { threshold: 200000, multiplier: 0.25, label: "$200,000+" }
      ]
    },
    activeEarning: {
      contracts: {
        dailyCount: 3,
        rollover: "UTC Midnight",
        templates: [
          { task: "Mine 12 natural ores", reward: 150 },
          { task: "Slay 15 hostile mobs", reward: 175 },
          { task: "Slay 8 Nether mobs", reward: 225 },
          { task: "Catch 6 fish or treasure", reward: 125 },
          { task: "Slay 1 Tank Mob or Wild Dino", reward: 300 },
          { task: "Visit 4 different biomes", reward: 140 }
        ]
      },
      biomeDiscovery: {
        reward: 25,
        summary: "One-time $25 SlopCoins bonus for every newly discovered biome (zero diminishing returns)."
      },
      jackpots: {
        mining: { chancePct: 8, minReward: 15, maxReward: 65, note: "Natural ores only (no Silk Touch, no player-placed ores)." },
        fishing: { chancePct: 12, minReward: 15, maxReward: 35, note: "Open-water fishing only (anti-AFK farm check + 45s cooldown)." }
      },
      supplyDrops: {
        intervalMinutes: 30,
        minOnlinePlayers: 1,
        unlockDelaySeconds: 180,
        minDistanceFromSpawn: 600,
        payoutMin: 400,
        payoutMax: 600,
        summary: "Wilderness Slop Drops spawn every 30 minutes (1+ player online), unlock after 3 minutes so factions can contest them, and guarantee Diamonds, Golden Apples, Iron Blocks, Compressed TNT, $400-$600 SlopCoins, plus 2-3 distinct bonus drops (Netherite Scrap, Echo Shards, Enchanted Gapple, Totem, or a 1.5% Slop Obliterator)."
      },
      bounties: {
        minAmount: 10,
        summary: "Place bounties with /bounty set <player> <amount>. Claiming a kill pays the full bounty and drops the victim's Trophy Head."
      }
    },
    chestShops: {
      signFormat: [
        "[Shop]",
        "<quantity (1-2304)>",
        "B <buy> : S <sell>",
        "<optional item name>"
      ],
      summary: "Mount a [Shop] sign on any chest inside your own faction claim (never inside the uneditable Spawn SafeZone, which provides public Crafting, Anvil, Smithing, Lv.30 Enchanting, pre-fueled Brewing Stands, and Ender Chests). Player-to-player trade pays 100% value with zero diminishing returns."
    }
  },

  claims: {
    power: {
      starting: 10,
      max: 20,
      min: -10,
      deathLoss: 4,
      regenPerMinute: 0.25
    },
    rules: {
      invisibleClaims: true,
      warmupMinutes: 10,
      maxConnectedDistanceChunks: 2,
      enemyBufferChunks: 3,
      maxCoreChunks: 4,
      coreHpMultiplier: 2.0,
      inspectItem: "Stick",
      regenDelaySeconds: 180,
      regenAmountPer15s: 2,
      antiLavacastMaxLavaY: 95,
      antiLavacastMaxCobbleY: 85,
      diplomacySummary: "Manage relations via /f ally <faction>, /f neutral <faction> (alias /f unally), and /f enemy <faction>. Mutual ENEMY status is displayed on /f info, while /f map keeps enemy claims hidden from radar.",
      summary: "Claims are invisible (no wilderness border alerts). New claims mature after 10 minutes, must stay within 2 chunks of your existing territory, and maintain a 3-chunk anti-radar buffer from enemy claims."
    },
    durability: {
      defaultHp: 15,
      defaultCoreHp: 30,
      normalHouseNote: "Every claimed block has at least 15 HP (30 HP in Core/Citadel claims), making wood, stone, brick, and glass survival builds raid-viable without requiring obsidian boxes.",
      blocks: [
        { block: "Wood / Glass / Terracotta (Default)", standardHp: 15, coreHp: 30 },
        { block: "Chests & Barrels", standardHp: 10, coreHp: 20 },
        { block: "Shulker Boxes", standardHp: 12, coreHp: 24 },
        { block: "Cobblestone", standardHp: 16, coreHp: 32 },
        { block: "Deepslate / Cobbled Deepslate", standardHp: 18, coreHp: 36 },
        { block: "Stone Bricks", standardHp: 20, coreHp: 40 },
        { block: "End Stone / Polished Deepslate", standardHp: 22, coreHp: 44 },
        { block: "Deepslate Bricks / Tiles / Blackstone Bricks", standardHp: 25, coreHp: 50 },
        { block: "Block of Iron", standardHp: 35, coreHp: 70 },
        { block: "Obsidian", standardHp: 45, coreHp: 90 },
        { block: "Block of Diamond", standardHp: 50, coreHp: 100 },
        { block: "Respawn Anchor", standardHp: 55, coreHp: 110 },
        { block: "Crying Obsidian", standardHp: 60, coreHp: 120 },
        { block: "Ancient Debris", standardHp: 75, coreHp: 150 },
        { block: "Block of Netherite", standardHp: 90, coreHp: 180 },
        { block: "Reinforced Deepslate", standardHp: 110, coreHp: 220 }
      ]
    },
    teleports: {
      factionHomeWarmup: 15,
      factionHomeCooldown: 300,
      personalHomeMax: 3,
      personalHomeWarmup: 10,
      personalHomeCooldown: 120,
      spawnWarmup: 10,
      spawnCooldown: 120
    }
  },

  commands: [
    {
      category: "Factions",
      items: [
        { cmd: "/f create <name>", desc: "Found a new faction." },
        { cmd: "/f invite <player>", desc: "Invite a player to join your faction." },
        { cmd: "/f join <faction>", desc: "Accept an invitation and join a faction." },
        { cmd: "/f leave", desc: "Leave your current faction." },
        { cmd: "/f kick <player>", desc: "Remove a member from your faction." },
        { cmd: "/f promote <player>", desc: "Promote a member to Officer." },
        { cmd: "/f demote <player>", desc: "Demote an Officer back to Member." },
        { cmd: "/f disband", desc: "Permanently disband your faction and release all claims." },
        { cmd: "/f claim", desc: "Claim the chunk you are standing in (10m warmup, 2-chunk connected limit, 3-chunk enemy buffer)." },
        { cmd: "/f unclaim", desc: "Unclaim the chunk you are standing in." },
        { cmd: "/f unclaimall", desc: "Release every chunk claimed by your faction." },
        { cmd: "/f core", desc: "Toggle Core/Citadel status on your current claim (up to 4 chunks, 2x block HP, 25% DR). Alias: /f citadel." },
        { cmd: "/f vault [place|deposit <amt|all>|withdraw <amt>|move|info]", desc: "Manage your Physical Faction Vault (Lodestone) inside your claim. Shields SlopCoins from Slopflation ($500 wallet buffer, 8%/30m decay); 20% relocation fee (/f vault move); 75% raid looting if breached." },
        { cmd: "/f ally <faction>", desc: "Propose or accept an alliance with another faction." },
        { cmd: "/f neutral <faction>", desc: "Reset alliance or enemy status with a faction to neutral. Alias: /f unally." },
        { cmd: "/f enemy <faction>", desc: "Declare mutual ENEMY status with a faction (shown on /f info; enemy claims stay hidden on /f map)." },
        { cmd: "/f map", desc: "Display nearby owned and allied chunk claims (enemy claims remain hidden from radar)." },
        { cmd: "/f info [faction]", desc: "Inspect faction members, power, claim count, diplomacy status (ALLY / ENEMY), and raid state." },
        { cmd: "/f power [player]", desc: "Check your current power or another player's power." },
        { cmd: "/f list", desc: "List all active factions on the server." }
      ]
    },
    {
      category: "Homes & Spawn",
      items: [
        { cmd: "/f sethome", desc: "Set your faction's shared home inside your claim (auto-promotes chunk to Core)." },
        { cmd: "/f home", desc: "Teleport to your faction home (15s stand-still warmup, 5m cooldown)." },
        { cmd: "/sethome [name]", desc: "Set a personal survival home (up to 3 homes, blocked in enemy claims)." },
        { cmd: "/home [name]", desc: "Teleport to a personal home (10s warmup, 2m cooldown)." },
        { cmd: "/delhome [name]", desc: "Delete one of your personal homes." },
        { cmd: "/homes", desc: "List all of your saved personal homes." },
        { cmd: "/spawn", desc: "Teleport to the Grand Spawn Citadel at (0, 0) inside the 500b SafeZone (10s warmup, 2m cooldown)." },
        { cmd: "Sleep in Overworld Bed", desc: "1-player sleep: 1 sleeping player skips night and thunderstorms to dawn." }
      ]
    },
    {
      category: "Economy",
      items: [
        { cmd: "/shop", desc: "Open the expanded 12-category SlopFactions Market GUI (250+ items with anti-arbitrage exploit protection, endgame sinks, & today's 2x Daily Hot Item; high-value buys & Hot Item sales broadcast server-wide)." },
        { cmd: "/bal [player]", desc: "Check your wallet & Faction Vault SlopCoins balance or another player's balance ($500 wallet buffer; excess decays 8%/30m via Slopflation after grace period unless stored in /f vault). Alias: /balance." },
        { cmd: "/sell", desc: "Instantly sell the clean vanilla item stack held in your main hand using the exact same /shop prices, Daily Hot Item bonus, and Vault auto-routing." },
        { cmd: "/baltop", desc: "View the Top 10 richest players by wallet balance plus total server SlopCoins (wallets + Faction Vaults). Aliases: /balancetop, /rich, /moneytop." },
        { cmd: "/ftop", desc: "View the Top 10 factions ranked by total wealth (Vault + combined member wallets), claims, and power. Also available as /f top." },
        { cmd: "/pay <player> <amount>", desc: "Transfer SlopCoins directly to another player." },
        { cmd: "/contracts", desc: "View your 3 daily SlopCoins contracts and progress (UTC reset, zero diminishing returns). Aliases: /contract, /daily." },
        { cmd: "/challenges", desc: "Open the 54-slot Grand Challenges & World-First Hall of Fame GUI (25 feats across 5 tracks). Aliases: /challenge, /ch, /feats." },
        { cmd: "/challenges top", desc: "View the server-wide Grand Challenges leaderboard (completed feats, World-Firsts, and SlopCoins earned)." },
        { cmd: "/challenges firsts", desc: "List all claimed server-wide World-First Hall of Fame records." },
        { cmd: "/bounty set <player> <amount>", desc: "Place a SlopCoins bounty ($10 min) on another player." },
        { cmd: "/bounty list", desc: "View all active player bounties." },
        { cmd: "/bounty check <player>", desc: "Check the current bounty total on a specific player." }
      ]
    },
    {
      category: "Raiding & Defense",
      items: [
        { cmd: "Right-click with Firearm", desc: "Fire weapon; feeds matching custom ammo directly from inventory, hotbar, or off-hand." },
        { cmd: "Right-click with Stick", desc: "Inspect remaining explosion durability HP on any claimed block." },
        { cmd: "Place Siege Banner", desc: "Plant in Wilderness within 64b of an online enemy claim to start a Loud Siege (2m warmup, 30m active, 4.0x wall dmg)." },
        { cmd: "Right-click with Lockpick", desc: "Silently channel open an online enemy door (20s), chest (35s), or wall (60s)." },
        { cmd: "Right-click with Thermite Paste", desc: "Silently melt 1 online enemy wall block over 45s (water extinguishes)." },
        { cmd: "Fire Charge / Shears on Breach TNT", desc: "Prime Breach TNT with a Fire Charge (8s fuse); defuse an armed charge with Shears." },
        { cmd: "Right-click Scout Compass", desc: "Spend 1 charge (60m cooldown) for a fuzzy ~400b directional enemy ping." }
      ]
    },
    {
      category: "Vehicles & Mounts",
      items: [
        { cmd: "Right-click Ground (Vehicle Key)", desc: "Deploy your Grey Honda Civic or Slop Bush Plane." },
        { cmd: "Shift + Right-click Vehicle", desc: "Pick up an empty vehicle into your inventory (fuel and condition preserved)." },
        { cmd: "Right-click Vehicle (Slop Gas Can)", desc: "Refuel a vehicle while parked or seated (+100.0 fuel)." },
        { cmd: "Right-click Vehicle (Block of Iron)", desc: "Channel a 4s repair (+50 vehicle condition; works parked or mid-flight)." },
        { cmd: "Left-click in Civic", desc: "Honk the horn while driving." },
        { cmd: "Right-click Wild Dino (Bait / Feast)", desc: "Feed Michelin-Star Slop (3-4x) or The $10,000 Happy Meal (3x) to tame." }
      ]
    },
    {
      category: "Tavern Games & Wilderness Adventures",
      items: [
        { cmd: "/poker [join <buyIn>|start|table|leave]", desc: "Play 2-6 player SlopCoins Texas Hold'em Poker with an interactive 54-slot table GUI, zero-inflation chip cashout, and server-wide event broadcasts." },
        { cmd: "/flip <player> <amount>", desc: "Challenge an online player to a 50/50 SlopCoins coinflip (/flip accept | /flip decline) — all challenges, declines, and outcomes broadcast server-wide." },
        { cmd: "/smuggle <start|status|cancel>", desc: "Haul a Hot Contraband Crate from Spawn 1,400-2,600b into the wild for $750-$1,500 (requires a rival online; spawns route ambush patrols + broadcasts starts, pings, deliveries, interceptions, expirations, and drops)." },
        { cmd: "/koth", desc: "Check the active King of the Hill Wilderness Capture Zone (auto-triggers every 45m with 2+ players online; $40/15s + $600 bonus + hostile guardian waves, 25%/50%/80% broadcasts, & 50% Tank Mob Boss)." }
      ]
    }
  ],

  challenges: {
    command: "/challenges",
    aliases: ["/challenge", "/ch", "/feats"],
    subcommands: [
      { cmd: "/challenges", desc: "Open the 54-slot interactive Grand Challenges GUI with 5 track tabs, World-First Hall of Fame, and personal progress summary." },
      { cmd: "/challenges top", desc: "Display the top 10 Grand Challenges leaderboard in chat." },
      { cmd: "/challenges firsts", desc: "Display the server-wide World-First Hall of Fame list in chat." }
    ],
    totalChallenges: 25,
    worldFirstHallOfFame: {
      enabled: true,
      broadcastServerWide: true,
      summary: "The first player on the server to complete any Grand Challenge claims its permanent World-First Hall of Fame badge, triggers a server-wide gold broadcast, and earns a bonus SlopCoins payout (+50% on top of the base reward, zero diminishing returns)."
    },
    tracks: [
      {
        id: "APEX_HUNTER",
        name: "Apex Hunter",
        summary: "Tank Boss mastery across the Overworld and Nether.",
        items: [
          { id: "slop_slayer", name: "Slop Slayer", description: "Slay 3 Slop Titans.", target: 3, rewardCoins: 1500, worldFirstBonusCoins: 750, titleReward: null },
          { id: "iron_breaker", name: "Iron Breaker", description: "Slay 3 Iron Behemoths.", target: 3, rewardCoins: 2500, worldFirstBonusCoins: 1250, titleReward: null },
          { id: "nether_conqueror", name: "Nether Conqueror", description: "Slay 2 Nether Colossi.", target: 2, rewardCoins: 3500, worldFirstBonusCoins: 1750, titleReward: null },
          { id: "titanbane_trinity", name: "Titanbane Trinity", description: "Slay all 3 distinct Tank Boss species (Slop Titan, Iron Behemoth, Nether Colossus).", target: 3, rewardCoins: 5000, worldFirstBonusCoins: 2500, titleReward: "[Titanbane]" },
          { id: "naked_and_afraid", name: "Naked & Afraid", description: "Slay any Tank Boss while wearing 0 armor pieces.", target: 1, rewardCoins: 4000, worldFirstBonusCoins: 2000, titleReward: "[Fearless]" }
        ]
      },
      {
        id: "SKY_AND_ASPHALT",
        name: "Sky & Asphalt",
        summary: "High-altitude Bush Plane aviation stunts and Civic roadtrips.",
        items: [
          { id: "stratosphere_pilot", name: "Stratosphere Pilot", description: "Fly a Slop Bush Plane above Y = 280.", target: 280, rewardCoins: 1500, worldFirstBonusCoins: 750, titleReward: null },
          { id: "bush_barnstormer", name: "Bush Barnstormer", description: "Fly a Bush Plane for 5,000 total blocks.", target: 5000, rewardCoins: 2500, worldFirstBonusCoins: 1250, titleReward: null },
          { id: "skydiver_stunt", name: "Skydiver Stunt", description: "Bail out of a Bush Plane above Y = 220 and survive landing on the ground.", target: 1, rewardCoins: 3000, worldFirstBonusCoins: 1500, titleReward: "[Daredevil]" },
          { id: "civic_roadtrip", name: "Civic Roadtrip", description: "Drive a Grey Honda Civic for 5,000 total blocks.", target: 5000, rewardCoins: 2000, worldFirstBonusCoins: 1000, titleReward: null },
          { id: "midair_refueler", name: "Midair Refueler", description: "Refuel a Bush Plane mid-air while flying.", target: 1, rewardCoins: 1500, worldFirstBonusCoins: 750, titleReward: null }
        ]
      },
      {
        id: "HEIST_AND_SIEGE",
        name: "Heist & Siege",
        summary: "Faction warfare, stealth infiltration, bounties, and Wilderness Slop Drops.",
        items: [
          { id: "ghost_burglar", name: "Ghost Burglar", description: "Complete a Lockpick unlock on an enemy faction's door, chest, or wall.", target: 1, rewardCoins: 2500, worldFirstBonusCoins: 1250, titleReward: null },
          { id: "thermite_breacher", name: "Thermite Breacher", description: "Melt an enemy faction's wall with Silent Thermite Paste.", target: 1, rewardCoins: 2500, worldFirstBonusCoins: 1250, titleReward: null },
          { id: "loud_warlord", name: "Loud Warlord", description: "Plant a Siege Banner and trigger a Loud Siege.", target: 1, rewardCoins: 3000, worldFirstBonusCoins: 1500, titleReward: null },
          { id: "bounty_hunter", name: "Bounty Hunter", description: "Claim 2 player bounties.", target: 2, rewardCoins: 2000, worldFirstBonusCoins: 1000, titleReward: null },
          { id: "slop_drop_raider", name: "Slop Drop Raider", description: "Unlock and loot 3 Wilderness Slop Drops.", target: 3, rewardCoins: 3000, worldFirstBonusCoins: 1500, titleReward: null }
        ]
      },
      {
        id: "GRAND_EXPLORER",
        name: "Grand Explorer",
        summary: "World cartography, dinosaur taming, custom firearms mastery, and SlopCoins wealth.",
        items: [
          { id: "biome_nomad", name: "Biome Nomad", description: "Discover 15 distinct biomes.", target: 15, rewardCoins: 1500, worldFirstBonusCoins: 750, titleReward: null },
          { id: "world_cartographer", name: "World Cartographer", description: "Discover 30 distinct biomes.", target: 30, rewardCoins: 4000, worldFirstBonusCoins: 2000, titleReward: "[Cartographer]" },
          { id: "jurassic_park", name: "Jurassic Park", description: "Tame all 4 dinosaur species (Velociraptor, Ankylosaurus, T-Rex, Pterodactyl).", target: 4, rewardCoins: 5000, worldFirstBonusCoins: 2500, titleReward: "[Apex Tamer]" },
          { id: "arms_dealer", name: "Arms Dealer", description: "Craft or fire all 5 custom firearms.", target: 5, rewardCoins: 3000, worldFirstBonusCoins: 1500, titleReward: null },
          { id: "slop_mogul", name: "Slop Mogul", description: "Hold $15,000 SlopCoins at once.", target: 15000, rewardCoins: 3500, worldFirstBonusCoins: 1750, titleReward: "[Slop Mogul]" }
        ]
      },
      {
        id: "DAREDEVIL_FEATS",
        name: "Daredevil Feats",
        summary: "Ultimate vanilla boss kills and clutch high-stakes combat feats.",
        items: [
          { id: "warden_slayer", name: "Warden Slayer", description: "Slay a Warden in the Deep Dark.", target: 1, rewardCoins: 5000, worldFirstBonusCoins: 2500, titleReward: "[Deep Bane]" },
          { id: "dragon_conqueror", name: "Dragon Conqueror", description: "Slay the Ender Dragon.", target: 1, rewardCoins: 4000, worldFirstBonusCoins: 2000, titleReward: null },
          { id: "wither_slayer", name: "Wither Slayer", description: "Slay the Wither.", target: 1, rewardCoins: 3500, worldFirstBonusCoins: 1750, titleReward: null },
          { id: "clutch_survivor", name: "Clutch Survivor", description: "Kill a Tank Boss or hostile player while at <= 2.0 hearts.", target: 1, rewardCoins: 3500, worldFirstBonusCoins: 1750, titleReward: "[Unkillable]" },
          { id: "david_vs_goliath", name: "David vs Goliath", description: "Deal the killing blow to a Tank Boss using a Stone Sword or Slop Pistol.", target: 1, rewardCoins: 4000, worldFirstBonusCoins: 2000, titleReward: null }
        ]
      }
    ]
  }
};
