/**
 * SlopFactions Interactive Game Tools (`window.SlopTools`)
 * Zero-dependency vanilla JS modules powered by `window.SLOP_CODEX`.
 *
 * Public API:
 *   - SlopTools.mountWorkbench(containerEl, codex, options?) -> { selectRecipe(id), destroy() }
 *   - SlopTools.mountCombatCalc(containerEl, codex)          -> { destroy() }
 *   - SlopTools.mountFuelCalc(containerEl, codex)            -> { destroy() }
 *   - SlopTools.mountRaidCalc(containerEl, codex)            -> { destroy() }
 */
(function (global) {
  "use strict";

  /* --------------------------------------------------------------------------
   * Shared Helpers
   * -------------------------------------------------------------------------- */

  function getCodex(codex) {
    return codex || global.SLOP_CODEX || null;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fmtNum(n, decimals) {
    if (!Number.isFinite(n)) return "0";
    if (typeof decimals === "number") {
      return n.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
    }
    return n.toLocaleString();
  }

  function fmtStacks(count) {
    if (count < 64) return "";
    var stacks = Math.floor(count / 64);
    var rem = count % 64;
    if (rem === 0) return stacks + (stacks === 1 ? " stack" : " stacks");
    return stacks + (stacks === 1 ? " stack" : " stacks") + " + " + rem;
  }

  function fmtDuration(totalSeconds) {
    var s = Math.max(0, Math.round(totalSeconds));
    var mins = Math.floor(s / 60);
    var secs = s % 60;
    if (mins === 0) return secs + "s";
    if (secs === 0) return mins + "m";
    return mins + "m " + secs + "s";
  }

  /**
   * Compact monogram & color tone for vanilla Minecraft ingredients without PNGs.
   */
  var VANILLA_META = {
    TNT: { abbr: "TNT", tone: "crimson" },
    NETHERITE_INGOT: { abbr: "NI", tone: "netherite" },
    NETHERITE_BLOCK: { abbr: "NB", tone: "netherite" },
    NETHERITE_SCRAP: { abbr: "NS", tone: "netherite" },
    NETHER_STAR: { abbr: "★", tone: "star" },
    WHITE_BANNER: { abbr: "BN", tone: "cloth" },
    OBSIDIAN: { abbr: "OB", tone: "obsidian" },
    ECHO_SHARD: { abbr: "ES", tone: "sculk" },
    TRIPWIRE_HOOK: { abbr: "TH", tone: "iron" },
    BLAZE_ROD: { abbr: "BR", tone: "blaze" },
    BLAZE_POWDER: { abbr: "BP", tone: "blaze" },
    MAGMA_CREAM: { abbr: "MC", tone: "blaze" },
    RECOVERY_COMPASS: { abbr: "RC", tone: "sculk" },
    WHITE_WOOL: { abbr: "WL", tone: "cloth" },
    ENDER_PEARL: { abbr: "EP", tone: "sculk" },
    AMETHYST_SHARD: { abbr: "AM", tone: "amethyst" },
    SCULK_SENSOR: { abbr: "SS", tone: "sculk" },
    IRON_INGOT: { abbr: "Fe", tone: "iron" },
    IRON_BLOCK: { abbr: "FeB", tone: "iron" },
    IRON_NUGGET: { abbr: "FeN", tone: "iron" },
    FLINT_AND_STEEL: { abbr: "F&S", tone: "iron" },
    COPPER_INGOT: { abbr: "Cu", tone: "copper" },
    COPPER_BLOCK: { abbr: "CuB", tone: "copper" },
    GOLD_BLOCK: { abbr: "AuB", tone: "gold" },
    COMPASS: { abbr: "CP", tone: "iron" },
    GOLDEN_APPLE: { abbr: "GA", tone: "gold" },
    GUNPOWDER: { abbr: "GP", tone: "coal" },
    SPYGLASS: { abbr: "SG", tone: "copper" },
    REDSTONE: { abbr: "RS", tone: "crimson" },
    REDSTONE_BLOCK: { abbr: "RSB", tone: "crimson" },
    PAPER: { abbr: "PP", tone: "cloth" },
    COAL_BLOCK: { abbr: "CB", tone: "coal" },
    BUCKET: { abbr: "BK", tone: "iron" },
    GLASS: { abbr: "GL", tone: "glass" },
    FURNACE: { abbr: "FN", tone: "stone" },
    DIAMOND_BLOCK: { abbr: "DmB", tone: "diamond" },
    COOKED_BEEF: { abbr: "BF", tone: "food" },
    ENCHANTED_GOLDEN_APPLE: { abbr: "GA+", tone: "gold" },
    GOLDEN_CARROT: { abbr: "GC", tone: "gold" }
  };

  function getVanillaVisual(key, label) {
    if (VANILLA_META[key]) return VANILLA_META[key];
    var parts = String(label || key || "?")
      .replace(/[^A-Za-z0-9 ]/g, " ")
      .trim()
      .split(/\s+/);
    var abbr =
      parts.length >= 2
        ? (parts[0][0] + parts[1][0]).toUpperCase()
        : String(parts[0] || "?").slice(0, 3).toUpperCase();
    return { abbr: abbr, tone: "stone" };
  }

  function renderPixelIcon(src, alt, extraClass) {
    var cls = "sf-pixel-icon" + (extraClass ? " " + extraClass : "");
    return (
      '<img class="' +
      cls +
      '" src="' +
      escapeHtml(src) +
      '" alt="' +
      escapeHtml(alt) +
      '" loading="lazy" decoding="async" style="image-rendering:pixelated">'
    );
  }

  function renderEmptyError(containerEl, message) {
    containerEl.innerHTML =
      '<div class="sf-tool-empty">' + escapeHtml(message) + "</div>";
    return {
      destroy: function () {
        containerEl.innerHTML = "";
      }
    };
  }

  /* --------------------------------------------------------------------------
   * 1. Interactive 3x3 Minecraft Crafting Workbench (`mountWorkbench`)
   * -------------------------------------------------------------------------- */

  var CATEGORY_LABELS = {
    all: "All",
    raiding: "Raiding",
    utility: "Utility",
    guns: "Guns",
    ammo: "Ammo",
    vehicles: "Vehicles",
    dinos: "Dinos"
  };

  function mountWorkbench(containerEl, codex, options) {
    var data = getCodex(codex);
    if (!containerEl || !data || !Array.isArray(data.recipes) || !data.recipes.length) {
      return containerEl ? renderEmptyError(containerEl, "Recipe codex unavailable.") : { destroy: function () {} };
    }

    var recipes = data.recipes;
    var recipeMap = Object.create(null);
    recipes.forEach(function (r) {
      recipeMap[r.id] = r;
    });

    var categoryOrder = ["all", "raiding", "utility", "guns", "ammo", "vehicles", "dinos"].filter(
      function (cat) {
        return cat === "all" || recipes.some(function (r) { return r.category === cat; });
      }
    );

    var initialId = (options && options.initialRecipeId && recipeMap[options.initialRecipeId])
      ? options.initialRecipeId
      : recipes[0].id;

    var state = {
      category: "all",
      query: "",
      selectedId: initialId,
      multiplier: 1
    };

    var root = document.createElement("section");
    root.className = "sf-tool sf-workbench";
    root.setAttribute("aria-label", "Interactive Minecraft Crafting Workbench");
    containerEl.innerHTML = "";
    containerEl.appendChild(root);

    function getFilteredRecipes() {
      var q = state.query.trim().toLowerCase();
      return recipes.filter(function (r) {
        if (state.category !== "all" && r.category !== state.category) return false;
        if (!q) return true;
        if (r.name.toLowerCase().indexOf(q) !== -1) return true;
        if (r.category.toLowerCase().indexOf(q) !== -1) return true;
        if (r.description && r.description.toLowerCase().indexOf(q) !== -1) return true;
        if (r.ingredients) {
          var keys = Object.keys(r.ingredients);
          for (var i = 0; i < keys.length; i++) {
            var ing = r.ingredients[keys[i]];
            if (ing && ing.label && ing.label.toLowerCase().indexOf(q) !== -1) return true;
          }
        }
        return false;
      });
    }

    function formatRawBreakdown(recipe, mult) {
      var list = (recipe.rawMaterials || []).filter(function (m) {
        return m && m.item && m.item.indexOf("(alt)") === -1;
      });
      return list.map(function (m) {
        var total = m.count * mult;
        var notes = [];
        if (m.item === "Coal" && total >= 9 && total % 9 === 0) {
          notes.push(fmtNum(total / 9) + " Coal Blocks");
        }
        var stackNote = fmtStacks(total);
        if (stackNote) notes.push(stackNote);
        return {
          item: m.item,
          count: total,
          note: notes.join(" · ")
        };
      });
    }

    function renderSlotContent(cellKey, recipe) {
      if (!cellKey) {
        return '<div class="sf-mc-slot sf-mc-slot--empty" aria-hidden="true"></div>';
      }
      var ing = (recipe.ingredients && recipe.ingredients[cellKey]) || {
        label: cellKey,
        custom: false
      };
      var isSubRecipe = Boolean(recipeMap[cellKey] && cellKey !== recipe.id);
      var tooltipType = ing.custom ? "Custom · PDC-Verified" : "Vanilla Minecraft";
      var visual = ing.texture
        ? renderPixelIcon(ing.texture, ing.label)
        : (function () {
            var v = getVanillaVisual(cellKey, ing.label);
            return (
              '<span class="sf-vanilla-badge sf-tone-' +
              v.tone +
              '" aria-hidden="true">' +
              escapeHtml(v.abbr) +
              "</span>"
            );
          })();

      var slotClass =
        "sf-mc-slot sf-mc-slot--filled" +
        (ing.custom ? " sf-mc-slot--custom" : " sf-mc-slot--vanilla") +
        (isSubRecipe ? " sf-mc-slot--clickable" : "");

      var countBadge =
        state.multiplier > 1
          ? '<span class="sf-mc-slot-count">' + fmtNum(state.multiplier) + "</span>"
          : "";

      var subHint = isSubRecipe
        ? '<span class="sf-mc-tooltip-hint">Click to view recipe</span>'
        : "";

      return (
        '<button type="button" class="' +
        slotClass +
        '"' +
        (isSubRecipe ? ' data-jump-recipe="' + escapeHtml(cellKey) + '"' : "") +
        ' aria-label="' +
        escapeHtml(ing.label + " (" + tooltipType + ")") +
        '">' +
        visual +
        countBadge +
        '<span class="sf-mc-tooltip" role="tooltip">' +
        '<span class="sf-mc-tooltip-name' +
        (ing.custom ? " sf-mc-tooltip-name--custom" : "") +
        '">' +
        escapeHtml(ing.label) +
        "</span>" +
        '<span class="sf-mc-tooltip-meta">Stack: ' +
        fmtNum(state.multiplier) +
        "× · " +
        escapeHtml(tooltipType) +
        "</span>" +
        subHint +
        "</span>" +
        "</button>"
      );
    }

    function render() {
      var filtered = getFilteredRecipes();
      var active = recipeMap[state.selectedId] || filtered[0] || recipes[0];
      if (active) state.selectedId = active.id;

      var tabsHtml = categoryOrder
        .map(function (cat) {
          var count =
            cat === "all"
              ? recipes.length
              : recipes.filter(function (r) { return r.category === cat; }).length;
          var isSelected = state.category === cat;
          return (
            '<button type="button" role="tab" class="sf-tab' +
            (isSelected ? " is-active" : "") +
            '" data-category="' +
            cat +
            '" aria-selected="' +
            (isSelected ? "true" : "false") +
            '">' +
            escapeHtml(CATEGORY_LABELS[cat] || cat) +
            '<span class="sf-tab-count">' +
            count +
            "</span></button>"
          );
        })
        .join("");

      var listHtml = filtered.length
        ? filtered
            .map(function (r) {
              var isSel = active && r.id === active.id;
              return (
                '<button type="button" class="sf-recipe-item' +
                (isSel ? " is-active" : "") +
                '" data-recipe-id="' +
                escapeHtml(r.id) +
                '" aria-pressed="' +
                (isSel ? "true" : "false") +
                '">' +
                '<span class="sf-recipe-item-icon">' +
                renderPixelIcon(r.texture, r.name) +
                "</span>" +
                '<span class="sf-recipe-item-info">' +
                '<span class="sf-recipe-item-name">' +
                escapeHtml(r.name) +
                "</span>" +
                '<span class="sf-recipe-item-cat">' +
                escapeHtml(CATEGORY_LABELS[r.category] || r.category) +
                (r.yield > 1 ? " · ×" + r.yield : "") +
                "</span>" +
                "</span>" +
                "</button>"
              );
            })
            .join("")
        : '<div class="sf-recipe-empty">No recipes match "' + escapeHtml(state.query) + '".</div>';

      var totalYield = (active.yield || 1) * state.multiplier;
      var gridSlotsHtml = (active.grid || [])
        .slice(0, 9)
        .map(function (cell) {
          return renderSlotContent(cell, active);
        })
        .join("");

      var multHtml = [1, 4, 16]
        .map(function (m) {
          var isAct = state.multiplier === m;
          return (
            '<button type="button" class="sf-seg-btn' +
            (isAct ? " is-active" : "") +
            '" data-mult="' +
            m +
            '" aria-pressed="' +
            (isAct ? "true" : "false") +
            '">' +
            m +
            "×</button>"
          );
        })
        .join("");

      var rawItems = formatRawBreakdown(active, state.multiplier);
      var rawHtml = rawItems
        .map(function (rm) {
          return (
            '<li class="sf-raw-item">' +
            '<span class="sf-raw-count">' +
            fmtNum(rm.count) +
            "×</span>" +
            '<span class="sf-raw-name">' +
            escapeHtml(rm.item) +
            "</span>" +
            (rm.note ? '<span class="sf-raw-note">' + escapeHtml(rm.note) + "</span>" : "") +
            "</li>"
          );
        })
        .join("");

      var rawSummaryText = rawItems
        .map(function (rm) {
          return fmtNum(rm.count) + " " + rm.item + (rm.note ? " (" + rm.note + ")" : "");
        })
        .join(" + ");

      var prevSearch = root.querySelector(".sf-search-input");
      var hadFocus = prevSearch && document.activeElement === prevSearch;
      var selStart = hadFocus ? prevSearch.selectionStart : null;
      var selEnd = hadFocus ? prevSearch.selectionEnd : null;

      root.innerHTML =
        '<div class="sf-tool-toolbar">' +
        '<div class="sf-tabs" role="tablist" aria-label="Recipe Categories">' +
        tabsHtml +
        "</div>" +
        '<div class="sf-search-wrap">' +
        '<input type="search" class="sf-search-input" value="' +
        escapeHtml(state.query) +
        '" placeholder="Filter ' +
        recipes.length +
        ' recipes or ingredients..." aria-label="Filter recipes">' +
        "</div>" +
        "</div>" +
        '<div class="sf-workbench-layout">' +
        '<div class="sf-recipe-list" role="listbox" aria-label="Recipes">' +
        listHtml +
        "</div>" +
        '<div class="sf-workbench-stage">' +
        '<div class="sf-workbench-header">' +
        '<div class="sf-workbench-title-group">' +
        '<h3 class="sf-workbench-title">' +
        escapeHtml(active.name) +
        "</h3>" +
        '<div class="sf-badge-row">' +
        '<span class="sf-badge sf-badge--category">' +
        escapeHtml(CATEGORY_LABELS[active.category] || active.category) +
        "</span>" +
        (active.pdcCustom
          ? '<span class="sf-badge sf-badge--pdc">PDC-Verified Custom</span>'
          : "") +
        '<span class="sf-badge sf-badge--yield">Yields ' +
        fmtNum(totalYield) +
        "×</span>" +
        "</div>" +
        "</div>" +
        '<div class="sf-mult-control" role="group" aria-label="Craft quantity multiplier">' +
        '<span class="sf-control-label">Batch</span>' +
        '<div class="sf-seg-group">' +
        multHtml +
        "</div>" +
        "</div>" +
        "</div>" +
        '<p class="sf-workbench-desc">' +
        escapeHtml(active.description || "") +
        "</p>" +
        '<div class="sf-mc-bench" aria-label="3 by 3 crafting grid">' +
        '<div class="sf-mc-grid">' +
        gridSlotsHtml +
        "</div>" +
        '<div class="sf-mc-arrow" aria-hidden="true">' +
        '<svg viewBox="0 0 28 20" width="28" height="20" fill="none">' +
        '<path d="M2 10h20M16 4l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="square"/>' +
        "</svg>" +
        "</div>" +
        '<div class="sf-mc-output-wrap">' +
        '<button type="button" class="sf-mc-slot sf-mc-slot--output sf-mc-slot--custom" aria-label="Output: ' +
        escapeHtml(active.name + " x" + totalYield) +
        '">' +
        renderPixelIcon(active.texture, active.name) +
        (totalYield > 1
          ? '<span class="sf-mc-slot-count">' + fmtNum(totalYield) + "</span>"
          : "") +
        '<span class="sf-mc-tooltip" role="tooltip">' +
        '<span class="sf-mc-tooltip-name sf-mc-tooltip-name--custom">' +
        escapeHtml(active.name) +
        "</span>" +
        '<span class="sf-mc-tooltip-meta">Output: ' +
        fmtNum(totalYield) +
        "× · " +
        (active.pdcCustom ? "Custom · PDC-Verified" : "Vanilla Minecraft") +
        "</span>" +
        "</span>" +
        "</button>" +
        "</div>" +
        "</div>" +
        '<div class="sf-raw-panel">' +
        '<div class="sf-raw-header">' +
        '<span class="sf-raw-title">Raw Base Materials (' +
        state.multiplier +
        "× craft)</span>" +
        '<span class="sf-raw-formula">' +
        escapeHtml(rawSummaryText) +
        "</span>" +
        "</div>" +
        '<ul class="sf-raw-list">' +
        rawHtml +
        "</ul>" +
        "</div>" +
        "</div>" +
        "</div>";

      if (hadFocus) {
        var newSearch = root.querySelector(".sf-search-input");
        if (newSearch) {
          newSearch.focus();
          if (selStart !== null && selEnd !== null) {
            newSearch.setSelectionRange(selStart, selEnd);
          }
        }
      }
    }

    function onClick(e) {
      var tab = e.target.closest("[data-category]");
      if (tab) {
        state.category = tab.getAttribute("data-category");
        var filtered = getFilteredRecipes();
        if (filtered.length && !filtered.some(function (r) { return r.id === state.selectedId; })) {
          state.selectedId = filtered[0].id;
        }
        render();
        return;
      }

      var item = e.target.closest("[data-recipe-id]");
      if (item) {
        state.selectedId = item.getAttribute("data-recipe-id");
        render();
        return;
      }

      var multBtn = e.target.closest("[data-mult]");
      if (multBtn) {
        state.multiplier = parseInt(multBtn.getAttribute("data-mult"), 10) || 1;
        render();
        return;
      }

      var jumpSlot = e.target.closest("[data-jump-recipe]");
      if (jumpSlot) {
        var targetId = jumpSlot.getAttribute("data-jump-recipe");
        if (recipeMap[targetId]) {
          state.category = "all";
          state.query = "";
          state.selectedId = targetId;
          render();
        }
      }
    }

    function onInput(e) {
      if (e.target.classList.contains("sf-search-input")) {
        state.query = e.target.value;
        var filtered = getFilteredRecipes();
        if (filtered.length && !filtered.some(function (r) { return r.id === state.selectedId; })) {
          state.selectedId = filtered[0].id;
        }
        render();
      }
    }

    root.addEventListener("click", onClick);
    root.addEventListener("input", onInput);
    render();

    return {
      selectRecipe: function (recipeId) {
        if (recipeMap[recipeId]) {
          state.category = "all";
          state.query = "";
          state.selectedId = recipeId;
          render();
        }
      },
      destroy: function () {
        root.removeEventListener("click", onClick);
        root.removeEventListener("input", onInput);
        containerEl.innerHTML = "";
      }
    };
  }

  /* --------------------------------------------------------------------------
   * 2. Combat Damage & TTK Calculator (`mountCombatCalc`)
   * -------------------------------------------------------------------------- */

  var ARMOR_PRESETS = [
    { id: "unarmored", label: "Unarmored", defense: 0, toughness: 0, epf: 0, note: "0 Armor" },
    { id: "iron", label: "Full Iron", defense: 15, toughness: 0, epf: 0, note: "15 Armor" },
    { id: "diamond_p4", label: "Diamond Prot IV", defense: 20, toughness: 8, epf: 16, note: "20 Armor · 8 Tough · 16 EPF" },
    { id: "netherite_p4", label: "Netherite Prot IV", defense: 20, toughness: 12, epf: 16, note: "20 Armor · 12 Tough · 16 EPF" }
  ];

  function computeMinecraftDamage(rawPerHit, armor, homeTurfMult, exposedMult) {
    // Vanilla Java/Paper 1.21+ armor formula
    var effectiveDef = Math.max(
      armor.defense / 5,
      armor.defense - (4 * rawPerHit) / (armor.toughness + 8)
    );
    var afterArmor = rawPerHit * (1 - Math.min(20, effectiveDef) / 25);
    // Protection enchantment formula: 4% per EPF, capped at 20 EPF (80%)
    var protReduction = Math.min(20, armor.epf) * 0.04;
    var afterProt = afterArmor * (1 - protReduction);
    // SlopFactions Home Turf DR & Lockpick Exposed multiplier
    return Math.max(0.01, afterProt * homeTurfMult * exposedMult);
  }

  function mountCombatCalc(containerEl, codex) {
    var data = getCodex(codex);
    if (!containerEl || !data || !Array.isArray(data.guns) || !data.guns.length) {
      return containerEl ? renderEmptyError(containerEl, "Guns codex unavailable.") : { destroy: function () {} };
    }

    var guns = data.guns;
    var homeTurfData = (data.raiding && data.raiding.homeTurf) || {
      standardDamageMultiplier: 0.85,
      standardReductionPct: 15,
      coreDamageMultiplier: 0.75,
      coreReductionPct: 25
    };
    var lockpickMethod =
      data.raiding && Array.isArray(data.raiding.methods)
        ? data.raiding.methods.find(function (m) { return m.id === "lockpick"; })
        : null;
    var exposedMultiplier = (lockpickMethod && lockpickMethod.exposedDamageMultiplier) || 2.25;

    var HOME_TURF_MODES = [
      { id: "none", label: "None", mult: 1.0, badge: "0% DR" },
      {
        id: "standard",
        label: "Standard Claim",
        mult: homeTurfData.standardDamageMultiplier || 0.85,
        badge: (homeTurfData.standardReductionPct || 15) + "% DR"
      },
      {
        id: "core",
        label: "Core / Citadel",
        mult: homeTurfData.coreDamageMultiplier || 0.75,
        badge: (homeTurfData.coreReductionPct || 25) + "% DR"
      }
    ];

    var state = {
      gunId: guns[0].id,
      armorId: "diamond_p4",
      homeTurfId: "none",
      exposed: false,
      headshot: false
    };

    var root = document.createElement("section");
    root.className = "sf-tool sf-combat-calc";
    root.setAttribute("aria-label", "Combat Damage and Time-to-Kill Calculator");
    containerEl.innerHTML = "";
    containerEl.appendChild(root);

    function render() {
      var gun = guns.find(function (g) { return g.id === state.gunId; }) || guns[0];
      var armor = ARMOR_PRESETS.find(function (a) { return a.id === state.armorId; }) || ARMOR_PRESETS[0];
      var turf = HOME_TURF_MODES.find(function (t) { return t.id === state.homeTurfId; }) || HOME_TURF_MODES[0];

      var canHeadshot = (gun.headshotMultiplier || 1.0) > 1.0;
      var hsMult = canHeadshot && state.headshot ? gun.headshotMultiplier : 1.0;
      var pellets = gun.pellets || 1;
      var rawPellet = gun.damage * hsMult;
      var rawTotal = rawPellet * pellets;
      var expMult = state.exposed ? exposedMultiplier : 1.0;

      var perPelletDmg = computeMinecraftDamage(rawPellet, armor, turf.mult, expMult);
      var dmgPerShot = perPelletDmg * pellets;
      var targetHp = 20.0;
      var shotsToKill = Math.max(1, Math.ceil(targetHp / dmgPerShot));
      var reloadsNeeded = Math.floor((shotsToKill - 1) / Math.max(1, gun.magSize));
      var fireIntervals = Math.max(0, shotsToKill - 1 - reloadsNeeded);
      var ttkSeconds =
        shotsToKill <= 1
          ? 0
          : fireIntervals * gun.fireDelaySeconds + reloadsNeeded * gun.reloadSeconds;
      var totalReductionPct = (1 - dmgPerShot / rawTotal) * 100;

      var gunCardsHtml = guns
        .map(function (g) {
          var active = g.id === gun.id;
          return (
            '<button type="button" class="sf-option-card' +
            (active ? " is-active" : "") +
            '" data-gun-id="' +
            escapeHtml(g.id) +
            '" aria-pressed="' +
            (active ? "true" : "false") +
            '">' +
            '<span class="sf-option-icon">' +
            renderPixelIcon(g.texture, g.name) +
            "</span>" +
            '<span class="sf-option-text">' +
            '<span class="sf-option-title">' +
            escapeHtml(g.name) +
            "</span>" +
            '<span class="sf-option-sub">' +
            escapeHtml(g.tier) +
            " · " +
            (g.pellets > 1 ? g.pellets + "×" + g.damage : fmtNum(g.damage, 1)) +
            " raw</span>" +
            "</span>" +
            "</button>"
          );
        })
        .join("");

      var armorHtml = ARMOR_PRESETS.map(function (a) {
        var active = a.id === armor.id;
        return (
          '<button type="button" class="sf-seg-btn' +
          (active ? " is-active" : "") +
          '" data-armor-id="' +
          a.id +
          '" aria-pressed="' +
          (active ? "true" : "false") +
          '">' +
          escapeHtml(a.label) +
          "</button>"
        );
      }).join("");

      var turfHtml = HOME_TURF_MODES.map(function (t) {
        var active = t.id === turf.id;
        return (
          '<button type="button" class="sf-seg-btn' +
          (active ? " is-active" : "") +
          '" data-turf-id="' +
          t.id +
          '" aria-pressed="' +
          (active ? "true" : "false") +
          '">' +
          escapeHtml(t.label) +
          ' <span class="sf-seg-meta">' +
          escapeHtml(t.badge) +
          "</span></button>"
        );
      }).join("");

      // HP bar segments showing each shot's chunk of the 20 HP pool
      var visibleShots = Math.min(shotsToKill, 12);
      var pctPerShot = Math.min(100, (dmgPerShot / targetHp) * 100);
      var barSegs = "";
      for (var i = 0; i < visibleShots; i++) {
        var width = Math.min(pctPerShot, Math.max(0, 100 - i * pctPerShot));
        if (width <= 0) break;
        barSegs +=
          '<span class="sf-hp-chunk" style="width:' +
          width.toFixed(2) +
          '%" title="Shot #' +
          (i + 1) +
          ": " +
          fmtNum(dmgPerShot, 2) +
          ' HP"></span>';
      }

      var modifierNotes = [
        "Raw: " + fmtNum(rawTotal, 1) + " HP" + (pellets > 1 ? " (" + pellets + " pellets)" : ""),
        "Armor: " + armor.note,
        "Home Turf: " + turf.mult.toFixed(2) + "×",
        "Exposed: " + (state.exposed ? exposedMultiplier.toFixed(2) + "×" : "Off")
      ];
      if (canHeadshot) {
        modifierNotes.push("Hit: " + (state.headshot ? "Headshot (" + gun.headshotMultiplier + "×)" : "Body (1.0×)"));
      }

      root.innerHTML =
        '<div class="sf-calc-controls">' +
        '<div class="sf-control-block">' +
        '<span class="sf-control-label">Weapon</span>' +
        '<div class="sf-option-grid sf-option-grid--guns">' +
        gunCardsHtml +
        "</div>" +
        "</div>" +
        '<div class="sf-control-row">' +
        '<div class="sf-control-block">' +
        '<span class="sf-control-label">Target Armor</span>' +
        '<div class="sf-seg-group sf-seg-group--wrap">' +
        armorHtml +
        "</div>" +
        "</div>" +
        '<div class="sf-control-block">' +
        '<span class="sf-control-label">Defender Home Turf</span>' +
        '<div class="sf-seg-group sf-seg-group--wrap">' +
        turfHtml +
        "</div>" +
        "</div>" +
        "</div>" +
        '<div class="sf-toggle-row">' +
        '<label class="sf-toggle">' +
        '<input type="checkbox" class="sf-toggle-input" data-toggle="exposed"' +
        (state.exposed ? " checked" : "") +
        ">" +
        '<span class="sf-toggle-label">Exposed (Lockpick ' +
        exposedMultiplier +
        "× damage taken)</span>" +
        "</label>" +
        '<label class="sf-toggle' +
        (!canHeadshot ? " is-disabled" : "") +
        '">' +
        '<input type="checkbox" class="sf-toggle-input" data-toggle="headshot"' +
        (canHeadshot && state.headshot ? " checked" : "") +
        (!canHeadshot ? " disabled" : "") +
        ">" +
        '<span class="sf-toggle-label">Headshots' +
        (canHeadshot ? " (" + gun.headshotMultiplier + "×)" : " (N/A on this weapon)") +
        "</span>" +
        "</label>" +
        "</div>" +
        "</div>" +
        '<div class="sf-kpi-grid">' +
        '<div class="sf-kpi-card sf-kpi-card--accent">' +
        '<span class="sf-kpi-label">Damage / Shot</span>' +
        '<strong class="sf-kpi-value">' +
        fmtNum(dmgPerShot, 2) +
        ' <span class="sf-kpi-unit">HP</span></strong>' +
        '<span class="sf-kpi-sub">' +
        fmtNum(dmgPerShot / 2, 2) +
        " hearts" +
        (pellets > 1 ? " (all " + pellets + " pellets)" : "") +
        "</span>" +
        "</div>" +
        '<div class="sf-kpi-card">' +
        '<span class="sf-kpi-label">Shots to Kill (20 HP)</span>' +
        '<strong class="sf-kpi-value">' +
        fmtNum(shotsToKill) +
        ' <span class="sf-kpi-unit">' +
        (shotsToKill === 1 ? "shot" : "shots") +
        "</span></strong>" +
        '<span class="sf-kpi-sub">Mag size: ' +
        gun.magSize +
        " (" +
        escapeHtml(gun.ammoName) +
        ")</span>" +
        "</div>" +
        '<div class="sf-kpi-card">' +
        '<span class="sf-kpi-label">Reloads Needed</span>' +
        '<strong class="sf-kpi-value">' +
        fmtNum(reloadsNeeded) +
        "</strong>" +
        '<span class="sf-kpi-sub">' +
        fmtNum(gun.reloadSeconds, 1) +
        "s per reload</span>" +
        "</div>" +
        '<div class="sf-kpi-card">' +
        '<span class="sf-kpi-label">Estimated TTK</span>' +
        '<strong class="sf-kpi-value">' +
        (shotsToKill === 1 ? "Instant" : fmtNum(ttkSeconds, 2) + '<span class="sf-kpi-unit">s</span>') +
        "</strong>" +
        '<span class="sf-kpi-sub">Cycle: ' +
        fmtNum(gun.fireDelaySeconds, 2) +
        "s · Range: " +
        gun.range +
        "b</span>" +
        "</div>" +
        "</div>" +
        '<div class="sf-hp-meter-wrap">' +
        '<div class="sf-hp-meter-header">' +
        "<span>20.0 HP Target Breakdown</span>" +
        '<span>' +
        (totalReductionPct >= 0
          ? fmtNum(totalReductionPct, 1) + "% net mitigation"
          : "+" + fmtNum(Math.abs(totalReductionPct), 1) + "% net amplification") +
        "</span>" +
        "</div>" +
        '<div class="sf-hp-meter" role="img" aria-label="' +
        shotsToKill +
        ' shots to deplete 20 HP">' +
        barSegs +
        "</div>" +
        '<div class="sf-formula-strip">' +
        modifierNotes
          .map(function (n) {
            return '<span class="sf-formula-chip">' + escapeHtml(n) + "</span>";
          })
          .join("") +
        "</div>" +
        "</div>";
    }

    function onClick(e) {
      var gunBtn = e.target.closest("[data-gun-id]");
      if (gunBtn) {
        state.gunId = gunBtn.getAttribute("data-gun-id");
        render();
        return;
      }
      var armorBtn = e.target.closest("[data-armor-id]");
      if (armorBtn) {
        state.armorId = armorBtn.getAttribute("data-armor-id");
        render();
        return;
      }
      var turfBtn = e.target.closest("[data-turf-id]");
      if (turfBtn) {
        state.homeTurfId = turfBtn.getAttribute("data-turf-id");
        render();
      }
    }

    function onChange(e) {
      var toggle = e.target.getAttribute("data-toggle");
      if (toggle === "exposed") {
        state.exposed = e.target.checked;
        render();
      } else if (toggle === "headshot") {
        state.headshot = e.target.checked;
        render();
      }
    }

    root.addEventListener("click", onClick);
    root.addEventListener("change", onChange);
    render();

    return {
      destroy: function () {
        root.removeEventListener("click", onClick);
        root.removeEventListener("change", onChange);
        containerEl.innerHTML = "";
      }
    };
  }

  /* --------------------------------------------------------------------------
   * 3. Vehicle Fuel & Coal Trip Planner (`mountFuelCalc`)
   * -------------------------------------------------------------------------- */

  function mountFuelCalc(containerEl, codex) {
    var data = getCodex(codex);
    if (
      !containerEl ||
      !data ||
      !data.vehicles ||
      !Array.isArray(data.vehicles.items) ||
      !data.vehicles.items.length
    ) {
      return containerEl ? renderEmptyError(containerEl, "Vehicles codex unavailable.") : { destroy: function () {} };
    }

    var vehicles = data.vehicles.items;
    var chain = data.vehicles.fuelChain || {
      coalPerBlock: 9,
      blocksPerRefinedCoal: 9,
      coalPerRefinedCoal: 81,
      refinedCoalPerGasCan: 4,
      coalBlocksPerGasCan: 36,
      coalPerGasCan: 324,
      ironIngotsPerGasCan: 4,
      bucketsPerGasCan: 1,
      fuelPerGasCan: 60.0
    };
    var borderRadius = (data.meta && data.meta.worldBorderRadius) || 6000;

    var state = {
      vehicleId: vehicles[0].id,
      minutes: 10
    };

    var root = document.createElement("section");
    root.className = "sf-tool sf-fuel-calc";
    root.setAttribute("aria-label", "Vehicle Fuel and Coal Trip Planner");
    containerEl.innerHTML = "";
    containerEl.appendChild(root);

    function buildShell() {
      var vehicleBtnsHtml = vehicles
        .map(function (item) {
          var active = item.id === state.vehicleId;
          return (
            '<button type="button" class="sf-option-card' +
            (active ? " is-active" : "") +
            '" data-vehicle-id="' +
            escapeHtml(item.id) +
            '" aria-pressed="' +
            (active ? "true" : "false") +
            '">' +
            '<span class="sf-option-icon">' +
            renderPixelIcon(item.keyTexturePath || item.texturePath, item.name) +
            "</span>" +
            '<span class="sf-option-text">' +
            '<span class="sf-option-title">' +
            escapeHtml(item.name) +
            "</span>" +
            '<span class="sf-option-sub">' +
            fmtNum(item.fuelBurnPerSecond, 2) +
            " fuel/s · " +
            fmtNum(item.speedBlocksPerSec, 1) +
            " b/s · " +
            item.maxFuel +
            " tank</span>" +
            "</span>" +
            "</button>"
          );
        })
        .join("");

      var presetsHtml = [5, 15, 30, 60]
        .map(function (m) {
          var active = state.minutes === m;
          return (
            '<button type="button" class="sf-seg-btn' +
            (active ? " is-active" : "") +
            '" data-minutes="' +
            m +
            '" aria-pressed="' +
            (active ? "true" : "false") +
            '">' +
            m +
            "m</button>"
          );
        })
        .join("");

      root.innerHTML =
        '<div class="sf-calc-controls">' +
        '<div class="sf-control-block">' +
        '<span class="sf-control-label">Vehicle</span>' +
        '<div class="sf-option-grid sf-option-grid--two">' +
        vehicleBtnsHtml +
        "</div>" +
        "</div>" +
        '<div class="sf-slider-block">' +
        '<div class="sf-slider-header">' +
        '<label class="sf-control-label" for="sf-fuel-minutes">Continuous <span data-role="mode-verb">driving</span> time</label>' +
        '<div class="sf-slider-right">' +
        '<strong class="sf-slider-readout" data-role="minutes-readout">' +
        state.minutes +
        " min</strong>" +
        '<div class="sf-seg-group">' +
        presetsHtml +
        "</div>" +
        "</div>" +
        "</div>" +
        '<input id="sf-fuel-minutes" type="range" class="sf-range" min="1" max="60" step="1" value="' +
        state.minutes +
        '" aria-label="Trip duration in minutes">' +
        '<div class="sf-range-scale"><span>1 min</span><span>15 min</span><span>30 min</span><span>45 min</span><span>60 min</span></div>' +
        "</div>" +
        "</div>" +
        '<div class="sf-fuel-output" data-role="fuel-output"></div>';
    }

    function updateOutputs() {
      var v = vehicles.find(function (item) { return item.id === state.vehicleId; }) || vehicles[0];
      var seconds = state.minutes * 60;
      var fuelBurned = seconds * v.fuelBurnPerSecond;
      var exactCans = fuelBurned / chain.fuelPerGasCan;
      var gasCans = Math.ceil(exactCans);
      var refinedCoal = gasCans * chain.refinedCoalPerGasCan;
      var coalBlocks = gasCans * chain.coalBlocksPerGasCan;
      var rawCoal = gasCans * chain.coalPerGasCan;
      var ironIngots = gasCans * chain.ironIngotsPerGasCan;
      var buckets = gasCans * chain.bucketsPerGasCan;
      var maxRangeBlocks = Math.round(seconds * v.speedBlocksPerSec);
      var tankSeconds = v.maxFuel / v.fuelBurnPerSecond;
      var fullTanks = fuelBurned / v.maxFuel;

      var modeVerb = v.id === "airplane" ? "flying" : "driving";
      var rawCoalStacks = fmtStacks(rawCoal);
      var coalBlockStacks = fmtStacks(coalBlocks);

      var verbEl = root.querySelector('[data-role="mode-verb"]');
      if (verbEl) verbEl.textContent = modeVerb;
      var readoutEl = root.querySelector('[data-role="minutes-readout"]');
      if (readoutEl) readoutEl.textContent = state.minutes + " min";
      var sliderEl = root.querySelector("#sf-fuel-minutes");
      if (sliderEl && String(sliderEl.value) !== String(state.minutes)) {
        sliderEl.value = String(state.minutes);
      }

      Array.prototype.forEach.call(root.querySelectorAll("[data-vehicle-id]"), function (btn) {
        var active = btn.getAttribute("data-vehicle-id") === v.id;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
      Array.prototype.forEach.call(root.querySelectorAll("[data-minutes]"), function (btn) {
        var active = parseInt(btn.getAttribute("data-minutes"), 10) === state.minutes;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      var outEl = root.querySelector('[data-role="fuel-output"]');
      if (!outEl) return;

      outEl.innerHTML =
        '<div class="sf-kpi-grid sf-kpi-grid--fuel">' +
        '<div class="sf-kpi-card sf-kpi-card--accent">' +
        '<span class="sf-kpi-label">Fuel Burned</span>' +
        '<strong class="sf-kpi-value">' +
        fmtNum(fuelBurned, 1) +
        "</strong>" +
        '<span class="sf-kpi-sub">' +
        fmtNum(fullTanks, 2) +
        "× full tank (" +
        fmtDuration(tankSeconds) +
        "/tank)</span>" +
        "</div>" +
        '<div class="sf-kpi-card">' +
        '<span class="sf-kpi-label">Slop Gas Cans</span>' +
        '<strong class="sf-kpi-value">' +
        fmtNum(gasCans) +
        "</strong>" +
        '<span class="sf-kpi-sub">' +
        fmtNum(exactCans, 2) +
        " exact (+" +
        chain.fuelPerGasCan +
        " fuel/can)</span>" +
        "</div>" +
        '<div class="sf-kpi-card">' +
        '<span class="sf-kpi-label">Refined Coal</span>' +
        '<strong class="sf-kpi-value">' +
        fmtNum(refinedCoal) +
        "</strong>" +
        '<span class="sf-kpi-sub">' +
        chain.refinedCoalPerGasCan +
        " per Gas Can</span>" +
        "</div>" +
        '<div class="sf-kpi-card">' +
        '<span class="sf-kpi-label">Coal Blocks</span>' +
        '<strong class="sf-kpi-value">' +
        fmtNum(coalBlocks) +
        "</strong>" +
        '<span class="sf-kpi-sub">' +
        (coalBlockStacks || chain.coalBlocksPerGasCan + " per Gas Can") +
        "</span>" +
        "</div>" +
        '<div class="sf-kpi-card">' +
        '<span class="sf-kpi-label">Raw Coal Ore</span>' +
        '<strong class="sf-kpi-value">' +
        fmtNum(rawCoal) +
        "</strong>" +
        '<span class="sf-kpi-sub">' +
        (rawCoalStacks || "324 per Gas Can") +
        "</span>" +
        "</div>" +
        '<div class="sf-kpi-card">' +
        '<span class="sf-kpi-label">Est. Max Range</span>' +
        '<strong class="sf-kpi-value">' +
        fmtNum(maxRangeBlocks) +
        ' <span class="sf-kpi-unit">blocks</span></strong>' +
        '<span class="sf-kpi-sub">' +
        fmtNum((maxRangeBlocks / (borderRadius * 2)) * 100, 1) +
        "% of full map span</span>" +
        "</div>" +
        "</div>" +
        '<div class="sf-formula-strip">' +
        '<span class="sf-formula-chip">Extra crafting mats: ' +
        fmtNum(ironIngots) +
        " Iron Ingots + " +
        fmtNum(buckets) +
        " Buckets</span>" +
        '<span class="sf-formula-chip">Chain: 324 Coal → 36 Coal Blocks → 4 Refined Coal → 1 Gas Can (+60 fuel)</span>' +
        "</div>";
    }

    function onClick(e) {
      var vBtn = e.target.closest("[data-vehicle-id]");
      if (vBtn) {
        state.vehicleId = vBtn.getAttribute("data-vehicle-id");
        updateOutputs();
        return;
      }
      var mBtn = e.target.closest("[data-minutes]");
      if (mBtn) {
        state.minutes = parseInt(mBtn.getAttribute("data-minutes"), 10) || 10;
        updateOutputs();
      }
    }

    function onInput(e) {
      if (e.target.id === "sf-fuel-minutes") {
        state.minutes = Math.max(1, Math.min(60, parseInt(e.target.value, 10) || 1));
        updateOutputs();
      }
    }

    root.addEventListener("click", onClick);
    root.addEventListener("input", onInput);
    buildShell();
    updateOutputs();

    return {
      destroy: function () {
        root.removeEventListener("click", onClick);
        root.removeEventListener("input", onInput);
        containerEl.innerHTML = "";
      }
    };
  }

  /* --------------------------------------------------------------------------
   * 4. Raid Method Comparator (`mountRaidCalc`)
   * -------------------------------------------------------------------------- */

  var RAID_TARGETS = [
    { id: "oak", label: "Oak / Wood", standardHp: 15, coreHp: 30, isContainer: false },
    { id: "stone", label: "Stone Bricks", standardHp: 20, coreHp: 40, isContainer: false },
    { id: "obsidian", label: "Obsidian", standardHp: 45, coreHp: 90, isContainer: false },
    { id: "chest", label: "Chest / Barrel", standardHp: 10, coreHp: 20, isContainer: true }
  ];

  var DEFENDER_STATES = [
    { id: "online", label: "Defender Online" },
    { id: "grace", label: "Offline (< 20m Grace)" },
    { id: "offline", label: "Offline (> 20m Immune)" }
  ];

  function mountRaidCalc(containerEl, codex) {
    var data = getCodex(codex);
    if (
      !containerEl ||
      !data ||
      !data.raiding ||
      !Array.isArray(data.raiding.methods) ||
      !data.raiding.methods.length
    ) {
      return containerEl ? renderEmptyError(containerEl, "Raiding codex unavailable.") : { destroy: function () {} };
    }

    var methods = data.raiding.methods;
    var recipeMap = Object.create(null);
    (data.recipes || []).forEach(function (r) {
      recipeMap[r.id] = r;
    });

    var state = {
      targetId: "obsidian",
      coreClaim: false,
      defenderStatus: "online"
    };

    var root = document.createElement("section");
    root.className = "sf-tool sf-raid-calc";
    root.setAttribute("aria-label", "Raid Method Comparator");
    containerEl.innerHTML = "";
    containerEl.appendChild(root);

    function formatCost(recipeId) {
      var recipe = recipeMap[recipeId];
      if (!recipe || !recipe.rawMaterials) return "—";
      return recipe.rawMaterials
        .filter(function (m) { return m.item.indexOf("(alt)") === -1; })
        .map(function (m) { return fmtNum(m.count) + " " + m.item; })
        .join(", ");
    }

    function evaluateMethod(method, target, hp, defenderStatus) {
      if (defenderStatus === "offline") {
        return {
          viable: false,
          recommended: false,
          statusLabel: "Blocked · Offline Immune",
          breachMetric: "0% — Offline bases are 100% untouchable past 20m grace.",
          costSummary: formatCost(method.recipeId)
        };
      }

      if (method.id === "siege_banner") {
        var mult = method.damageMultiplier || 4.0;
        var regularTntHits = Math.ceil(hp / mult);
        var breachCharges = Math.ceil(hp / (28 * mult));
        return {
          viable: true,
          recommended: hp >= 40,
          statusLabel: "Viable · 4.0× Siege",
          breachMetric:
            fmtDuration(method.warmupSeconds || 120) +
            " warmup, then " +
            regularTntHits +
            " regular TNT or " +
            breachCharges +
            " Breach TNT (regen paused 30m)",
          costSummary: formatCost(method.recipeId) + " (+ explosives)"
        };
      }

      if (method.id === "lockpick") {
        if (defenderStatus === "grace") {
          return {
            viable: false,
            recommended: false,
            statusLabel: "Blocked · Needs Online Defender",
            breachMetric: "Lockpicks require a defender to be currently online (disabled during 20m logout grace).",
            costSummary: formatCost(method.recipeId) + " (unbreakable)"
          };
        }
        var channelSec = target.isContainer
          ? method.containerChannelSeconds || 35
          : method.wallChannelSeconds || 60;
        return {
          viable: true,
          recommended: target.isContainer,
          statusLabel: "Viable · Silent Channel",
          breachMetric:
            channelSec +
            "s silent channel (" +
            (method.unlockDurationSeconds || 15) +
            "s unlock window) · 2.25× Exposed while channeling",
          costSummary: formatCost(method.recipeId) + " (unbreakable)"
        };
      }

      if (method.id === "thermite_paste") {
        if (target.isContainer) {
          return {
            viable: false,
            recommended: false,
            statusLabel: "Blocked · No Containers",
            breachMetric: "Thermite Paste melts wall blocks only and cannot target chests, barrels, or shulkers.",
            costSummary: formatCost(method.recipeId) + " (per block)"
          };
        }
        return {
          viable: true,
          recommended: hp <= 30 && defenderStatus === "online",
          statusLabel: "Viable · Silent Melt",
          breachMetric:
            (method.meltSeconds || 45) +
            "s silent melt for 1 block (bypasses " +
            hp +
            " HP durability; water extinguishes)",
          costSummary: formatCost(method.recipeId) + " (consumed per block)"
        };
      }

      if (method.id === "breach_tnt") {
        var dmg = method.wallDamageHp || 28;
        var charges = Math.ceil(hp / dmg);
        return {
          viable: true,
          recommended: !target.isContainer && hp <= 45 && defenderStatus === "grace",
          statusLabel: "Viable · " + charges + (charges === 1 ? " Charge" : " Charges"),
          breachMetric:
            charges +
            "× Breach TNT (" +
            dmg +
            " HP/charge, " +
            (method.fuseSeconds || 8) +
            "s fuse) · suppresses regen 5m in 5b radius",
          costSummary: formatCost(method.recipeId) + (charges > 1 ? " (×" + charges + ")" : "")
        };
      }

      return {
        viable: true,
        recommended: false,
        statusLabel: "Viable",
        breachMetric: method.bestFor || "",
        costSummary: formatCost(method.recipeId)
      };
    }

    function render() {
      var target = RAID_TARGETS.find(function (t) { return t.id === state.targetId; }) || RAID_TARGETS[0];
      var hp = state.coreClaim ? target.coreHp : target.standardHp;

      var targetBtnsHtml = RAID_TARGETS.map(function (t) {
        var active = t.id === target.id;
        var tHp = state.coreClaim ? t.coreHp : t.standardHp;
        return (
          '<button type="button" class="sf-seg-btn' +
          (active ? " is-active" : "") +
          '" data-target-id="' +
          t.id +
          '" aria-pressed="' +
          (active ? "true" : "false") +
          '">' +
          escapeHtml(t.label) +
          ' <span class="sf-seg-meta">' +
          tHp +
          " HP</span></button>"
        );
      }).join("");

      var defenderBtnsHtml = DEFENDER_STATES.map(function (d) {
        var active = d.id === state.defenderStatus;
        return (
          '<button type="button" class="sf-seg-btn' +
          (active ? " is-active" : "") +
          '" data-defender-status="' +
          d.id +
          '" aria-pressed="' +
          (active ? "true" : "false") +
          '">' +
          escapeHtml(d.label) +
          "</button>"
        );
      }).join("");

      var offlineBanner =
        state.defenderStatus === "offline"
          ? '<div class="sf-alert sf-alert--safe">' +
            "<strong>Offline Immunity Active:</strong> " +
            escapeHtml(
              (data.raiding.offlineImmunity && data.raiding.offlineImmunity.summary) ||
                "Offline bases past the 20-minute logout grace window are 100% untouchable."
            ) +
            "</div>"
          : "";

      var cardsHtml = methods
        .map(function (m) {
          var evalRes = evaluateMethod(m, target, hp, state.defenderStatus);
          var cardClass =
            "sf-raid-card" +
            (!evalRes.viable ? " is-blocked" : "") +
            (evalRes.recommended ? " is-recommended" : "");
          return (
            '<article class="' +
            cardClass +
            '">' +
            '<div class="sf-raid-card-head">' +
            '<div class="sf-raid-card-title-wrap">' +
            '<span class="sf-raid-card-icon">' +
            renderPixelIcon(m.texture, m.name) +
            "</span>" +
            "<div>" +
            '<h4 class="sf-raid-card-title">' +
            escapeHtml(m.name) +
            "</h4>" +
            '<span class="sf-raid-card-style">' +
            escapeHtml(m.style) +
            "</span>" +
            "</div>" +
            "</div>" +
            '<div class="sf-raid-card-badges">' +
            (evalRes.recommended
              ? '<span class="sf-badge sf-badge--recommended">Recommended</span>'
              : "") +
            '<span class="sf-badge ' +
            (evalRes.viable ? "sf-badge--viable" : "sf-badge--blocked") +
            '">' +
            escapeHtml(evalRes.statusLabel) +
            "</span>" +
            "</div>" +
            "</div>" +
            '<dl class="sf-raid-dl">' +
            '<div class="sf-raid-dl-row">' +
            "<dt>Effectiveness vs " +
            escapeHtml(target.label) +
            " (" +
            hp +
            " HP)</dt>" +
            "<dd>" +
            escapeHtml(evalRes.breachMetric) +
            "</dd>" +
            "</div>" +
            '<div class="sf-raid-dl-row">' +
            "<dt>Noise / Alert</dt>" +
            "<dd>" +
            escapeHtml(m.noiseAlert) +
            "</dd>" +
            "</div>" +
            '<div class="sf-raid-dl-row">' +
            "<dt>Risk Penalty</dt>" +
            "<dd>" +
            escapeHtml(m.riskPenalty) +
            "</dd>" +
            "</div>" +
            '<div class="sf-raid-dl-row">' +
            "<dt>Resource Cost</dt>" +
            '<dd class="sf-mono">' +
            escapeHtml(evalRes.costSummary) +
            "</dd>" +
            "</div>" +
            "</dl>" +
            "</article>"
          );
        })
        .join("");

      root.innerHTML =
        '<div class="sf-calc-controls">' +
        '<div class="sf-control-row">' +
        '<div class="sf-control-block">' +
        '<span class="sf-control-label">Target Block</span>' +
        '<div class="sf-seg-group sf-seg-group--wrap">' +
        targetBtnsHtml +
        "</div>" +
        "</div>" +
        '<div class="sf-control-block">' +
        '<span class="sf-control-label">Defender Status</span>' +
        '<div class="sf-seg-group sf-seg-group--wrap">' +
        defenderBtnsHtml +
        "</div>" +
        "</div>" +
        "</div>" +
        '<div class="sf-toggle-row">' +
        '<label class="sf-toggle">' +
        '<input type="checkbox" class="sf-toggle-input" data-toggle="core"' +
        (state.coreClaim ? " checked" : "") +
        ">" +
        '<span class="sf-toggle-label">Core / Citadel Claim (2× Block Durability: ' +
        target.coreHp +
        " HP)</span>" +
        "</label>" +
        "</div>" +
        "</div>" +
        offlineBanner +
        '<div class="sf-raid-grid">' +
        cardsHtml +
        "</div>";
    }

    function onClick(e) {
      var tBtn = e.target.closest("[data-target-id]");
      if (tBtn) {
        state.targetId = tBtn.getAttribute("data-target-id");
        render();
        return;
      }
      var dBtn = e.target.closest("[data-defender-status]");
      if (dBtn) {
        state.defenderStatus = dBtn.getAttribute("data-defender-status");
        render();
      }
    }

    function onChange(e) {
      if (e.target.getAttribute("data-toggle") === "core") {
        state.coreClaim = e.target.checked;
        render();
      }
    }

    root.addEventListener("click", onClick);
    root.addEventListener("change", onChange);
    render();

    return {
      destroy: function () {
        root.removeEventListener("click", onClick);
        root.removeEventListener("change", onChange);
        containerEl.innerHTML = "";
      }
    };
  }

  /* --------------------------------------------------------------------------
   * Public Export
   * -------------------------------------------------------------------------- */

  global.SlopTools = {
    mountWorkbench: mountWorkbench,
    mountCombatCalc: mountCombatCalc,
    mountFuelCalc: mountFuelCalc,
    mountRaidCalc: mountRaidCalc
  };
})(window);
