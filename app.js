/* ==========================================================================
   SlopFactions Friends Guide — Interactive Logic (Zero External Dependencies)
   Handles: 3x3 Crafting Workbench (Siege, Guns & Ammo, Dino Taming, Vehicles & Fuel),
            Tooltips, Command Search/Filter, Click-to-Copy, Mobile Nav,
            and Active Section Highlighting.
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Inline SVG Item Icons for the 3x3 Crafting Grid
     ------------------------------------------------------------------------ */
  const ITEMS = {
    tnt: {
      name: "TNT",
      desc: "Standard Minecraft TNT block. Base ingredient for Breach TNT, Grandpa's Blunderbuss, and Forbidden Potatoes.",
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
      desc: "Tier 1 crafting component (9x TNT). Cannot be placed or dispensed; also used in The Tater Cannon and drops from Tank Mobs & Slop Drops.",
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
      desc: "Ancient alloy ingot used in Breach TNT, Scout Compass, high-tier guns, and dino taming delicacies.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M6 19l6-9h12l2 5-6 9H8l-2-5Z" fill="#47424a" stroke="#857b8c" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M12 10h12l-5 7H7l5-7Z" fill="#635c68"/>
        <path d="M10 13h8" stroke="#a69aad" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`
    },
    netherite_scrap: {
      name: "Netherite Scrap",
      desc: "Smelted Ancient Debris (also guaranteed from Slop Titan & Nether Colossus). Used in Grandpa's Blunderbuss.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M6 18l5-8 9-2 6 6-4 10-11 2-5-8Z" fill="#5b433a" stroke="#9a7263" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M11 13l7-1 3 5-6 4-4-8Z" fill="#7c5b4f"/>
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
    },
    iron_ingot: {
      name: "Iron Ingot",
      desc: "Core metal used to forge firearm barrels and ammunition casings.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M6 19l6-9h12l2 5-6 9H8l-2-5Z" fill="#cbd5e1" stroke="#64748b" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M12 10h12l-5 7H7l5-7Z" fill="#f1f5f9"/>
      </svg>`
    },
    copper_ingot: {
      name: "Copper Ingot",
      desc: "Conductive alloy used in gun receivers and bullet/shell casings.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M6 19l6-9h12l2 5-6 9H8l-2-5Z" fill="#c86d3b" stroke="#7c3e1d" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M12 10h12l-5 7H7l5-7Z" fill="#e6915c"/>
      </svg>`
    },
    gunpowder: {
      name: "Gunpowder",
      desc: "Propellant charge required for custom firearms and all three ammo types.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M7 22l5-10 4-3 5 4 4 9H7Z" fill="#475569" stroke="#94a3b8" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="14" cy="17" r="1.5" fill="#cbd5e1"/>
        <circle cx="19" cy="19" r="1.5" fill="#94a3b8"/>
        <circle cx="16" cy="13" r="1.2" fill="#e2e8f0"/>
      </svg>`
    },
    flint_and_steel: {
      name: "Flint and Steel",
      desc: "Ignition striker for crafting the Slop Glock 9000.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M10 10c4-4 10-3 12 1s1 9-3 11" fill="none" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
        <path d="M8 20l6-6 4 4-6 6H8v-4Z" fill="#334155" stroke="#94a3b8" stroke-width="1.5"/>
        <circle cx="21" cy="12" r="2.2" fill="#f2be66"/>
      </svg>`
    },
    spyglass: {
      name: "Spyglass",
      desc: "Long-range optic mounted on the No-Scope 3600 Marksman Rifle.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M7 22l14-14 4 4-14 14-4-4Z" fill="#c86d3b" stroke="#f2be66" stroke-width="1.5"/>
        <circle cx="22.5" cy="9.5" r="3.2" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.3"/>
      </svg>`
    },
    redstone: {
      name: "Redstone Dust",
      desc: "Precision trigger component for the No-Scope 3600.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M7 22l5-9 4-4 5 5 4 8H7Z" fill="#dc2626" stroke="#f87171" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="15" cy="16" r="1.8" fill="#fca5a5"/>
        <circle cx="19" cy="19" r="1.4" fill="#fee2e2"/>
      </svg>`
    },
    paper: {
      name: "Paper",
      desc: "Shell wadding used to craft Buckshot Slop.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M8 6h12l4 4v16H8V6Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.6"/>
        <path d="M12 13h8M12 17h8M12 21h5" stroke="#64748b" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`
    },
    iron_nugget: {
      name: "Iron Nugget",
      desc: "Pellet shot packed into Buckshot Slop shells.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M11 11l7-3 5 6-3 9-8 1-4-7 3-6Z" fill="#cbd5e1" stroke="#64748b" stroke-width="1.6" stroke-linejoin="round"/>
      </svg>`
    },
    blaze_powder: {
      name: "Blaze Powder",
      desc: "High-heat booster for Forbidden Potatoes explosive shells.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16 5c4 5 8 8 8 14a8 8 0 1 1-16 0c0-5 4-9 8-14Z" fill="#f97316" stroke="#fde047" stroke-width="1.6"/>
        <circle cx="16" cy="19" r="3.2" fill="#fef08a"/>
      </svg>`
    },
    cooked_beef: {
      name: "Cooked Beef (Steak)",
      desc: "Prime base protein for Michelin-Star Slop.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <ellipse cx="16" cy="16" rx="11" ry="8" fill="#7c3f2c" stroke="#d98a42" stroke-width="1.6"/>
        <path d="M10 14c3-2 9-2 12 0M11 18c3 1.5 7 1.5 10 0" stroke="#e2a684" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`
    },
    enchanted_golden_apple: {
      name: "Enchanted Golden Apple",
      desc: "Ultra-rare luxury ingredient for both dino taming delicacies (also drops from Tank Mobs & Slop Drops).",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="18" r="9.5" fill="#f2be66" stroke="#c084fc" stroke-width="2"/>
        <path d="M16 8c0-2 2-4 4-4" stroke="#86efac" stroke-width="2" stroke-linecap="round"/>
        <circle cx="13" cy="15" r="2.2" fill="#fef08a"/>
      </svg>`
    },
    golden_carrot: {
      name: "Golden Carrot",
      desc: "Gilded side dish inside The $10,000 Happy Meal.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M8 24l11-14 4 4-14 11-1-1Z" fill="#f2be66" stroke="#b45309" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M20 9l4-4M22 11l5-1M19 8l1-5" stroke="#4ade80" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`
    },
    slop_pistol: {
      name: "Slop Glock 9000",
      desc: "Sidearm (10-round mag, Spicy Pellets). 9.0 dmg (1.25x headshot), 45b hitscan, 0.35s fire delay.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M6 10h19v5H14l-2 9H7l2-9H6v-5Z" fill="#e2e8f0" stroke="#f2be66" stroke-width="1.7" stroke-linejoin="round"/>
        <rect x="9" y="11.5" width="12" height="2" fill="#64748b"/>
      </svg>`
    },
    marksman_rifle: {
      name: "No-Scope 3600",
      desc: "Marksman Rifle (5-round mag, Spicy Pellets). 16.0 dmg (1.5x headshot), 100b zero-spread hitscan.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M3 16h26v3H16l-3 5H9l2-5H3v-3Z" fill="#1e293b" stroke="#38bdf8" stroke-width="1.7" stroke-linejoin="round"/>
        <rect x="11" y="10" width="9" height="4" rx="1.5" fill="#0ea5e9" stroke="#bae6fd" stroke-width="1.2"/>
      </svg>`
    },
    boomstick_shotgun: {
      name: "Grandpa's Blunderbuss",
      desc: "Double-barrel Shotgun (2-round mag, Buckshot Slop). 6 pellets x 3.6 dmg = 21.6 close-range.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M4 17l7-3h16v4H13l-5 5-4-6Z" fill="#b45309" stroke="#f2be66" stroke-width="1.7" stroke-linejoin="round"/>
        <rect x="12" y="12.5" width="15" height="3.5" fill="#94a3b8"/>
      </svg>`
    },
    grenade_launcher: {
      name: "The Tater Cannon",
      desc: "Explosive Launcher (2-round mag, Forbidden Potatoes). 18.0 dmg, 3.2b blast, 4 HP wall damage!",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="5" y="11" width="22" height="7" rx="2" fill="#3f1d2e" stroke="#f87171" stroke-width="1.8"/>
        <circle cx="15" cy="14.5" r="2.8" fill="#f2be66"/>
        <path d="M9 18v7h4v-7" fill="#475569" stroke="#94a3b8" stroke-width="1.4"/>
      </svg>`
    },
    slop_bullets: {
      name: "Spicy Pellets",
      desc: "Yields 16x. Standard ammo for Slop Glock 9000 and No-Scope 3600.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="8" y="12" width="5" height="12" rx="2" fill="#d98a42" stroke="#f2be66" stroke-width="1.4"/>
        <rect x="14" y="8" width="5" height="16" rx="2" fill="#cbd5e1" stroke="#f2be66" stroke-width="1.4"/>
        <rect x="20" y="12" width="5" height="12" rx="2" fill="#d98a42" stroke="#f2be66" stroke-width="1.4"/>
      </svg>`
    },
    shotgun_shells: {
      name: "Buckshot Slop",
      desc: "Yields 8x. Heavy shotgun shells for Grandpa's Blunderbuss.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="8" y="9" width="7" height="15" rx="1.5" fill="#dc2626" stroke="#f87171" stroke-width="1.4"/>
        <rect x="8" y="20" width="7" height="4" fill="#f2be66"/>
        <rect x="17" y="9" width="7" height="15" rx="1.5" fill="#dc2626" stroke="#f87171" stroke-width="1.4"/>
        <rect x="17" y="20" width="7" height="4" fill="#f2be66"/>
      </svg>`
    },
    launcher_shells: {
      name: "Forbidden Potatoes",
      desc: "Yields 4x. Explosive rounds for The Tater Cannon and The Slop Obliterator.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="17" r="9" fill="#7c2d12" stroke="#f87171" stroke-width="2"/>
        <path d="M16 8l2-4M13 14h6M16 11v6" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`
    },
    prime_dino_bait: {
      name: "Michelin-Star Slop",
      desc: "5-star prehistoric delicacy. Tames Turbo Chicken (3x), Angry Roomba (4x), and Sky Rat (3x).",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <ellipse cx="16" cy="18" rx="11" ry="7.5" fill="#6b21a8" stroke="#e879f9" stroke-width="1.8"/>
        <ellipse cx="16" cy="16" rx="7.5" ry="4.5" fill="#9a3412" stroke="#f2be66" stroke-width="1.4"/>
        <path d="M16 6l1.5 3.5L21 11l-3.5 1.5L16 16l-1.5-3.5L11 11l3.5-1.5L16 6Z" fill="#fde047"/>
      </svg>`
    },
    apex_trex_feast: {
      name: "The $10,000 Happy Meal",
      desc: "Includes a Nether Star toy inside. Feed 3x to tame Chonkzilla (2.2x Apex T-Rex).",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="6" y="11" width="20" height="15" rx="3" fill="#b91c1c" stroke="#f2be66" stroke-width="2"/>
        <path d="M11 11c0-4 10-4 10 0" fill="none" stroke="#f2be66" stroke-width="2.2"/>
        <path d="M16 14l1.6 3.4 3.4 1.6-3.4 1.6L16 24l-1.6-3.4L11 19l3.4-1.6L16 14Z" fill="#fef08a"/>
      </svg>`
    },
    white_banner: {
      name: "White Banner",
      desc: "Cloth centerpiece for crafting a Loud Siege Banner.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="10" y="5" width="12" height="18" rx="1.5" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.6"/>
        <rect x="15" y="23" width="2" height="5" fill="#8b5a2b"/>
        <path d="M9 5h14" stroke="#8b5a2b" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`
    },
    netherite_block: {
      name: "Netherite Block",
      desc: "Solid block of 9 Netherite Ingots. Four are forged into the permanent Lockpick.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="3" fill="#3a353d" stroke="#7c7382" stroke-width="1.8"/>
        <rect x="8" y="8" width="16" height="16" rx="1.5" fill="#4f4854" stroke="#9e93a6" stroke-width="1.2"/>
        <path d="M10 12h12M10 20h12" stroke="#2a262c" stroke-width="1.5"/>
      </svg>`
    },
    tripwire_hook: {
      name: "Tripwire Hook",
      desc: "Precision tumbler mechanism at the center of the Lockpick recipe.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="11" y="5" width="10" height="7" rx="1.5" fill="#8b5a2b" stroke="#d98a42" stroke-width="1.4"/>
        <path d="M16 12v8a4 4 0 1 1-4 4" fill="none" stroke="#cbd5e1" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="16" cy="14" r="2" fill="#94a3b8"/>
      </svg>`
    },
    blaze_rod: {
      name: "Blaze Rod",
      desc: "Intense thermal igniter used to craft Silent Thermite Paste.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M9 24L23 8" stroke="#f59e0b" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M9 24L23 8" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>
        <circle cx="22" cy="9" r="2" fill="#fffbeb"/>
      </svg>`
    },
    magma_cream: {
      name: "Magma Cream",
      desc: "Sticky molten binder that keeps Silent Thermite Paste clinging to enemy walls.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="17" r="9.5" fill="#ea580c" stroke="#facc15" stroke-width="1.8"/>
        <circle cx="13.5" cy="14.5" r="3" fill="#fde047"/>
        <circle cx="19" cy="19.5" r="2.2" fill="#9a3412"/>
      </svg>`
    },
    siege_banner: {
      name: "Siege Banner",
      desc: "Plant in Wilderness within 64b of an online enemy claim. 2m warning -> 30m siege with 4x wall dmg & paused regen.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="9" y="5" width="14" height="19" rx="2" fill="#7f1d1d" stroke="#f87171" stroke-width="1.8"/>
        <path d="M16 9l3.5 5.5L16 20l-3.5-5.5L16 9Z" fill="#f2be66"/>
        <rect x="15" y="24" width="2" height="4" fill="#d98a42"/>
        <path d="M8 5h16" stroke="#f2be66" stroke-width="2" stroke-linecap="round"/>
      </svg>`
    },
    lockpick: {
      name: "Lockpick",
      desc: "Permanent unbreakable heist tool (online defenders only). 20s doors / 35s chests / 60s walls. 2.25x Exposed while channeling.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M7 24l11-11 3-6 4 2-3 5-11 11-4-1Z" fill="#cbd5e1" stroke="#c084fc" stroke-width="1.7" stroke-linejoin="round"/>
        <circle cx="10" cy="21" r="2.6" fill="#1e1b2e" stroke="#f2be66" stroke-width="1.4"/>
      </svg>`
    },
    thermite_paste: {
      name: "Silent Thermite Paste",
      desc: "Silently melts 1 claimed wall block over 45s. Can be extinguished by defenders with a Water Bucket.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="7" y="9" width="18" height="17" rx="4" fill="#2b1615" stroke="#f97316" stroke-width="1.9"/>
        <path d="M16 12c3 3 5 5 5 8a5 5 0 1 1-10 0c0-3 2-5 5-8Z" fill="#f97316"/>
        <circle cx="16" cy="20" r="2.2" fill="#fef08a"/>
        <rect x="11" y="6" width="10" height="3.5" rx="1" fill="#94a3b8"/>
      </svg>`
    },
    coal_block: {
      name: "Block of Coal",
      desc: "9x Coal compressed into a block. Combine 9x Coal Blocks (81 Coal) to craft 1x Refined Coal.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="3" fill="#181b22" stroke="#475569" stroke-width="1.8"/>
        <path d="M8 10l5-2 4 4-3 5-6-2v-5Zm10 4l6-3v8l-5 4-4-4 3-5Z" fill="#2b313e"/>
        <path d="M10 22l5-2 4 3" stroke="#64748b" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`
    },
    bucket: {
      name: "Bucket",
      desc: "Iron fuel container at the center of the Slop Gas Can recipe.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M8 10h16l-2 15a3 3 0 0 1-3 2h-6a3 3 0 0 1-3-2L8 10Z" fill="#cbd5e1" stroke="#64748b" stroke-width="1.7" stroke-linejoin="round"/>
        <ellipse cx="16" cy="10" rx="8" ry="2.6" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.4"/>
      </svg>`
    },
    iron_block: {
      name: "Block of Iron",
      desc: "Heavy structural chassis armor used in both the Grey Honda Civic and Slop Bush Plane.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="3" fill="#cbd5e1" stroke="#64748b" stroke-width="1.8"/>
        <rect x="8" y="8" width="16" height="16" rx="1.5" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.2"/>
        <path d="M8 8l16 16" stroke="#f8fafc" stroke-width="1.4" stroke-opacity="0.7"/>
      </svg>`
    },
    redstone_block: {
      name: "Block of Redstone",
      desc: "High-output ignition power cell for vehicle engines and avionics.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="3" fill="#b91c1c" stroke="#f87171" stroke-width="1.8"/>
        <rect x="8" y="8" width="16" height="16" rx="1.5" fill="#dc2626" stroke="#fca5a5" stroke-width="1.2"/>
        <path d="M12 16h8M16 12v8" stroke="#fecaca" stroke-width="2" stroke-linecap="round"/>
      </svg>`
    },
    glass: {
      name: "Glass",
      desc: "Clear windshield and cockpit canopy glass for the Grey Honda Civic and Slop Bush Plane.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="3" fill="#0f293a" stroke="#7dd3fc" stroke-width="1.8"/>
        <path d="M9 14l5-5M11 21l10-10M18 23l5-5" stroke="#bae6fd" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`
    },
    furnace: {
      name: "Furnace",
      desc: "Combustion engine block at the heart of the Grey Honda Civic.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="3" fill="#475569" stroke="#94a3b8" stroke-width="1.8"/>
        <rect x="8" y="8" width="16" height="5" rx="1.5" fill="#1e293b"/>
        <path d="M10 24v-5a6 6 0 0 1 12 0v5H10Z" fill="#0f172a"/>
        <path d="M13 24c0-2.5 1.5-4.5 3-5.5 1.5 1 3 3 3 5.5h-6Z" fill="#f97316"/>
      </svg>`
    },
    diamond_block: {
      name: "Block of Diamond",
      desc: "Reinforced lightweight airframe wing spars for the Slop Bush Plane.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="3" fill="#0ea5e9" stroke="#7dd3fc" stroke-width="1.8"/>
        <rect x="8" y="8" width="16" height="16" rx="1.5" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.2"/>
        <path d="M11 11l4 4M21 21l-3-3" stroke="#e0f2fe" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`
    },
    refined_coal: {
      name: "Refined Coal",
      tier: "F1",
      desc: "Dense glossy coal-tar briquette (9x Coal Blocks = 81 Coal). Four craft 1x Slop Gas Can (anti-spoof PDC verified).",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M7 12l9-6 9 6v8l-9 6-9-6v-8Z" fill="#181c24" stroke="#d98a42" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M10 14l6-4 6 4-6 4-6-4Z" fill="#2c3342"/>
        <path d="M12 19l4 2.5 4-2.5M16 11v4" stroke="#f97316" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`
    },
    gas_can: {
      name: "Slop Gas Can",
      tier: "F2",
      desc: "Refined coal-fuel Jerrycan (324 Coal total). Right-click a Grey Honda Civic or Slop Bush Plane to restore +60.0 fuel.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="7" y="9" width="18" height="18" rx="3" fill="#dc2626" stroke="#f87171" stroke-width="1.8"/>
        <path d="M11 9V6h6v3" fill="none" stroke="#f2be66" stroke-width="2" stroke-linejoin="round"/>
        <path d="M21 9l4-4" stroke="#facc15" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M12 15l8 6M20 15l-8 6" stroke="#7f1d1d" stroke-width="2" stroke-linecap="round"/>
        <circle cx="16" cy="18" r="2.2" fill="#f2be66"/>
      </svg>`
    },
    vehicle_civic: {
      name: "Grey Honda Civic",
      desc: "Placeable 3D terrain-climbing sedan (100 fuel, 0.52 speed, 1.6 step height, horn). Shift+Right-click to pick up keeping fuel.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M4 18l3-5h11l4 4 6 1v4H4v-4Z" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M8.5 13.5h8.5l2.5 3H7l1.5-3Z" fill="#1e3a5f"/>
        <circle cx="9.5" cy="22.5" r="3" fill="#0f172a" stroke="#cbd5e1" stroke-width="1.4"/>
        <circle cx="22.5" cy="22.5" r="3" fill="#0f172a" stroke="#cbd5e1" stroke-width="1.4"/>
        <rect x="25.5" y="18.2" width="2.2" height="1.5" fill="#fef08a"/>
        <rect x="4.5" y="18.2" width="2" height="1.5" fill="#ef4444"/>
      </svg>`
    },
    vehicle_airplane: {
      name: "Slop Bush Plane",
      desc: "Placeable 3D prop airplane (120 fuel, 0.95 cruise, 3D pitch flight, safe fuel-empty glide). Shift+Right-click to pick up keeping fuel.",
      svg: `<svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M5 17h18l4-2v4l-4-2H5Z" fill="#e2e8f0" stroke="#38bdf8" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M13 8h5l-1 16h-3L13 8Z" fill="#cbd5e1" stroke="#38bdf8" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M6 12l4 5H6v-5Z" fill="#f87171"/>
        <rect x="14" y="14.5" width="5" height="2.4" rx="1" fill="#0ea5e9"/>
        <path d="M27.5 12v10" stroke="#f2be66" stroke-width="2" stroke-linecap="round"/>
      </svg>`
    }
  };

  /* ------------------------------------------------------------------------
     Custom Recipes Dataset (Exact values from config.yml, guns.yml, dinos.yml)
     ------------------------------------------------------------------------ */
  const RECIPES = {
    // --- SIEGE & UTILITY ---
    "compressed-tnt": {
      category: "siege",
      tabKicker: "Tier 1",
      tabKickerClass: "",
      tabTitle: "Compressed TNT",
      tabSub: "9 TNT",
      title: "Compressed TNT",
      tagText: "Tier 1 • Breach Chain",
      tagClass: "kicker-copper",
      grid: [
        "tnt", "tnt", "tnt",
        "tnt", "tnt", "tnt",
        "tnt", "tnt", "tnt"
      ],
      output: { item: "compressed_tnt", count: 1 },
      summary: "Step 1 of the 3-tier Breach TNT chain (and also used to craft The Tater Cannon). Compresses 9 regular TNT into 1 crafting component.",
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
        "Do not try to place or dispense it—it is strictly a crafting component.",
        "Want to skip gunpowder farming? Hunt <strong>Tank Mobs</strong> (25%–35% drop) or contest <strong>Slop Drops</strong> (45% drop) for ready-made Compressed TNT.",
        "Use 1x inside <strong>The Tater Cannon</strong>, or save up <strong>9x</strong> to craft Double-Compressed TNT."
      ]
    },
    "double-compressed-tnt": {
      category: "siege",
      tabKicker: "Tier 2",
      tabKickerClass: "",
      tabTitle: "Double-Compressed",
      tabSub: "81 TNT",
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
      category: "siege",
      tabKicker: "Tier 3 Siege",
      tabKickerClass: "kicker-crimson",
      tabTitle: "Breach TNT",
      tabSub: "324 TNT total",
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
      category: "siege",
      tabKicker: "Recon",
      tabKickerClass: "kicker-purple",
      tabTitle: "Scout Compass",
      tabSub: "3 charges • 60m CD",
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
      category: "siege",
      tabKicker: "Mobility",
      tabKickerClass: "kicker-green",
      tabTitle: "Elevator Block",
      tabSub: "Yields 2x",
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
      category: "siege",
      tabKicker: "Defense",
      tabKickerClass: "kicker-aqua",
      tabTitle: "Watchstone",
      tabSub: "10b silent alarm",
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
    },
    "siege-banner": {
      category: "siege",
      tabKicker: "Loud Siege",
      tabKickerClass: "kicker-crimson",
      tabTitle: "Siege Banner",
      tabSub: "4x wall dmg • 30m",
      title: "Siege Banner",
      tagText: "Loud Siege • 4x Explosives",
      tagClass: "kicker-crimson",
      grid: [
        "netherite_ingot", "nether_star", "netherite_ingot",
        "compressed_tnt", "white_banner", "compressed_tnt",
        "obsidian", "obsidian", "obsidian"
      ],
      output: { item: "siege_banner", count: 1 },
      summary: "Declares an announced Loud Siege against an online enemy claim. After a 2-minute defender BossBar warning, explosions deal 4x reinforced wall damage and wall durability regen pauses for 30 minutes.",
      stats: [
        { label: "Placement Range", value: "Wilderness <= 64b of claim" },
        { label: "Warning / Active", value: "2m (120s) / 30m (1800s)" },
        { label: "Siege Effect", value: "4x Wall Dmg + Regen Paused" },
        { label: "Counter / Shield", value: "25 Banner Hits / 24h Shield" }
      ],
      materials: [
        "1x Nether Star",
        "2x Netherite Ingot",
        "2x Compressed TNT",
        "3x Obsidian",
        "1x White Banner"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Place in <strong>Wilderness within 64 blocks</strong> of an online enemy claim to trigger a <strong>2-minute</strong> BossBar warning for defenders.",
        "Once active (<strong>30 minutes</strong>), explosives deal <strong>4&times; wall damage</strong> and wall regen pauses: Standard house walls break in <strong>4 TNT / 1 Tater Cannon shot</strong>, Core walls in <strong>8 TNT / 2 shots</strong>, and Obsidian in <strong>12 TNT</strong>.",
        "Defend the banner! Defenders keep Home Turf buffs (<code>15%</code>/<code>25%</code> DR) and can break the banner in <strong>25 hits</strong> to end the siege early.",
        "Ending a siege grants the defenders a <strong>24-hour Post-Siege Shield</strong>."
      ]
    },
    "lockpick": {
      category: "siege",
      tabKicker: "Sneaky Heist",
      tabKickerClass: "kicker-purple",
      tabTitle: "Lockpick",
      tabSub: "Permanent • 20/35/60s",
      title: "Lockpick",
      tagText: "Sneaky Heist • Unbreakable Tool",
      tagClass: "kicker-purple",
      grid: [
        "netherite_block", "nether_star", "netherite_block",
        "echo_shard", "tripwire_hook", "echo_shard",
        "netherite_block", "nether_star", "netherite_block"
      ],
      output: { item: "lockpick", count: 1 },
      summary: "Permanent, unbreakable heist tool (never wears out or shatters). Pure slow channel against online enemy claims with severe Exposed vulnerability and 5-minute Hot Loot tracking.",
      stats: [
        { label: "Channel Times", value: "20s Door / 35s Chest / 60s Wall" },
        { label: "While Channeling", value: "2.25x Exposed + Pinned" },
        { label: "Post-Use / Caught", value: "3m (1.5x) / 5m (2.0x + Glow)" },
        { label: "Durability", value: "Permanent (Never Breaks)" }
      ],
      materials: [
        "4x Netherite Block",
        "2x Nether Star",
        "2x Echo Shard",
        "1x Tripwire Hook"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Strictly <strong>online-only</strong> (at least 1 defender actively online right now). Right-click an enemy door/gate (<strong>20s</strong>), chest/barrel/shulker (<strong>35s</strong>), or breakable claimed wall/floor (<strong>60s</strong>).",
        "Stay within <strong>1.5 blocks</strong> while channeling—you are pinned (<code>Slowness IV</code>, <code>Weakness II</code>, <code>Mining Fatigue II</code>, no attacks/guns/pearls, <strong>2.25&times; Exposed</strong>).",
        "On completion, expect <strong>3 minutes</strong> of Post-Use Vulnerability (<code>Slowness II</code>, <code>Weakness I</code>, <strong>1.5&times; Exposed</strong>, no Pearls/<code>/home</code>/<code>/f home</code>/<code>/spawn</code>). Stolen container items become <strong>Hot Loot</strong> for 5 minutes (no Ender Chest; ~150b compass pulses until 400+ blocks away).",
        "If interrupted (move &gt;1.5b or get hit), you suffer <strong>5 minutes Caught Red-Handed</strong>: 2 hearts backlash, exact coords broadcast to defenders, <code>Glowing</code>, <strong>2.0&times; Exposed</strong>, and full teleport/pearl lockout."
      ]
    },
    "thermite-paste": {
      category: "siege",
      tabKicker: "Sneaky Heist",
      tabKickerClass: "kicker-copper",
      tabTitle: "Thermite Paste",
      tabSub: "Silent 45s melt",
      title: "Silent Thermite Paste",
      tagText: "Sneaky Heist • Silent Breach",
      tagClass: "kicker-copper",
      grid: [
        "blaze_rod", "compressed_tnt", "blaze_rod",
        "echo_shard", "netherite_ingot", "echo_shard",
        "magma_cream", "compressed_tnt", "magma_cream"
      ],
      output: { item: "thermite_paste", count: 1 },
      summary: "Quietly burns through 1 claimed wall block over 45 seconds with no explosion sound—ideal for slipping into a base without triggering a Loud Siege.",
      stats: [
        { label: "Melt Time", value: "45 Seconds" },
        { label: "Blocks Melted", value: "1 Claimed Wall Block" },
        { label: "Defender Counter", value: "Extinguish w/ Water Bucket" },
        { label: "Craft Yield", value: "1x per craft" }
      ],
      materials: [
        "1x Netherite Ingot",
        "2x Compressed TNT",
        "2x Blaze Rod",
        "2x Echo Shard",
        "2x Magma Cream"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Apply Thermite Paste directly onto an online enemy's claimed wall block to start a silent <strong>45-second</strong> melt.",
        "Keep watch while it burns—if a defender spots the fizzing block, they can douse it with a <strong>Water Bucket</strong> to cancel the breach.",
        "Pair with a <strong>Lockpick</strong> to slip inside quietly and loot containers (remembering the <strong>5-minute Hot Loot</strong> escape run)."
      ]
    },

    // --- GUNS & AMMO ---
    "slop-glock-9000": {
      category: "guns",
      tabKicker: "Sidearm",
      tabKickerClass: "",
      tabTitle: "Slop Glock 9000",
      tabSub: "9 dmg • 10 mag",
      title: "Slop Glock 9000",
      tagText: "Custom Firearm • Sidearm",
      tagClass: "kicker-copper",
      grid: [
        "iron_ingot", "iron_ingot", "flint_and_steel",
        null, "copper_ingot", null,
        null, "gunpowder", null
      ],
      output: { item: "slop_pistol", count: 1 },
      summary: "Fast, reliable everyday sidearm firing Spicy Pellets with crisp hitscan accuracy out to 45 blocks.",
      stats: [
        { label: "Damage", value: "9.0 (1.25x Headshot)" },
        { label: "Ammo & Mag", value: "Spicy Pellets (10)" },
        { label: "Fire / Reload", value: "0.35s / 1.6s" },
        { label: "Range", value: "45b Hitscan" }
      ],
      materials: [
        "2x Iron Ingot",
        "1x Flint and Steel",
        "1x Copper Ingot",
        "1x Gunpowder"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Keep <strong>Spicy Pellets</strong> in your inventory and <strong>right-click</strong> to fire.",
        "Aim for the head to trigger the <strong>1.25&times; headshot multiplier</strong>.",
        "Disabled inside SafeZone and never hurts faction members or allies."
      ]
    },
    "no-scope-3600": {
      category: "guns",
      tabKicker: "Sniper",
      tabKickerClass: "kicker-aqua",
      tabTitle: "No-Scope 3600",
      tabSub: "16 dmg • 100b",
      title: "No-Scope 3600",
      tagText: "Custom Firearm • Marksman",
      tagClass: "kicker-aqua",
      grid: [
        null, "spyglass", null,
        "iron_ingot", "netherite_ingot", "iron_ingot",
        null, "redstone", null
      ],
      output: { item: "marksman_rifle", count: 1 },
      summary: "Zero-spread 100-block hitscan marksman rifle built for punishing long-range headshots.",
      stats: [
        { label: "Damage", value: "16.0 (1.5x Headshot)" },
        { label: "Ammo & Mag", value: "Spicy Pellets (5)" },
        { label: "Fire / Reload", value: "1.25s / 2.6s" },
        { label: "Range / Spread", value: "100b / 0.0 (Pinpoint)" }
      ],
      materials: [
        "1x Spyglass",
        "2x Iron Ingot",
        "1x Netherite Ingot",
        "1x Redstone Dust"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Load with <strong>Spicy Pellets</strong> and line up long-distance shots out to <strong>100 blocks</strong>.",
        "Land headshots for a massive <strong>1.5&times; damage boost</strong> (24.0 raw dmg).",
        "Pairs well with an elevated perch or Sky Rat mount during Wilderness fights."
      ]
    },
    "grandpas-blunderbuss": {
      category: "guns",
      tabKicker: "Shotgun",
      tabKickerClass: "",
      tabTitle: "Blunderbuss",
      tabSub: "6 pellets • 2 mag",
      title: "Grandpa's Blunderbuss",
      tagText: "Custom Firearm • Shotgun",
      tagClass: "kicker-copper",
      grid: [
        "netherite_scrap", null, "netherite_scrap",
        "iron_ingot", "tnt", "iron_ingot",
        null, "copper_ingot", null
      ],
      output: { item: "boomstick_shotgun", count: 1 },
      summary: "Devastating close-quarters double-barrel shotgun firing 6 Buckshot Slop pellets per pull.",
      stats: [
        { label: "Damage", value: "3.6 x 6 Pellets (21.6 max)" },
        { label: "Ammo & Mag", value: "Buckshot Slop (2)" },
        { label: "Fire / Reload", value: "1.15s / 2.2s" },
        { label: "Range / Falloff", value: "20b (falloff > 7b to 40%)" }
      ],
      materials: [
        "2x Netherite Scrap",
        "2x Iron Ingot",
        "1x TNT",
        "1x Copper Ingot"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Stock up on <strong>Buckshot Slop</strong> shells and fight within <strong>7 blocks</strong> for full pellet damage.",
        "Great for hallway base defense and ambush bursts—just mind the 2-shell reload rhythm."
      ]
    },
    "tater-cannon": {
      category: "guns",
      tabKicker: "Siege Gun",
      tabKickerClass: "kicker-crimson",
      tabTitle: "The Tater Cannon",
      tabSub: "4 HP wall dmg",
      title: "The Tater Cannon",
      tagText: "Custom Firearm • Siege Launcher",
      tagClass: "kicker-crimson",
      grid: [
        "netherite_ingot", "nether_star", "netherite_ingot",
        "iron_ingot", "compressed_tnt", "iron_ingot",
        null, "iron_ingot", null
      ],
      output: { item: "grenade_launcher", count: 1 },
      summary: "Lobbed explosive launcher firing Forbidden Potatoes—deals 18.0 blast damage plus 4 HP wall damage to raidable claims.",
      stats: [
        { label: "Damage / Blast", value: "18.0 dmg / 3.2b radius" },
        { label: "Wall Damage", value: "4 HP per dry hit" },
        { label: "Ammo & Mag", value: "Forbidden Potatoes (2)" },
        { label: "Fire / Reload", value: "1.0s / 3.8s" }
      ],
      materials: [
        "2x Netherite Ingot",
        "1x Nether Star",
        "3x Iron Ingot",
        "1x Compressed TNT"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Craft <strong>Forbidden Potatoes</strong> ammo and arc shots up to <strong>45 blocks</strong>.",
        "Follows all raid rules: deals <strong>4 HP wall damage</strong> only against raidable (online / 20m grace) claims and respects water protection.",
        "Awesome for finishing off weakened walls or keeping wall regen paused between cannon shots!"
      ]
    },
    "spicy-pellets": {
      category: "guns",
      tabKicker: "Ammo • 16x",
      tabKickerClass: "kicker-green",
      tabTitle: "Spicy Pellets",
      tabSub: "Glock & No-Scope",
      title: "Spicy Pellets",
      tagText: "Ammunition • Yields 16x",
      tagClass: "kicker-green",
      grid: [
        null, "iron_ingot", null,
        "gunpowder", "copper_ingot", "gunpowder",
        null, "iron_ingot", null
      ],
      output: { item: "slop_bullets", count: 16 },
      summary: "Standard bullet ammunition used by both the Slop Glock 9000 and the No-Scope 3600.",
      stats: [
        { label: "Craft Yield", value: "16x Spicy Pellets" },
        { label: "Max Stack", value: "64" },
        { label: "Used By", value: "Slop Glock 9000, No-Scope 3600" },
        { label: "Base Cost", value: "2 Iron, 2 Gunpowder, 1 Copper" }
      ],
      materials: [
        "2x Iron Ingot",
        "2x Gunpowder",
        "1x Copper Ingot"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Keep Spicy Pellets anywhere in your inventory—your gun pulls from them automatically when reloading."
      ]
    },
    "buckshot-slop": {
      category: "guns",
      tabKicker: "Ammo • 8x",
      tabKickerClass: "kicker-green",
      tabTitle: "Buckshot Slop",
      tabSub: "Blunderbuss",
      title: "Buckshot Slop",
      tagText: "Ammunition • Yields 8x",
      tagClass: "kicker-green",
      grid: [
        "paper", null, "paper",
        "copper_ingot", "gunpowder", "copper_ingot",
        null, "iron_nugget", null
      ],
      output: { item: "shotgun_shells", count: 8 },
      summary: "Close-range shotgun shells crafted exclusively for Grandpa's Blunderbuss.",
      stats: [
        { label: "Craft Yield", value: "8x Buckshot Slop" },
        { label: "Max Stack", value: "64" },
        { label: "Used By", value: "Grandpa's Blunderbuss" },
        { label: "Pellets / Shell", value: "6 Pellets per shot" }
      ],
      materials: [
        "2x Paper",
        "2x Copper Ingot",
        "1x Gunpowder",
        "1x Iron Nugget"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Carry Buckshot Slop in your inventory to reload <strong>Grandpa's Blunderbuss</strong>."
      ]
    },
    "forbidden-potatoes": {
      category: "guns",
      tabKicker: "Ammo • 4x",
      tabKickerClass: "kicker-crimson",
      tabTitle: "Forbidden Potatoes",
      tabSub: "Tater & Obliterator",
      title: "Forbidden Potatoes",
      tagText: "Heavy Ammo • Yields 4x",
      tagClass: "kicker-crimson",
      grid: [
        null, "gunpowder", null,
        "iron_ingot", "tnt", "iron_ingot",
        null, "blaze_powder", null
      ],
      output: { item: "launcher_shells", count: 4 },
      summary: "Explosive ordnance rounds powering both The Tater Cannon and the mythic non-craftable Slop Obliterator.",
      stats: [
        { label: "Craft Yield", value: "4x Forbidden Potatoes" },
        { label: "Max Stack", value: "64" },
        { label: "Used By", value: "Tater Cannon, Slop Obliterator" },
        { label: "Key Reagent", value: "1x TNT + 1x Blaze Powder" }
      ],
      materials: [
        "1x Gunpowder",
        "2x Iron Ingot",
        "1x TNT",
        "1x Blaze Powder"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Keep Forbidden Potatoes in your inventory to feed <strong>The Tater Cannon</strong> or the ultra-rare <strong>Slop Obliterator</strong>."
      ]
    },

    // --- DINO TAMING ---
    "michelin-star-slop": {
      category: "dinos",
      tabKicker: "Dino Bait",
      tabKickerClass: "kicker-purple",
      tabTitle: "Michelin-Star Slop",
      tabSub: "Raptor, Anky, Ptero",
      title: "Michelin-Star Slop",
      tagText: "Dino Taming • 5-Star Delicacy",
      tagClass: "kicker-purple",
      grid: [
        "netherite_ingot", "cooked_beef", "netherite_ingot",
        "cooked_beef", "enchanted_golden_apple", "cooked_beef",
        "netherite_ingot", "cooked_beef", "netherite_ingot"
      ],
      output: { item: "prime_dino_bait", count: 1 },
      summary: "5-star prehistoric delicacy required to tame wild Velociraptors, Ankylosauruses, and Pterodactyls in the Wilderness.",
      stats: [
        { label: "Turbo Chicken", value: "3x Feeds to Tame" },
        { label: "Sky Rat", value: "3x Feeds to Tame" },
        { label: "Angry Roomba", value: "4x Feeds to Tame" },
        { label: "Craft Yield", value: "1x per craft" }
      ],
      materials: [
        "4x Netherite Ingot",
        "4x Cooked Beef",
        "1x Enchanted Golden Apple"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Craft <strong>3x</strong> (for Turbo Chicken or Sky Rat) or <strong>4x</strong> (for Angry Roomba).",
        "Venture into Overworld Wilderness (&gt;550–600b from spawn) and <strong>right-click</strong> a wild dinosaur with Michelin-Star Slop until tamed.",
        "Equip a Saddle to ride and use your dinosaur's active ability!"
      ]
    },
    "happy-meal": {
      category: "dinos",
      tabKicker: "Apex T-Rex",
      tabKickerClass: "kicker-crimson",
      tabTitle: "$10,000 Happy Meal",
      tabSub: "Tames Chonkzilla (3x)",
      title: "The $10,000 Happy Meal",
      tagText: "Apex Taming • Includes Nether Star Toy",
      tagClass: "kicker-crimson",
      grid: [
        "netherite_ingot", "enchanted_golden_apple", "netherite_ingot",
        "golden_carrot", "nether_star", "golden_carrot",
        "netherite_ingot", "enchanted_golden_apple", "netherite_ingot"
      ],
      output: { item: "apex_trex_feast", count: 1 },
      summary: "The ultimate flex recipe—complete with a Nether Star toy inside. Feed 3 feasts to tame Chonkzilla, the 2.2x-scale 500 HP Apex T-Rex.",
      stats: [
        { label: "Tames", value: "Chonkzilla (Apex T-Rex)" },
        { label: "Feeds Needed", value: "3x Happy Meals" },
        { label: "Total Netherite", value: "12x Ingots (for 3x)" },
        { label: "Total Stars", value: "3x Nether Stars (for 3x)" }
      ],
      materials: [
        "4x Netherite Ingot",
        "2x Enchanted Golden Apple",
        "2x Golden Carrot",
        "1x Nether Star"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Craft <strong>3x The $10,000 Happy Meal</strong> before hunting Chonkzilla (&gt;750b from spawn in Overworld Wilderness).",
        "Approach carefully and feed all 3 feasts to claim your <strong>500 HP</strong> 2.2&times;-scale Apex T-Rex mount.",
        "Trigger <strong>Stomp Roar</strong> (10s CD) for a 7-block shockwave dealing 8 dmg + massive knockback!"
      ]
    },

    // --- VEHICLES & COAL FUEL ---
    "refined-coal": {
      category: "vehicles",
      tabKicker: "Fuel Step 1",
      tabKickerClass: "kicker-copper",
      tabTitle: "Refined Coal",
      tabSub: "81 Coal (9 blocks)",
      title: "Refined Coal",
      tagText: "Coal Fuel Chain • Step 1",
      tagClass: "kicker-copper",
      grid: [
        "coal_block", "coal_block", "coal_block",
        "coal_block", "coal_block", "coal_block",
        "coal_block", "coal_block", "coal_block"
      ],
      output: { item: "refined_coal", count: 1 },
      summary: "Dense, glossy coal-tar briquette compressing 9 Blocks of Coal (81 raw Coal). Four genuine Refined Coal are required to craft a Slop Gas Can.",
      stats: [
        { label: "Coal Cost", value: "81 Coal (9 Blocks)" },
        { label: "Anti-Spoof", value: "PDC-verified component" },
        { label: "Next Step", value: "4x -> Slop Gas Can" },
        { label: "Craft Yield", value: "1x per craft" }
      ],
      materials: [
        "9x Block of Coal (81 Coal total)"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Fill all 9 slots of a Crafting Table with <strong>Blocks of Coal</strong> to compress 1x Refined Coal.",
        "Regular coal or coal blocks cannot spoof the Gas Can recipe—you must craft genuine <strong>Refined Coal</strong>.",
        "Combine <strong>4x Refined Coal</strong> (324 coal total) with <strong>1x Bucket</strong> and <strong>4x Iron Ingots</strong> to make a <strong>Slop Gas Can</strong>."
      ]
    },
    "slop-gas-can": {
      category: "vehicles",
      tabKicker: "Fuel Step 2",
      tabKickerClass: "kicker-crimson",
      tabTitle: "Slop Gas Can",
      tabSub: "324 Coal • +60 Fuel",
      title: "Slop Gas Can",
      tagText: "Coal Fuel Chain • +60.0 Fuel",
      tagClass: "kicker-crimson",
      grid: [
        "iron_ingot", "refined_coal", "iron_ingot",
        "refined_coal", "bucket", "refined_coal",
        "iron_ingot", "refined_coal", "iron_ingot"
      ],
      output: { item: "gas_can", count: 1 },
      summary: "High-octane coal-derived fuel canister packing 324 Coal into a red steel Jerrycan. Restores +60.0 fuel to any Grey Honda Civic or Slop Bush Plane.",
      stats: [
        { label: "Fuel Restored", value: "+60.0 Fuel Units" },
        { label: "Total Coal Cost", value: "324 Coal (5+ stacks)" },
        { label: "Civic / Plane Fill", value: "2 Cans = Full Tank" },
        { label: "Craft Yield", value: "1x per craft" }
      ],
      materials: [
        "4x Refined Coal (324 Coal)",
        "4x Iron Ingot",
        "1x Bucket"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "Hold the <strong>Slop Gas Can</strong> and <strong>right-click</strong> your Grey Honda Civic or Slop Bush Plane to pour in <strong>+60.0 fuel</strong> (capped at the vehicle's max tank).",
        "Keep a spare Gas Can in your hotbar on long frontier road trips or flights so you never stall far from home."
      ]
    },
    "grey-honda-civic": {
      category: "vehicles",
      tabKicker: "Car • 80 HP",
      tabKickerClass: "kicker-copper",
      tabTitle: "Grey Honda Civic",
      tabSub: "100 fuel • 0.52 spd",
      title: "Grey Honda Civic",
      tagText: "3D Vehicle • All-Terrain Sedan",
      tagClass: "kicker-copper",
      grid: [
        "iron_block", "glass", "iron_block",
        "redstone_block", "furnace", "redstone_block",
        "iron_block", "netherite_ingot", "iron_block"
      ],
      output: { item: "vehicle_civic", count: 1 },
      summary: "Iconic 3D metallic silver-grey compact sedan with terrain-climbing physics, water-climb assist, a twin-tone car horn, and fuel-preserving pocket pickup.",
      stats: [
        { label: "Fuel Tank & Burn", value: "100.0 (0.45/s ~3m 42s)" },
        { label: "Max Speed", value: "0.52 (1.6b Step Height)" },
        { label: "Health", value: "80.0 HP (40 Hearts)" },
        { label: "Controls", value: "WASD Drive • L-Click Horn" }
      ],
      materials: [
        "4x Iron Block",
        "2x Redstone Block",
        "1x Glass",
        "1x Furnace",
        "1x Netherite Ingot"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "<strong>Right-click the ground</strong> (outside SafeZone or in own/ally claims; never enemy claims) to spawn your Grey Honda Civic.",
        "Mount and steer with <strong>WASD</strong>—its <code>1.6</code>-block step height and water-climb assist glide smoothly over hills and streams. <strong>Left-click</strong> while driving to honk the twin-tone horn!",
        "<strong>Right-click</strong> with a <strong>Slop Gas Can</strong> to add <code>+60.0</code> fuel whenever your tank runs low.",
        "<strong>Shift+Right-click</strong> with an empty hand (empty seat) to pocket it <strong>keeping its exact remaining fuel</strong>—parked Civics can be <strong>stolen</strong> by anyone in Wilderness or while your faction is online (protected only in SafeZone or offline claims)."
      ]
    },
    "slop-bush-plane": {
      category: "vehicles",
      tabKicker: "Plane • 100 HP",
      tabKickerClass: "kicker-aqua",
      tabTitle: "Slop Bush Plane",
      tabSub: "120 fuel • 0.95 spd",
      title: "Slop Bush Plane",
      tagText: "3D Vehicle • Prop Airplane",
      tagClass: "kicker-aqua",
      grid: [
        "iron_block", "glass", "iron_block",
        "diamond_block", "nether_star", "diamond_block",
        "iron_block", "redstone_block", "iron_block"
      ],
      output: { item: "vehicle_airplane", count: 1 },
      summary: "3D single-engine bush airplane with smooth pitch-controlled 3D flight, live altitude/speed/fuel HUD, and an automatic safe glide if you run dry mid-air.",
      stats: [
        { label: "Fuel Tank & Burn", value: "120.0 (0.85/s ~2m 21s)" },
        { label: "Cruise / Takeoff", value: "0.95 / 0.45 Speed" },
        { label: "Climb / Glide", value: "0.45 Climb / 0.12 Safe Glide" },
        { label: "Health", value: "100.0 HP (50 Hearts)" }
      ],
      materials: [
        "4x Iron Block",
        "2x Diamond Block",
        "1x Nether Star",
        "1x Redstone Block",
        "1x Glass"
      ],
      howtoHeading: "How to Use It",
      howto: [
        "<strong>Right-click open ground</strong> (outside SafeZone or in own/ally claims) to place your Slop Bush Plane, then mount up.",
        "Steer with your camera: <strong>look up</strong> to climb, <strong>look down</strong> to descend, and fly level to hold altitude while watching the live ActionBar HUD.",
        "If fuel hits 0 mid-air, don't panic—the plane enters a <strong>controlled gentle emergency glide</strong> (<code>0.12</code> descent rate, <strong>zero fall damage</strong>) until touchdown.",
        "Refuel with <strong>Slop Gas Cans</strong> (<code>+60.0</code> fuel) or <strong>Shift+Right-click</strong> empty-handed to pocket your plane <strong>keeping its exact remaining fuel</strong>—anyone can steal parked planes in Wilderness or online claims (safe only in SafeZone or offline claims)."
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
    { cmd: "/f core", category: "factions", label: "Factions", desc: "Toggle your current claimed chunk between Standard and Core/Citadel (max 4, 2x wall HP, 25% DR + Res I/Regen I/Str I, 0 extra power)." },
    { cmd: "/f citadel", category: "factions", label: "Factions", desc: "Alias for /f core — upgrades or downgrades the chunk you're standing in." },
    { cmd: "/f unclaim", category: "factions", label: "Factions", desc: "Unclaim the chunk you are standing in (or cancel its pending warmup)." },
    { cmd: "/f unclaimall", category: "factions", label: "Factions", desc: "Unclaim every chunk owned by your faction (Leader only)." },
    { cmd: "/f sethome", category: "factions", label: "Factions", desc: "Set your faction's shared home inside a claim (auto-upgrades that chunk to Core if under 4)." },
    { cmd: "/f home", category: "factions", label: "Factions", desc: "Teleport to your faction home (15s stand-still warmup, 5-min cooldown)." },
    { cmd: "/f map", category: "factions", label: "Factions", desc: "Show nearby own (+ Standard, # Core), Ally (A), and SafeZone (S) chunks. Enemy claims stay hidden (-)." },
    { cmd: "/f info [faction]", category: "factions", label: "Factions", desc: "View faction power, claims, Core count, allies, members, and raidable status." },
    { cmd: "/f power [player]", category: "factions", label: "Factions", desc: "Check your power (or another player's) out of 20.0 max." },
    { cmd: "/f list", category: "factions", label: "Factions", desc: "List all factions on the server with member, claim, and power counts." },
    { cmd: "/f ally <faction>", category: "factions", label: "Factions", desc: "Request or accept a mutual alliance (allies share Elevators, don't trip Watchstones, and have gun friendly-fire off)." },
    { cmd: "/f neutral <faction>", category: "factions", label: "Factions", desc: "End an alliance (aliases: /f unally, /f enemy)." },
    { cmd: "/f promote <player>", category: "factions", label: "Factions", desc: "Promote a Member to Officer, or transfer leadership from Officer to Leader." },
    { cmd: "/f demote <player>", category: "factions", label: "Factions", desc: "Demote an Officer back to Member (Leader only)." },
    { cmd: "/f kick <player>", category: "factions", label: "Factions", desc: "Remove a member from your faction." },

    // Homes & Spawn
    { cmd: "/spawn", category: "homes", label: "Spawn", desc: "Teleport to Oak Village Spawn SafeZone at 0, 0 (10s stand-still warmup, 2-min cooldown)." },
    { cmd: "/sethome [name]", category: "homes", label: "Homes", desc: "Save a personal home (up to 3 total; blocked inside enemy claims)." },
    { cmd: "/home [name]", category: "homes", label: "Homes", desc: "Teleport to your personal home (10s stand-still warmup, 2-min cooldown)." },
    { cmd: "/homes", category: "homes", label: "Homes", desc: "List all of your saved personal homes." },
    { cmd: "/delhome [name]", category: "homes", label: "Homes", desc: "Delete one of your saved personal homes." },

    // Economy, Contracts & Bounties
    { cmd: "/contracts", category: "economy", label: "Economy", desc: "View your 3 daily SlopCoins contracts and progress (UTC reset, zero diminishing returns; aliases: /contract, /daily)." },
    { cmd: "/shop", category: "economy", label: "Economy", desc: "Open the SlopFactions Market GUI (includes Daily 2x Hot Item; Daily/Monthly/Yearly sell diminishing returns)." },
    { cmd: "/bal [player]", category: "economy", label: "Economy", desc: "Check your SlopCoins balance or another player's (alias: /balance)." },
    { cmd: "/pay <player> <amount>", category: "economy", label: "Economy", desc: "Send SlopCoins directly to another player." },
    { cmd: "/bounty set <player> <amount>", category: "economy", label: "Economy", desc: "Post a SlopCoins bounty on a player (min $10). Killer earns cash + Trophy Head." },
    { cmd: "/bounty list", category: "economy", label: "Economy", desc: "List all active bounties across the server." },
    { cmd: "/bounty check <player>", category: "economy", label: "Economy", desc: "Check whether a specific player has an active bounty." }
  ];

  /* ------------------------------------------------------------------------
     DOM References
     ------------------------------------------------------------------------ */
  const recipeCatBarEl = document.getElementById("recipe-cat-bar");
  const recipeTabsEl = document.getElementById("recipe-tabs");
  const breachChainBarEl = document.getElementById("breach-chain-bar");
  const fuelChainBarEl = document.getElementById("fuel-chain-bar");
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

  let activeRecipeCategory = "siege";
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
     Render Recipe Category Tabs & 3x3 Crafting Workbench
     ------------------------------------------------------------------------ */
  function renderRecipeTabs(category) {
    if (!recipeTabsEl) return;
    activeRecipeCategory = category;

    if (recipeCatBarEl) {
      recipeCatBarEl.querySelectorAll(".recipe-cat-btn").forEach(function (btn) {
        btn.classList.toggle("active", btn.dataset.recipeCat === category);
      });
    }

    if (breachChainBarEl) {
      breachChainBarEl.hidden = category !== "siege";
    }

    if (fuelChainBarEl) {
      fuelChainBarEl.hidden = category !== "vehicles";
    }

    const keys = Object.keys(RECIPES).filter(function (id) {
      return RECIPES[id].category === category;
    });

    recipeTabsEl.innerHTML = keys
      .map(function (id) {
        const r = RECIPES[id];
        const kickerCls = r.tabKickerClass ? `tab-kicker ${r.tabKickerClass}` : "tab-kicker";
        return `<button type="button" class="recipe-tab" role="tab" aria-selected="false" data-recipe="${id}">
          <span class="${kickerCls}">${r.tabKicker}</span>
          <span class="tab-title">${r.tabTitle}</span>
          <span class="tab-sub">${r.tabSub}</span>
        </button>`;
      })
      .join("");

    if (!RECIPES[activeRecipeId] || RECIPES[activeRecipeId].category !== category) {
      const defaultId = category === "siege" ? "breach-tnt" : keys[0];
      if (defaultId) selectRecipe(defaultId);
    } else {
      selectRecipe(activeRecipeId);
    }
  }

  function selectRecipe(recipeId) {
    const recipe = RECIPES[recipeId];
    const outEl = document.getElementById("crafting-output");
    if (!recipe || !outEl) return;
    activeRecipeId = recipeId;

    if (recipe.category !== activeRecipeCategory) {
      renderRecipeTabs(recipe.category);
      return;
    }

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

    if (fuelChainBarEl) {
      fuelChainBarEl.querySelectorAll(".chain-step").forEach(function (btn) {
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
        if (!itemKey) {
          const emptySlot = document.createElement("div");
          emptySlot.className = "mc-slot mc-slot-empty";
          emptySlot.setAttribute("role", "gridcell");
          emptySlot.setAttribute("aria-label", `Slot ${idx + 1}: Empty`);
          craftingGridEl.appendChild(emptySlot);
          return;
        }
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
    if (recipeCatBarEl) {
      recipeCatBarEl.addEventListener("click", function (e) {
        const btn = e.target.closest(".recipe-cat-btn");
        if (btn && btn.dataset.recipeCat) {
          renderRecipeTabs(btn.dataset.recipeCat);
        }
      });
    }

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

    if (fuelChainBarEl) {
      fuelChainBarEl.addEventListener("click", function (e) {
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
  renderRecipeTabs(activeRecipeCategory);
  renderCommands();
})();
