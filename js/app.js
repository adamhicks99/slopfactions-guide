/**
 * SlopFactions Codex — Application Shell, Hash Router, Global Search & Page Renderers
 * Zero dependencies; consumes window.SLOP_CODEX, window.SlopViewer3D, and window.SlopTools.
 */
(function () {
  'use strict';

  var CODEX = window.SLOP_CODEX || {};

  var ROUTES = [
    { id: 'overview', title: 'Overview', group: 'Start Here' },
    { id: 'crafting', title: 'Crafting Workbench', group: 'Start Here' },
    { id: 'raiding', title: 'Raiding & Sieges', group: 'Core Systems' },
    { id: 'claims', title: 'Claims & Defense', group: 'Core Systems' },
    { id: 'economy', title: 'Economy & Contracts', group: 'Core Systems' },
    { id: 'arsenal', title: 'Arsenal & Guns', group: 'Gear & Vehicles' },
    { id: 'vehicles', title: 'Vehicles & Fuel', group: 'Gear & Vehicles' },
    { id: 'dinos', title: 'Dinosaurs', group: 'Gear & Vehicles' },
    { id: 'mobs', title: 'Tank Mobs', group: 'Gear & Vehicles' },
    { id: 'commands', title: 'Commands', group: 'Reference' }
  ];

  var activeCleanups = [];
  var tocObserver = null;
  var searchIndex = [];
  var searchSelectedIdx = 0;
  var currentSearchMatches = [];

  /* ========================================================================
     Utilities
     ======================================================================== */
  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    var region = document.getElementById('toast-region');
    if (!region) return;
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    region.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('Copied: ' + text);
      }).catch(function () {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Copied: ' + text);
    } catch (_) {
      showToast('Copy failed');
    }
    document.body.removeChild(ta);
  }

  function parseHash() {
    var raw = window.location.hash || '#/overview';
    var cleaned = raw.replace(/^#\/?/, '');
    var parts = cleaned.split('?');
    var routeId = (parts[0] || 'overview').toLowerCase();
    var params = {};
    if (parts[1]) {
      parts[1].split('&').forEach(function (pair) {
        var kv = pair.split('=');
        if (kv[0]) {
          params[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
        }
      });
    }
    var valid = ROUTES.some(function (r) { return r.id === routeId; });
    return { route: valid ? routeId : 'overview', params: params };
  }

  function navigateTo(route, params) {
    var hash = '#/' + route;
    if (params) {
      var qs = Object.keys(params)
        .filter(function (k) { return params[k] !== undefined && params[k] !== ''; })
        .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); })
        .join('&');
      if (qs) hash += '?' + qs;
    }
    if (window.location.hash === hash) {
      renderCurrentRoute();
    } else {
      window.location.hash = hash;
    }
  }

  function cleanupPage() {
    while (activeCleanups.length) {
      var fn = activeCleanups.pop();
      try { fn(); } catch (_) {}
    }
    if (tocObserver) {
      tocObserver.disconnect();
      tocObserver = null;
    }
  }

  function fmtNum(n) {
    return Number(n).toLocaleString('en-US');
  }

  /* ========================================================================
     Theme Toggle (Obsidian Slate <-> Warm Parchment)
     ======================================================================== */
  function syncThemeLabel() {
    var theme = document.documentElement.getAttribute('data-theme') || 'dark';
    var label = document.querySelector('#sidebar-theme-btn .theme-label');
    if (label) {
      label.textContent = theme === 'dark' ? 'Parchment' : 'Obsidian';
    }
  }

  function toggleTheme() {
    var current = document.documentElement.getAttribute('data-theme') || 'dark';
    var next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('slopfactions-theme', next);
    } catch (_) {}
    syncThemeLabel();
  }

  /* ========================================================================
     Mobile Sidebar Drawer
     ======================================================================== */
  function setSidebarOpen(open) {
    var sidebar = document.getElementById('sidebar');
    var backdrop = document.getElementById('sidebar-backdrop');
    var menuBtn = document.getElementById('mobile-menu-btn');
    if (!sidebar || !backdrop) return;
    sidebar.classList.toggle('is-open', open);
    backdrop.hidden = !open;
    if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  /* ========================================================================
     Right-Hand Table of Contents + Scroll Spy
     ======================================================================== */
  function buildTOC(articleEl) {
    var tocList = document.getElementById('toc-list');
    if (!tocList) return;
    tocList.innerHTML = '';

    var headings = articleEl.querySelectorAll('h2[id], h3[id]');
    if (!headings.length) return;

    var linkMap = {};
    headings.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.className = 'toc-link' + (h.tagName === 'H3' ? ' toc-link--sub' : '');
      a.href = '#' + h.id;
      a.textContent = h.textContent;
      a.addEventListener('click', function (e) {
        e.preventDefault();
        h.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      li.appendChild(a);
      tocList.appendChild(li);
      linkMap[h.id] = a;
    });

    function setActive(id) {
      Object.keys(linkMap).forEach(function (key) {
        linkMap[key].classList.toggle('is-active', key === id);
      });
    }

    if (headings[0]) setActive(headings[0].id);

    if ('IntersectionObserver' in window) {
      tocObserver = new IntersectionObserver(function (entries) {
        var visible = entries.filter(function (en) { return en.isIntersecting; });
        if (visible.length) {
          setActive(visible[0].target.id);
        }
      }, { rootMargin: '-12% 0px -72% 0px', threshold: 0 });
      headings.forEach(function (h) { tocObserver.observe(h); });
    }
  }

  /* ========================================================================
     Page Pagination Footer
     ======================================================================== */
  function renderPager(routeId) {
    var pager = document.getElementById('doc-pager');
    if (!pager) return;
    var idx = ROUTES.findIndex(function (r) { return r.id === routeId; });
    var prev = idx > 0 ? ROUTES[idx - 1] : null;
    var next = idx >= 0 && idx < ROUTES.length - 1 ? ROUTES[idx + 1] : null;

    var html = '';
    if (prev) {
      html += '<a class="pager-link" href="#/' + prev.id + '">'
        + '<span class="pager-dir">&larr; Previous</span>'
        + '<span class="pager-title">' + esc(prev.title) + '</span>'
        + '</a>';
    }
    if (next) {
      html += '<a class="pager-link pager-link--next" href="#/' + next.id + '">'
        + '<span class="pager-dir">Next &rarr;</span>'
        + '<span class="pager-title">' + esc(next.title) + '</span>'
        + '</a>';
    }
    pager.innerHTML = html;
  }

  /* ========================================================================
     Global Search Index & Modal (Cmd+K / /)
     ======================================================================== */
  function buildSearchIndex() {
    var list = [];

    ROUTES.forEach(function (r) {
      list.push({
        title: r.title,
        sub: r.group + ' section',
        cat: 'Page',
        route: r.id,
        keywords: (r.title + ' ' + r.group).toLowerCase()
      });
    });

    if (CODEX.spawnCitadel) {
      var sc = CODEX.spawnCitadel;
      list.push({
        title: 'Grand Spawn Citadel ' + (sc.coordinates || '(0, 0)'),
        sub: (sc.safezoneRadius || 500) + 'b SafeZone · Lv.30 Enchanting · Pre-Fueled Brewing · Airfield · Cardinal Viaducts',
        cat: 'Spawn',
        route: 'overview',
        keywords: ('grand spawn citadel safezone 0 0 sanctuary uneditable lv.30 enchanting altar brewing stand alchemist blaze powder great forge anvil smithing airfield runway bush plane tavern koi lagoon nether bastion portal viaduct water cliff drop bubble elevator').toLowerCase()
      });
      list.push({
        title: '1-Player Sleep',
        sub: sc.sleepSummary || '1 sleeping player skips night and thunderstorms to dawn.',
        cat: 'Rule',
        route: 'overview',
        keywords: '1-player one player sleep bed dawn night skip thunderstorm overworld'
      });
    }

    (CODEX.recipes || []).forEach(function (rec) {
      list.push({
        title: rec.name,
        sub: rec.description,
        cat: 'Recipe',
        icon: rec.texture,
        route: 'crafting',
        params: { recipe: rec.id },
        keywords: (rec.name + ' ' + rec.category + ' ' + rec.description + ' ' + rec.id).toLowerCase()
      });
    });

    (CODEX.guns || []).forEach(function (g) {
      list.push({
        title: g.name,
        sub: g.tier + ' · ' + g.damage + ' dmg · ' + g.ammoName,
        cat: 'Gun',
        icon: g.texture,
        route: 'arsenal',
        keywords: (g.name + ' ' + g.tier + ' ' + g.ammoName + ' ' + (g.traits || []).join(' ')).toLowerCase()
      });
    });

    ((CODEX.vehicles && CODEX.vehicles.items) || []).forEach(function (v) {
      list.push({
        title: v.name,
        sub: v.role + ' · ' + v.hp + ' HP · ' + v.speedBlocksPerSec + ' b/s',
        cat: 'Vehicle',
        icon: v.keyTexturePath || v.texturePath,
        route: 'vehicles',
        params: { item: v.id },
        keywords: (v.name + ' ' + v.role + ' ' + (v.traits || []).join(' ') + ' fuel gas coal').toLowerCase()
      });
    });

    (CODEX.dinos || []).forEach(function (d) {
      list.push({
        title: d.name + ' (' + d.species + ')',
        sub: d.hp + ' HP · ' + d.abilityName + ' · Tame: ' + d.tameItemName,
        cat: 'Dino',
        icon: d.texturePath,
        route: 'dinos',
        params: { item: d.id },
        keywords: (d.name + ' ' + d.species + ' ' + d.abilityName + ' ' + d.tameItemName).toLowerCase()
      });
    });

    ((CODEX.mobs && CODEX.mobs.list) || []).forEach(function (m) {
      list.push({
        title: m.name,
        sub: m.hp + ' HP · ' + m.attackDamage + ' dmg · ' + m.spawnWorld,
        cat: 'Mob',
        route: 'mobs',
        params: { item: m.id },
        keywords: (m.name + ' ' + m.baseEntity + ' ' + m.spawnWorld + ' ' + (m.drops || []).join(' ') + ' ' + (m.rareDrops || []).join(' ')).toLowerCase()
      });
    });

    ((CODEX.raiding && CODEX.raiding.methods) || []).forEach(function (rm) {
      list.push({
        title: rm.name,
        sub: rm.style + ' · ' + rm.bestFor,
        cat: 'Raiding',
        icon: rm.texture,
        route: 'raiding',
        keywords: (rm.name + ' ' + rm.style + ' ' + rm.bestFor + ' ' + rm.riskPenalty).toLowerCase()
      });
    });

    (CODEX.commands || []).forEach(function (grp) {
      (grp.items || []).forEach(function (c) {
        list.push({
          title: c.cmd,
          sub: c.desc,
          cat: 'Command',
          route: 'commands',
          params: { q: c.cmd },
          keywords: (c.cmd + ' ' + c.desc + ' ' + grp.category).toLowerCase()
        });
      });
    });

    searchIndex = list;
  }

  function openSearchModal() {
    var modal = document.getElementById('search-modal');
    var input = document.getElementById('search-input');
    if (!modal || !input) return;
    modal.hidden = false;
    input.value = '';
    searchSelectedIdx = 0;
    renderSearchResults('');
    setTimeout(function () { input.focus(); }, 10);
  }

  function closeSearchModal() {
    var modal = document.getElementById('search-modal');
    if (modal) modal.hidden = true;
  }

  function renderSearchResults(query) {
    var container = document.getElementById('search-results');
    if (!container) return;
    var q = (query || '').trim().toLowerCase();
    var terms = q ? q.split(/\s+/) : [];

    var matches;
    if (!terms.length) {
      matches = searchIndex.slice(0, 12);
    } else {
      matches = searchIndex.filter(function (entry) {
        return terms.every(function (t) { return entry.keywords.indexOf(t) !== -1; });
      }).slice(0, 20);
    }

    currentSearchMatches = matches;
    if (searchSelectedIdx >= matches.length) searchSelectedIdx = 0;

    if (!matches.length) {
      container.innerHTML = '<div class="search-empty">No matching codex entries for "' + esc(query) + '".</div>';
      return;
    }

    container.innerHTML = matches.map(function (m, idx) {
      var iconHtml = m.icon
        ? '<img src="' + esc(m.icon) + '" alt="" class="pixel-art">'
        : esc(m.cat.slice(0, 2).toUpperCase());
      return '<button type="button" class="search-item' + (idx === searchSelectedIdx ? ' is-selected' : '') + '" data-idx="' + idx + '" role="option" aria-selected="' + (idx === searchSelectedIdx ? 'true' : 'false') + '">'
        + '<span class="search-item-icon">' + iconHtml + '</span>'
        + '<span class="search-item-body">'
        + '<div class="search-item-title">' + esc(m.title) + '</div>'
        + '<div class="search-item-sub">' + esc(m.sub) + '</div>'
        + '</span>'
        + '<span class="search-item-cat">' + esc(m.cat) + '</span>'
        + '</button>';
    }).join('');

    container.querySelectorAll('.search-item').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-idx'));
        selectSearchMatch(idx);
      });
    });
  }

  function selectSearchMatch(idx) {
    var entry = currentSearchMatches[idx];
    if (!entry) return;
    closeSearchModal();
    navigateTo(entry.route, entry.params);
  }

  /* ========================================================================
     Page Renderers
     ======================================================================== */
  function renderOverview(article) {
    var meta = CODEX.meta || {};
    var citadel = CODEX.spawnCitadel || {};
    var packVer = meta.packVersion || 'v5';
    var packPath = meta.packDownloadPath || 'slopfactions-resourcepack-v5.zip';

    var districtCardsHtml = (citadel.districts || []).map(function (d) {
      return '<div class="panel">'
        + '<div class="panel-header"><h3 class="panel-title">' + esc(d.name) + '</h3><span class="badge badge--accent">' + esc(d.badge || d.zone) + '</span></div>'
        + '<p style="margin:0;font-size:0.86rem;">' + esc(d.details) + '</p>'
        + '</div>';
    }).join('');

    var transitListHtml = (citadel.transit || []).map(function (t) {
      var parts = String(t).split(':');
      if (parts.length > 1) {
        return '<li><strong>' + esc(parts[0]) + ':</strong>' + esc(parts.slice(1).join(':')) + '</li>';
      }
      return '<li>' + esc(t) + '</li>';
    }).join('');

    article.innerHTML = ''
      + '<div class="page-kicker">Start Here &middot; Field Manual</div>'
      + '<h1 class="page-title">SlopFactions Codex</h1>'
      + '<p class="page-lead">Technical field manual for the SlopFactions ' + esc(meta.serverVersion || 'Paper 26.4.1') + ' survival factions server. Stats, 3&times;3 recipes, damage formulas, and 3D models reflect live server configuration and the ' + esc(packVer) + ' resource pack.</p>'

      + '<div class="spec-strip">'
      + '  <div class="spec-cell"><div class="spec-label">Engine</div><div class="spec-value">' + esc(meta.serverVersion || 'Paper 26.4.1') + '</div><div class="spec-note">Custom Factions Plugin</div></div>'
      + '  <div class="spec-cell"><div class="spec-label">SafeZone</div><div class="spec-value">' + fmtNum(meta.safezoneRadius || 500) + 'b</div><div class="spec-note">Grand Citadel at 0, 0</div></div>'
      + '  <div class="spec-cell"><div class="spec-label">World Border</div><div class="spec-value">' + fmtNum(meta.worldBorderRadius || 6000) + 'b</div><div class="spec-note">Radius from origin</div></div>'
      + '  <div class="spec-cell"><div class="spec-label">Currency</div><div class="spec-value">' + esc(meta.currencyName || 'SlopCoins') + '</div><div class="spec-note">' + esc(meta.currencySymbol || '$') + fmtNum(meta.startingBalance || 100) + ' starting balance</div></div>'
      + '</div>'

      + '<div class="action-row">'
      + '  <a href="' + esc(packPath) + '" download class="btn btn--primary">Download Resource Pack ' + esc(packVer) + ' (.zip)</a>'
      + '  <a href="#/crafting" class="btn">3&times;3 Crafting Workbench</a>'
      + '  <a href="#/vehicles" class="btn">3D Vehicles Viewer</a>'
      + '  <a href="#/arsenal" class="btn">Arsenal &amp; TTK Calc</a>'
      + '  <a href="#/commands" class="btn">Command Reference</a>'
      + '</div>'

      + '<section class="doc-section">'
      + '  <h2 id="quick-start">4-Step Quick Start</h2>'
      + '  <div class="step-list">'
      + '    <div class="step-item"><div class="step-num">STEP 01</div><h3 class="step-title">Install Resource Pack ' + esc(packVer) + '</h3><p class="step-desc">Accept the server prompt or install <code class="inline-code">' + esc(packPath) + '</code> manually to render custom firearms, 3D Honda Civics, Bush Planes, Dinosaurs, and Tank Bosses.</p></div>'
      + '    <div class="step-item"><div class="step-num">STEP 02</div><h3 class="step-title">Found &amp; Claim Territory</h3><p class="step-desc">Exit the 500-block SafeZone via any cardinal viaduct or cliff drop, run <code class="inline-code">/f create &lt;name&gt;</code>, and claim chunks with <code class="inline-code">/f claim</code>. Promote up to 4 chunks with <code class="inline-code">/f core</code> for 2&times; block HP.</p></div>'
      + '    <div class="step-item"><div class="step-num">STEP 03</div><h3 class="step-title">Earn SlopCoins</h3><p class="step-desc">Complete 3 daily <code class="inline-code">/contracts</code>, sell today&rsquo;s 2&times; Hot Item in <code class="inline-code">/shop</code>, build <code class="inline-code">[Shop]</code> chests inside your faction claim, discover biomes ($25 each), or hunt Tank Bosses past 600b.</p></div>'
      + '    <div class="step-item"><div class="step-num">STEP 04</div><h3 class="step-title">Arm &amp; Fortify</h3><p class="step-desc">Craft direct-feed firearms, Watchstone perimeter alarms, and 3D vehicles in the <a href="#/crafting">Crafting Workbench</a>. Right-click claimed blocks with a Stick to inspect remaining HP.</p></div>'
      + '  </div>'
      + '</section>'

      + '<section class="doc-section">'
      + '  <h2 id="spawn-citadel">Grand Spawn Citadel (' + esc(citadel.coordinates || '(0, 0)') + ' &middot; ' + fmtNum(citadel.safezoneRadius || 500) + 'b SafeZone)</h2>'
      + '  <p>' + esc(citadel.summary || '') + '</p>'
      + '  <div class="split-grid">' + districtCardsHtml + '</div>'
      + '  <div class="panel">'
      + '    <div class="panel-header"><h3 class="panel-title">Cardinal Mountain Transit (All 4 Gates)</h3><span class="badge badge--info">N &middot; S &middot; E &middot; W</span></div>'
      + '    <ul style="margin:0;">' + transitListHtml + '</ul>'
      + '  </div>'
      + '</section>'

      + '<section class="doc-section">'
      + '  <h2 id="core-rules">Core Server Rules</h2>'
      + '  <div class="split-grid">'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">Offline Raid Immunity</h3><span class="badge badge--safe">Protected</span></div>'
      + '      <p>Claims can only be raided while at least 1 member is online, or within <strong>20 minutes</strong> after the last member logs out. Offline raiding is disabled.</p>'
      + '    </div>'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">Normal-House Durability</h3><span class="badge badge--accent">15 / 30 HP</span></div>'
      + '      <p>Every claimed block has at least <strong>15 HP</strong> (<strong>30 HP</strong> in Core claims). Wood, stone, brick, and glass survival builds hold up without requiring obsidian boxes.</p>'
      + '    </div>'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">Invisible Claims &amp; Diplomacy</h3><span class="badge badge--info">Stealth</span></div>'
      + '      <p>Claims emit zero border alerts, mature in 10 minutes, and keep a 3-chunk enemy buffer. <code class="inline-code">/f enemy</code> declares mutual <code class="inline-code">ENEMY</code> status on <code class="inline-code">/f info</code> while <code class="inline-code">/f map</code> hides enemy claims.</p>'
      + '    </div>'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">Direct-Feed Firearms</h3><span class="badge badge--accent">Right-Click</span></div>'
      + '      <p>All 5 custom guns fire matching custom ammunition directly from your inventory, hotbar, or off-hand on right-click.</p>'
      + '    </div>'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">Stealable Vehicles</h3><span class="badge badge--danger">High Risk</span></div>'
      + '      <p>Parked Civics and Bush Planes can be boarded or picked up by anyone in Wilderness or online-raidable claims. Park inside SafeZone or an offline claim when unattended.</p>'
      + '    </div>'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">1-Player Sleep</h3><span class="badge badge--safe">Dawn Skip</span></div>'
      + '      <p>' + esc(citadel.sleepSummary || '1 sleeping player in any Overworld bed skips night and thunderstorms to dawn.') + '</p>'
      + '    </div>'
      + '  </div>'
      + '</section>';
  }

  function renderCrafting(article, params) {
    article.innerHTML = ''
      + '<div class="page-kicker">Start Here &middot; Interactive Tool</div>'
      + '<h1 class="page-title">Crafting Workbench</h1>'
      + '<p class="page-lead">Interactive 3&times;3 workbench covering all ' + (CODEX.recipes ? CODEX.recipes.length : 22) + ' PDC-verified custom recipes. Hover or focus any slot for item metadata, click nested custom ingredients to inspect their sub-recipes, and scale raw material totals by 1&times;, 4&times;, or 16&times;.</p>'
      + '<section class="doc-section">'
      + '  <h2 id="workbench-tool">Recipe Inspector &amp; Material Breakdown</h2>'
      + '  <div class="tool-mount" id="workbench-mount"></div>'
      + '</section>';

    var mountEl = document.getElementById('workbench-mount');
    if (mountEl && window.SlopTools && typeof window.SlopTools.mountWorkbench === 'function') {
      var opts = params && params.recipe ? { initialRecipeId: params.recipe } : {};
      var ctrl = window.SlopTools.mountWorkbench(mountEl, CODEX, opts);
      if (ctrl && typeof ctrl.destroy === 'function') activeCleanups.push(ctrl.destroy);
    }
  }

  function renderRaiding(article) {
    var raiding = CODEX.raiding || {};
    var offline = raiding.offlineImmunity || {};
    var homeTurf = raiding.homeTurf || {};
    var hotLoot = raiding.hotLoot || {};
    var methods = raiding.methods || [];

    var siege = methods.find(function (m) { return m.id === 'siege_banner'; }) || {};
    var lockpick = methods.find(function (m) { return m.id === 'lockpick'; }) || {};

    article.innerHTML = ''
      + '<div class="page-kicker">Core Systems &middot; Offense &amp; Defense</div>'
      + '<h1 class="page-title">Raiding &amp; Sieges</h1>'
      + '<p class="page-lead">SlopFactions splits raiding into two distinct playstyles: <strong>Loud Sieges</strong> for heavy demolition and <strong>Sneaky Heists</strong> for silent infiltration. Both require active online defenders.</p>'

      + '<div class="callout callout--safe">'
      + '  <div class="callout-title">Offline Raid Immunity</div>'
      + '  <p>' + esc(offline.summary || '') + '</p>'
      + '</div>'

      + '<section class="doc-section">'
      + '  <h2 id="loud-vs-sneaky">Loud Siege vs. Sneaky Heist</h2>'
      + '  <div class="split-grid">'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">Loud Siege (Siege Banner)</h3><span class="badge badge--danger">' + esc(siege.damageMultiplier || 4) + '&times; Wall Dmg</span></div>'
      + '      <ul class="kv-list">'
      + '        <li><span class="kv-key">Warmup Alert</span><span class="kv-val">' + esc((siege.warmupSeconds || 120) / 60) + 'm BossBar</span></li>'
      + '        <li><span class="kv-key">Active Window</span><span class="kv-val">' + esc((siege.activeDurationSeconds || 1800) / 60) + 'm (Regen Paused)</span></li>'
      + '        <li><span class="kv-key">Banner Durability</span><span class="kv-val">' + esc(siege.bannerMaxHits || 25) + ' hits to break</span></li>'
      + '        <li><span class="kv-key">Post-Siege Shield</span><span class="kv-val">' + esc(siege.postSiegeShieldHours || 24) + 'h immunity</span></li>'
      + '      </ul>'
      + '      <p style="margin-top:10px;font-size:0.84rem;">' + esc(siege.riskPenalty || '') + '</p>'
      + '    </div>'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">Sneaky Heist (Lockpick)</h3><span class="badge badge--accent">' + esc(lockpick.exposedDamageMultiplier || 2.25) + '&times; Exposed</span></div>'
      + '      <ul class="kv-list">'
      + '        <li><span class="kv-key">Channel Times</span><span class="kv-val">' + esc(lockpick.doorChannelSeconds || 20) + 's Door / ' + esc(lockpick.containerChannelSeconds || 35) + 's Chest / ' + esc(lockpick.wallChannelSeconds || 60) + 's Wall</span></li>'
      + '        <li><span class="kv-key">Post-Use Vuln</span><span class="kv-val">' + esc((lockpick.postUseVulnSeconds || 180) / 60) + 'm (' + esc(lockpick.postUseExposedMultiplier || 1.5) + '&times; dmg)</span></li>'
      + '        <li><span class="kv-key">Caught Red-Handed</span><span class="kv-val">' + esc((lockpick.caughtPenaltySeconds || 300) / 60) + 'm (' + esc(lockpick.caughtExposedMultiplier || 2.0) + '&times; dmg + Glowing)</span></li>'
      + '        <li><span class="kv-key">Tool Durability</span><span class="kv-val">Unbreakable</span></li>'
      + '      </ul>'
      + '      <p style="margin-top:10px;font-size:0.84rem;">' + esc(lockpick.riskPenalty || '') + '</p>'
      + '    </div>'
      + '  </div>'
      + '</section>'

      + '<section class="doc-section">'
      + '  <h2 id="raid-comparator">Raid Method Comparator</h2>'
      + '  <p>Select target wall material, Core status, and defender online state to compare every breaching tool side-by-side.</p>'
      + '  <div class="tool-mount" id="raid-calc-mount"></div>'
      + '</section>'

      + '<section class="doc-section">'
      + '  <h2 id="home-turf-hot-loot">Home Turf &amp; Hot Loot Rules</h2>'
      + '  <div class="split-grid">'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">Defender Home Turf</h3><span class="badge badge--safe">15% / 25% DR</span></div>'
      + '      <ul class="kv-list">'
      + '        <li><span class="kv-key">Standard Claim</span><span class="kv-val">' + esc(homeTurf.standardReductionPct || 15) + '% DR &middot; ' + esc(homeTurf.standardBuffs || 'Res I + Regen I') + '</span></li>'
      + '        <li><span class="kv-key">Core / Citadel</span><span class="kv-val">' + esc(homeTurf.coreReductionPct || 25) + '% DR &middot; ' + esc(homeTurf.coreBuffs || 'Res I + Regen I + Str I') + '</span></li>'
      + '        <li><span class="kv-key">Max Core Chunks</span><span class="kv-val">' + esc(homeTurf.maxCoreChunks || 4) + ' chunks per faction</span></li>'
      + '      </ul>'
      + '    </div>'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">Hot Loot Tracking</h3><span class="badge badge--danger">' + esc((hotLoot.durationSeconds || 300) / 60) + 'm Tag</span></div>'
      + '      <p>' + esc(hotLoot.summary || '') + '</p>'
      + '    </div>'
      + '  </div>'
      + '</section>';

    var mountEl = document.getElementById('raid-calc-mount');
    if (mountEl && window.SlopTools && typeof window.SlopTools.mountRaidCalc === 'function') {
      var ctrl = window.SlopTools.mountRaidCalc(mountEl, CODEX);
      if (ctrl && typeof ctrl.destroy === 'function') activeCleanups.push(ctrl.destroy);
    }
  }

  function renderClaims(article) {
    var claims = CODEX.claims || {};
    var power = claims.power || {};
    var rules = claims.rules || {};
    var dur = claims.durability || {};
    var tp = claims.teleports || {};

    var rowsHtml = (dur.blocks || []).map(function (b) {
      return '<tr>'
        + '<td><strong>' + esc(b.block) + '</strong></td>'
        + '<td class="num">' + esc(b.standardHp) + ' HP</td>'
        + '<td class="num"><span class="badge badge--accent">' + esc(b.coreHp) + ' HP</span></td>'
        + '</tr>';
    }).join('');

    article.innerHTML = ''
      + '<div class="page-kicker">Core Systems &middot; Territory</div>'
      + '<h1 class="page-title">Claims &amp; Defense</h1>'
      + '<p class="page-lead">' + esc(rules.summary || '') + '</p>'

      + '<div class="spec-strip">'
      + '  <div class="spec-cell"><div class="spec-label">Power Range</div><div class="spec-value">' + esc(power.min) + ' to ' + esc(power.max) + '</div><div class="spec-note">Starts at ' + esc(power.starting) + ' &middot; -' + esc(power.deathLoss) + ' on death</div></div>'
      + '  <div class="spec-cell"><div class="spec-label">Claim Warmup</div><div class="spec-value">' + esc(rules.warmupMinutes) + ' min</div><div class="spec-note">Maturation before full armor</div></div>'
      + '  <div class="spec-cell"><div class="spec-label">Placement Rules</div><div class="spec-value">' + esc(rules.maxConnectedDistanceChunks) + 'c / ' + esc(rules.enemyBufferChunks) + 'c</div><div class="spec-note">Connected max / enemy buffer</div></div>'
      + '  <div class="spec-cell"><div class="spec-label">Wall Regen</div><div class="spec-value">+' + esc(rules.regenAmountPer15s) + ' HP / 15s</div><div class="spec-note">Starts ' + esc((rules.regenDelaySeconds || 180) / 60) + 'm after damage</div></div>'
      + '</div>'

      + '<div class="callout callout--safe">'
      + '  <div class="callout-title">Normal-House Friendly Durability</div>'
      + '  <p>' + esc(dur.normalHouseNote || '') + ' Right-click any claimed block with a <strong>' + esc(rules.inspectItem || 'Stick') + '</strong> to check remaining HP.</p>'
      + '</div>'

      + '<section class="doc-section">'
      + '  <h2 id="block-durability">Block Explosion Durability Table</h2>'
      + '  <div class="table-wrap">'
      + '    <table class="data-table">'
      + '      <thead><tr><th>Block Material</th><th class="num">Standard Claim HP</th><th class="num">Core / Citadel HP (2&times;)</th></tr></thead>'
      + '      <tbody>' + rowsHtml + '</tbody>'
      + '    </table>'
      + '  </div>'
      + '</section>'

      + '<section class="doc-section">'
      + '  <h2 id="anti-grief-teleports">Diplomacy, Anti-Lavacast &amp; Teleport Timers</h2>'
      + '  <div class="panel" style="margin-bottom:14px;">'
      + '    <div class="panel-header"><h3 class="panel-title">Faction Diplomacy &amp; Radar Stealth</h3><span class="badge badge--info">Hidden Radar</span></div>'
      + '    <ul class="kv-list">'
      + '      <li><span class="kv-key">Alliance</span><span class="kv-val">/f ally &lt;faction&gt;</span></li>'
      + '      <li><span class="kv-key">Neutral Reset</span><span class="kv-val">/f neutral &lt;faction&gt; (alias: /f unally)</span></li>'
      + '      <li><span class="kv-key">Mutual Enemy</span><span class="kv-val">/f enemy &lt;faction&gt; (shown on /f info; hidden on /f map)</span></li>'
      + '    </ul>'
      + '  </div>'
      + '  <div class="split-grid">'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">Anti-Lavacast Guard</h3><span class="badge badge--info">Active</span></div>'
      + '      <ul class="kv-list">'
      + '        <li><span class="kv-key">Max Wilderness Lava Y</span><span class="kv-val">Y &le; ' + esc(rules.antiLavacastMaxLavaY || 95) + '</span></li>'
      + '        <li><span class="kv-key">Max Cobble/Water Gen Y</span><span class="kv-val">Y &le; ' + esc(rules.antiLavacastMaxCobbleY || 85) + '</span></li>'
      + '        <li><span class="kv-key">Power Regen</span><span class="kv-val">+' + esc(power.regenPerMinute || 0.25) + ' / min online</span></li>'
      + '      </ul>'
      + '    </div>'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">Homes &amp; Spawn Timers</h3><span class="badge">Stand Still</span></div>'
      + '      <ul class="kv-list">'
      + '        <li><span class="kv-key">Faction Home (/f home)</span><span class="kv-val">' + esc(tp.factionHomeWarmup || 15) + 's warmup &middot; ' + esc((tp.factionHomeCooldown || 300) / 60) + 'm CD</span></li>'
      + '        <li><span class="kv-key">Personal Home (max ' + esc(tp.personalHomeMax || 3) + ')</span><span class="kv-val">' + esc(tp.personalHomeWarmup || 10) + 's warmup &middot; ' + esc((tp.personalHomeCooldown || 120) / 60) + 'm CD</span></li>'
      + '        <li><span class="kv-key">SafeZone (/spawn)</span><span class="kv-val">' + esc(tp.spawnWarmup || 10) + 's warmup &middot; ' + esc((tp.spawnCooldown || 120) / 60) + 'm CD</span></li>'
      + '      </ul>'
      + '    </div>'
      + '  </div>'
      + '</section>';
  }

  function renderEconomy(article) {
    var econ = CODEX.economy || {};
    var dr = econ.diminishingReturns || {};
    var active = econ.activeEarning || {};
    var contracts = active.contracts || {};
    var jackpots = active.jackpots || {};
    var drops = active.supplyDrops || {};
    var shops = econ.chestShops || {};

    var contractRows = (contracts.templates || []).map(function (c) {
      return '<tr><td>' + esc(c.task) + '</td><td class="num"><span class="badge badge--safe">$' + fmtNum(c.reward) + '</span></td></tr>';
    }).join('');

    function drListHtml(tiers) {
      return '<ul class="kv-list">' + (tiers || []).map(function (t) {
        return '<li><span class="kv-key">' + esc(t.label) + '</span><span class="kv-val">' + Math.round(t.multiplier * 100) + '%</span></li>';
      }).join('') + '</ul>';
    }

    article.innerHTML = ''
      + '<div class="page-kicker">Core Systems &middot; SlopCoins</div>'
      + '<h1 class="page-title">Economy &amp; Contracts</h1>'
      + '<p class="page-lead">Active gameplay always pays 100% full value with zero diminishing returns. Only repetitive bulk dumping into the server <code class="inline-code">/shop</code> scales down across UTC calendar windows.</p>'

      + '<div class="callout callout--safe">'
      + '  <div class="callout-title">Daily 2&times; Hot Item</div>'
      + '  <p>' + esc((econ.dailyHotItem && econ.dailyHotItem.summary) || '') + '</p>'
      + '</div>'

      + '<section class="doc-section">'
      + '  <h2 id="active-earners">Zero-Penalty Active Earners</h2>'
      + '  <div class="split-grid">'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">Mining &amp; Fishing Jackpots</h3><span class="badge badge--safe">No Penalty</span></div>'
      + '      <ul class="kv-list">'
      + '        <li><span class="kv-key">Natural Ore Mining</span><span class="kv-val">' + esc(jackpots.mining && jackpots.mining.chancePct) + '% &middot; $' + esc(jackpots.mining && jackpots.mining.minReward) + '&ndash;$' + esc(jackpots.mining && jackpots.mining.maxReward) + '</span></li>'
      + '        <li><span class="kv-key">Fishing Catches</span><span class="kv-val">' + esc(jackpots.fishing && jackpots.fishing.chancePct) + '% &middot; $' + esc(jackpots.fishing && jackpots.fishing.minReward) + '&ndash;$' + esc(jackpots.fishing && jackpots.fishing.maxReward) + '</span></li>'
      + '        <li><span class="kv-key">Biome Discovery</span><span class="kv-val">$' + esc(active.biomeDiscovery && active.biomeDiscovery.reward) + ' per new biome</span></li>'
      + '      </ul>'
      + '    </div>'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">Wilderness Slop Drops &amp; Bounties</h3><span class="badge badge--accent">High Value</span></div>'
      + '      <p style="font-size:0.84rem;">' + esc(drops.summary || '') + '</p>'
      + '      <p style="font-size:0.84rem;margin-top:8px;">' + esc((active.bounties && active.bounties.summary) || '') + '</p>'
      + '    </div>'
      + '  </div>'

      + '  <h3 id="daily-contracts">Daily Contracts (<code class="inline-code">/contracts</code>)</h3>'
      + '  <p>' + esc(contracts.dailyCount || 3) + ' contracts roll daily at ' + esc(contracts.rollover || 'UTC Midnight') + '.</p>'
      + '  <div class="table-wrap">'
      + '    <table class="data-table">'
      + '      <thead><tr><th>Contract Objective</th><th class="num">Reward</th></tr></thead>'
      + '      <tbody>' + contractRows + '</tbody>'
      + '    </table>'
      + '  </div>'
      + '</section>'

      + '<section class="doc-section">'
      + '  <h2 id="diminishing-returns">/shop Diminishing Returns</h2>'
      + '  <p>' + esc(dr.appliesTo || '') + ' Formula: <code class="inline-code">' + esc(dr.formula || '') + '</code>.</p>'
      + '  <div class="spec-strip" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));">'
      + '    <div class="spec-cell"><div class="spec-label">Daily Window (UTC)</div>' + drListHtml(dr.daily) + '</div>'
      + '    <div class="spec-cell"><div class="spec-label">Monthly Window (UTC)</div>' + drListHtml(dr.monthly) + '</div>'
      + '    <div class="spec-cell"><div class="spec-label">Yearly Window (UTC)</div>' + drListHtml(dr.yearly) + '</div>'
      + '  </div>'
      + '</section>'

      + '<section class="doc-section">'
      + '  <h2 id="chest-shops">Player [Shop] Chest Shops</h2>'
      + '  <p>' + esc(shops.summary || '') + '</p>'
      + '  <div class="panel" style="max-width:340px;">'
      + '    <div class="spec-label" style="margin-bottom:8px;">Sign Format (4 Lines)</div>'
      + '    <pre class="mono" style="margin:0;padding:12px;border-radius:6px;background:var(--bg-code);border:1px solid var(--border);font-size:0.82rem;line-height:1.5;">' + esc((shops.signFormat || []).join('\n')) + '</pre>'
      + '  </div>'
      + '</section>';
  }

  function renderArsenal(article) {
    var guns = (CODEX.guns || []).slice();
    var sortKey = 'damage';
    var sortDesc = true;

    article.innerHTML = ''
      + '<div class="page-kicker">Gear &amp; Vehicles &middot; Firearms</div>'
      + '<h1 class="page-title">Arsenal &amp; Guns</h1>'
      + '<p class="page-lead">All 5 custom firearms with hitscan/projectile ballistics, headshot multipliers, magazine capacity, and reload timings. Click any column header to sort.</p>'

      + '<div class="callout callout--info">'
      + '  <div class="callout-title">Direct Inventory Ammo Feed</div>'
      + '  <p>Every firearm consumes its matching custom ammunition (<strong>Spicy Pellets</strong>, <strong>Buckshot Slop</strong>, or <strong>Forbidden Potatoes</strong>) directly from your inventory, hotbar, or off-hand on right-click.</p>'
      + '</div>'

      + '<section class="doc-section">'
      + '  <h2 id="gun-catalog">Firearms Catalog</h2>'
      + '  <div class="table-wrap" id="gun-table-wrap"></div>'
      + '</section>'

      + '<section class="doc-section">'
      + '  <h2 id="ttk-calculator">Combat Damage &amp; TTK Calculator</h2>'
      + '  <p>Simulate Paper 26.4.1 armor, toughness, Protection IV, Home Turf DR, and Lockpick Exposed multipliers against a 20 HP player.</p>'
      + '  <div class="tool-mount" id="combat-calc-mount"></div>'
      + '</section>';

    function gunEffectiveDmg(g) {
      return g.damage * (g.pellets || 1);
    }

    function renderGunTable() {
      var wrap = document.getElementById('gun-table-wrap');
      if (!wrap) return;
      var sorted = guns.slice().sort(function (a, b) {
        var av = sortKey === 'damage' ? gunEffectiveDmg(a) : a[sortKey];
        var bv = sortKey === 'damage' ? gunEffectiveDmg(b) : b[sortKey];
        if (typeof av === 'string') return sortDesc ? bv.localeCompare(av) : av.localeCompare(bv);
        return sortDesc ? (bv - av) : (av - bv);
      });

      function th(key, label, isNum) {
        var arrow = sortKey === key ? (sortDesc ? ' &darr;' : ' &uarr;') : '';
        return '<th class="is-sortable' + (isNum ? ' num' : '') + '" data-sort="' + key + '">' + label + arrow + '</th>';
      }

      var rows = sorted.map(function (g) {
        var dmgStr = g.pellets > 1
          ? (g.pellets + '&times;' + g.damage + ' (' + gunEffectiveDmg(g).toFixed(1) + ')')
          : g.damage.toFixed(1);
        var recipeCell = g.craftable && g.recipeId
          ? '<a href="#/crafting?recipe=' + esc(g.recipeId) + '" class="badge badge--accent">Recipe &rarr;</a>'
          : '<span class="badge badge--danger">Mythic Drop</span>';
        return '<tr>'
          + '<td><div class="item-cell">'
          + '  <span class="item-icon-box"><img src="' + esc(g.texture) + '" alt="' + esc(g.name) + '" class="pixel-art"></span>'
          + '  <span><span class="item-name">' + esc(g.name) + '</span><span class="item-sub">' + esc(g.tier) + ' &middot; ' + esc(g.ammoName) + '</span></span>'
          + '</div></td>'
          + '<td class="num">' + dmgStr + '</td>'
          + '<td class="num">' + esc(g.headshotMultiplier) + '&times;</td>'
          + '<td class="num">' + esc(g.magSize) + '</td>'
          + '<td class="num">' + esc(g.fireDelaySeconds) + 's</td>'
          + '<td class="num">' + esc(g.reloadSeconds) + 's</td>'
          + '<td class="num">' + esc(g.range) + 'b</td>'
          + '<td>' + recipeCell + '</td>'
          + '</tr>';
      }).join('');

      wrap.innerHTML = '<table class="data-table">'
        + '<thead><tr>'
        + th('name', 'Weapon', false)
        + th('damage', 'Base Dmg', true)
        + th('headshotMultiplier', 'Headshot', true)
        + th('magSize', 'Mag', true)
        + th('fireDelaySeconds', 'Cycle', true)
        + th('reloadSeconds', 'Reload', true)
        + th('range', 'Range', true)
        + '<th>Source</th>'
        + '</tr></thead>'
        + '<tbody>' + rows + '</tbody></table>';

      wrap.querySelectorAll('th[data-sort]').forEach(function (el) {
        el.addEventListener('click', function () {
          var k = el.getAttribute('data-sort');
          if (sortKey === k) sortDesc = !sortDesc;
          else { sortKey = k; sortDesc = true; }
          renderGunTable();
        });
      });
    }

    renderGunTable();

    var mountEl = document.getElementById('combat-calc-mount');
    if (mountEl && window.SlopTools && typeof window.SlopTools.mountCombatCalc === 'function') {
      var ctrl = window.SlopTools.mountCombatCalc(mountEl, CODEX);
      if (ctrl && typeof ctrl.destroy === 'function') activeCleanups.push(ctrl.destroy);
    }
  }

  function renderVehicles(article, params) {
    var vehicles = CODEX.vehicles || {};
    var items = vehicles.items || [];
    var rules = vehicles.rules || {};
    var chain = vehicles.fuelChain || {};

    var activeId = (params && params.item && items.some(function (v) { return v.id === params.item; }))
      ? params.item
      : (items[0] ? items[0].id : 'civic');

    var tabsHtml = items.map(function (v) {
      return '<button type="button" class="viewer-tab' + (v.id === activeId ? ' is-active' : '') + '" data-vehicle-id="' + esc(v.id) + '">'
        + '<img src="' + esc(v.keyTexturePath || v.texturePath) + '" alt="" class="pixel-art">'
        + '<span>' + esc(v.name) + '</span>'
        + '</button>';
    }).join('');

    var specRows = items.map(function (v) {
      var special = v.id === 'civic'
        ? (esc(v.stepHeight) + 'b hill-climb, water crossing, car horn')
        : ('3D pitch steering, ' + esc(v.glideDescentRate) + ' safe unpowered glide');
      return '<tr>'
        + '<td><div class="item-cell">'
        + '  <span class="item-icon-box"><img src="' + esc(v.keyTexturePath || v.texturePath) + '" alt="' + esc(v.name) + '" class="pixel-art"></span>'
        + '  <span><span class="item-name">' + esc(v.name) + '</span><span class="item-sub">' + esc(v.role) + '</span></span>'
        + '</div></td>'
        + '<td class="num">' + esc(v.hp) + ' HP</td>'
        + '<td class="num">' + esc(v.maxFuel) + '</td>'
        + '<td class="num">' + esc(v.fuelBurnPerSecond) + '/s</td>'
        + '<td class="num">' + esc(v.speedBlocksPerSec) + ' b/s</td>'
        + '<td>' + special + '</td>'
        + '<td><a href="#/crafting?recipe=' + esc(v.recipeId) + '" class="badge badge--accent">Recipe &rarr;</a></td>'
        + '</tr>';
    }).join('');

    article.innerHTML = ''
      + '<div class="page-kicker">Gear &amp; Vehicles &middot; 3D Transport</div>'
      + '<h1 class="page-title">Vehicles &amp; Fuel</h1>'
      + '<p class="page-lead">Interact with the live 3D resource-pack cuboid models for the Grey Honda Civic and Slop Bush Plane, inspect theft rules, and plan coal-to-gasoline trips.</p>'

      + '<section class="doc-section">'
      + '  <h2 id="vehicle-3d-viewer">Interactive 3D Model Viewer</h2>'
      + '  <div class="viewer-card">'
      + '    <div class="viewer-tabs" id="vehicle-viewer-tabs">' + tabsHtml + '</div>'
      + '    <div class="viewer-stage" id="vehicle-viewer-stage"></div>'
      + '    <div class="viewer-meta" id="vehicle-viewer-meta"></div>'
      + '  </div>'
      + '</section>'

      + '<section class="doc-section">'
      + '  <h2 id="vehicle-specs">Vehicle Specifications</h2>'
      + '  <div class="table-wrap">'
      + '    <table class="data-table">'
      + '      <thead><tr><th>Vehicle</th><th class="num">HP</th><th class="num">Tank</th><th class="num">Burn</th><th class="num">Speed</th><th>Handling</th><th>Craft</th></tr></thead>'
      + '      <tbody>' + specRows + '</tbody>'
      + '    </table>'
      + '  </div>'
      + '  <div class="callout callout--warn">'
      + '    <div class="callout-title">Stealable Vehicle Rules</div>'
      + '    <p>' + esc(rules.stealableSummary || '') + '</p>'
      + '  </div>'
      + '  <div class="split-grid">'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">Controls</h3></div>'
      + '      <ul>' + (rules.controls || []).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>'
      + '    </div>'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">Coal-to-Gas Fuel Chain</h3><a href="#/crafting?recipe=gas_can" class="badge badge--accent">Gas Can Recipe &rarr;</a></div>'
      + '      <ul class="kv-list">'
      + '        <li><span class="kv-key">1&times; Refined Coal</span><span class="kv-val">' + esc(chain.blocksPerRefinedCoal || 9) + ' Coal Blocks (' + esc(chain.coalPerRefinedCoal || 81) + ' Coal)</span></li>'
      + '        <li><span class="kv-key">1&times; Slop Gas Can</span><span class="kv-val">' + esc(chain.refinedCoalPerGasCan || 4) + ' Refined Coal (' + esc(chain.coalPerGasCan || 324) + ' Coal) + ' + esc(chain.ironIngotsPerGasCan || 4) + ' Iron + 1 Bucket</span></li>'
      + '        <li><span class="kv-key">Fuel Restored</span><span class="kv-val">+' + esc(chain.fuelPerGasCan || 60) + ' fuel per can</span></li>'
      + '      </ul>'
      + '    </div>'
      + '  </div>'
      + '</section>'

      + '<section class="doc-section">'
      + '  <h2 id="fuel-trip-planner">Fuel &amp; Coal Trip Planner</h2>'
      + '  <div class="tool-mount" id="fuel-calc-mount"></div>'
      + '</section>';

    var stageEl = document.getElementById('vehicle-viewer-stage');
    var metaEl = document.getElementById('vehicle-viewer-meta');
    var viewerCtrl = null;

    function updateMeta(v) {
      if (!metaEl || !v) return;
      metaEl.innerHTML = '<span><strong>' + esc(v.name) + '</strong> &middot; ' + esc(v.role) + '</span>'
        + '<span class="mono" style="color:var(--text-muted);font-size:0.78rem;">Drag to orbit &middot; Scroll to zoom &middot; <a href="#/crafting?recipe=' + esc(v.recipeId) + '">Craft Key &rarr;</a></span>';
    }

    var initialVehicle = items.find(function (v) { return v.id === activeId; }) || items[0];
    if (stageEl && initialVehicle && window.SlopViewer3D && typeof window.SlopViewer3D.mount === 'function') {
      viewerCtrl = window.SlopViewer3D.mount(stageEl, {
        modelUrl: initialVehicle.modelPath,
        textureBaseUrl: (CODEX.meta && CODEX.meta.textureBaseUrl) || 'assets/textures/item/',
        title: initialVehicle.name,
        subtitle: initialVehicle.hp + ' HP · ' + initialVehicle.speedBlocksPerSec + ' b/s · ' + initialVehicle.maxFuel + ' Fuel',
        autoRotate: true
      });
      if (viewerCtrl && typeof viewerCtrl.destroy === 'function') activeCleanups.push(viewerCtrl.destroy);
      updateMeta(initialVehicle);
    }

    document.querySelectorAll('#vehicle-viewer-tabs .viewer-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-vehicle-id');
        var v = items.find(function (x) { return x.id === id; });
        if (!v) return;
        document.querySelectorAll('#vehicle-viewer-tabs .viewer-tab').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        updateMeta(v);
        if (viewerCtrl && typeof viewerCtrl.loadModel === 'function') {
          viewerCtrl.loadModel(v.modelPath, {
            title: v.name,
            subtitle: v.hp + ' HP · ' + v.speedBlocksPerSec + ' b/s · ' + v.maxFuel + ' Fuel'
          });
        }
      });
    });

    var fuelMount = document.getElementById('fuel-calc-mount');
    if (fuelMount && window.SlopTools && typeof window.SlopTools.mountFuelCalc === 'function') {
      var fuelCtrl = window.SlopTools.mountFuelCalc(fuelMount, CODEX);
      if (fuelCtrl && typeof fuelCtrl.destroy === 'function') activeCleanups.push(fuelCtrl.destroy);
    }
  }

  function renderDinos(article, params) {
    var dinos = CODEX.dinos || [];
    var activeId = (params && params.item && dinos.some(function (d) { return d.id === params.item; }))
      ? params.item
      : (dinos[0] ? dinos[0].id : 'velociraptor');

    var tabsHtml = dinos.map(function (d) {
      return '<button type="button" class="viewer-tab' + (d.id === activeId ? ' is-active' : '') + '" data-dino-id="' + esc(d.id) + '">'
        + '<span>' + esc(d.name) + '</span>'
        + '<span class="badge" style="font-size:0.65rem;">' + esc(d.species) + '</span>'
        + '</button>';
    }).join('');

    var rowsHtml = dinos.map(function (d) {
      return '<tr>'
        + '<td><span class="item-name">' + esc(d.name) + '</span><span class="item-sub">' + esc(d.species) + ' &middot; ' + esc(d.scale) + '&times; scale</span></td>'
        + '<td class="num">' + esc(d.hp) + ' HP</td>'
        + '<td class="num">' + esc(d.speed) + '</td>'
        + '<td><strong>' + esc(d.abilityName) + '</strong> (' + esc(d.abilityCooldown) + 's CD)<br><span class="item-sub">' + esc(d.abilitySummary) + '</span></td>'
        + '<td>' + esc(d.tameFeeds) + '&times; <a href="#/crafting?recipe=' + esc(d.tameItemId) + '">' + esc(d.tameItemName) + '</a></td>'
        + '<td class="num">' + esc(d.minDistanceFromSpawn) + 'b+ (' + esc(d.spawnChance) + ')</td>'
        + '</tr>';
    }).join('');

    function recipeRawText(recipeId, fallback) {
      var rec = (CODEX.recipes || []).find(function (r) { return r.id === recipeId; });
      if (!rec || !rec.rawMaterials || !rec.rawMaterials.length) return fallback;
      return rec.rawMaterials.map(function (m) { return m.count + '× ' + m.item; }).join(', ');
    }

    var minSpawn = dinos.reduce(function (acc, d) { return Math.min(acc, d.minDistanceFromSpawn || 9999); }, 9999);
    var maxSpawn = dinos.reduce(function (acc, d) { return Math.max(acc, d.minDistanceFromSpawn || 0); }, 0);
    var spawnSpan = (minSpawn <= maxSpawn) ? (minSpawn + '&ndash;' + maxSpawn) : '520&ndash;650';

    article.innerHTML = ''
      + '<div class="page-kicker">Gear &amp; Vehicles &middot; Rideable Mounts</div>'
      + '<h1 class="page-title">Dinosaurs</h1>'
      + '<p class="page-lead">4 rideable prehistoric mounts rendered with custom 3D resource-pack models. Each spawns in the Overworld past ' + spawnSpan + ' blocks and carries a dedicated active ability.</p>'

      + '<section class="doc-section">'
      + '  <h2 id="dino-3d-viewer">Interactive 3D Dinosaur Viewer</h2>'
      + '  <div class="viewer-card">'
      + '    <div class="viewer-tabs" id="dino-viewer-tabs">' + tabsHtml + '</div>'
      + '    <div class="viewer-stage" id="dino-viewer-stage"></div>'
      + '    <div class="viewer-meta" id="dino-viewer-meta"></div>'
      + '  </div>'
      + '</section>'

      + '<section class="doc-section">'
      + '  <h2 id="dino-stats">Stats, Abilities &amp; Taming</h2>'
      + '  <div class="table-wrap">'
      + '    <table class="data-table">'
      + '      <thead><tr><th>Dinosaur</th><th class="num">HP</th><th class="num">Speed</th><th>Active Ability</th><th>Taming Food</th><th class="num">Spawn</th></tr></thead>'
      + '      <tbody>' + rowsHtml + '</tbody>'
      + '    </table>'
      + '  </div>'
      + '</section>'

      + '<section class="doc-section">'
      + '  <h2 id="taming-recipes">Taming Food Recipes</h2>'
      + '  <div class="split-grid">'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">Michelin-Star Slop</h3><a href="#/crafting?recipe=prime_dino_bait" class="badge badge--accent">Open Workbench &rarr;</a></div>'
      + '      <p>Tames <strong>Turbo Chicken</strong> (3 feeds), <strong>Angry Roomba</strong> (4 feeds), and <strong>Sky Rat</strong> (3 feeds). Crafted from ' + esc(recipeRawText('prime_dino_bait', '4 Block of Gold, 4 Steak, 1 Golden Apple')) + '.</p>'
      + '    </div>'
      + '    <div class="panel">'
      + '      <div class="panel-header"><h3 class="panel-title">The $10,000 Happy Meal</h3><a href="#/crafting?recipe=apex_trex_feast" class="badge badge--accent">Open Workbench &rarr;</a></div>'
      + '      <p>Required for <strong>Chonkzilla (T-Rex)</strong> (3 feasts). Crafted from ' + esc(recipeRawText('apex_trex_feast', '4 Block of Diamond, 2 Golden Apple, 2 Golden Carrot, 1 Block of Gold')) + '.</p>'
      + '    </div>'
      + '  </div>'
      + '</section>';

    var stageEl = document.getElementById('dino-viewer-stage');
    var metaEl = document.getElementById('dino-viewer-meta');
    var viewerCtrl = null;

    function updateMeta(d) {
      if (!metaEl || !d) return;
      metaEl.innerHTML = '<span><strong>' + esc(d.name) + '</strong> (' + esc(d.species) + ') &middot; ' + esc(d.abilityName) + '</span>'
        + '<span class="mono" style="color:var(--text-muted);font-size:0.78rem;">Tame: ' + esc(d.tameFeeds) + '&times; <a href="#/crafting?recipe=' + esc(d.tameItemId) + '">' + esc(d.tameItemName) + '</a></span>';
    }

    var initialDino = dinos.find(function (d) { return d.id === activeId; }) || dinos[0];
    if (stageEl && initialDino && window.SlopViewer3D && typeof window.SlopViewer3D.mount === 'function') {
      viewerCtrl = window.SlopViewer3D.mount(stageEl, {
        modelUrl: initialDino.modelPath,
        textureBaseUrl: (CODEX.meta && CODEX.meta.textureBaseUrl) || 'assets/textures/item/',
        title: initialDino.name + ' (' + initialDino.species + ')',
        subtitle: initialDino.hp + ' HP · ' + initialDino.scale + 'x Scale · ' + initialDino.abilityName,
        autoRotate: true
      });
      if (viewerCtrl && typeof viewerCtrl.destroy === 'function') activeCleanups.push(viewerCtrl.destroy);
      updateMeta(initialDino);
    }

    document.querySelectorAll('#dino-viewer-tabs .viewer-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-dino-id');
        var d = dinos.find(function (x) { return x.id === id; });
        if (!d) return;
        document.querySelectorAll('#dino-viewer-tabs .viewer-tab').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        updateMeta(d);
        if (viewerCtrl && typeof viewerCtrl.loadModel === 'function') {
          viewerCtrl.loadModel(d.modelPath, {
            title: d.name + ' (' + d.species + ')',
            subtitle: d.hp + ' HP · ' + d.scale + 'x Scale · ' + d.abilityName
          });
        }
      });
    });
  }

  function renderMobs(article, params) {
    var mobs = CODEX.mobs || {};
    var antiTrap = mobs.antiTrap || {};
    var list = mobs.list || [];
    var uniqueDrops = mobs.uniqueDrops || [];

    var activeId = (params && params.item && list.some(function (m) { return m.id === params.item; }))
      ? params.item
      : (list[0] ? list[0].id : 'slop_titan');

    var tabsHtml = list.map(function (m) {
      return '<button type="button" class="viewer-tab' + (m.id === activeId ? ' is-active' : '') + '" data-mob-id="' + esc(m.id) + '">'
        + '<span>' + esc(m.name) + '</span>'
        + '<span class="badge" style="font-size:0.65rem;">' + esc(m.spawnWorld) + '</span>'
        + '</button>';
    }).join('');

    var rowsHtml = list.map(function (m) {
      return '<tr>'
        + '<td><span class="item-name">' + esc(m.name) + '</span><span class="item-sub">' + esc(m.baseEntity) + ' &middot; ' + esc(m.spawnWorld) + ' (' + esc(m.minDistanceFromSpawn) + 'b+, ' + esc(m.spawnChance) + ')</span></td>'
        + '<td class="num">' + esc(m.hp) + ' HP</td>'
        + '<td class="num">' + esc(m.attackDamage) + '</td>'
        + '<td>' + esc(m.armor) + '<br><span class="item-sub">' + esc(m.weapon) + '</span></td>'
        + '<td class="num"><span class="badge badge--safe">$' + fmtNum(m.coinReward) + '</span></td>'
        + '<td><div style="font-size:0.8rem;">' + (m.drops || []).map(esc).join('<br>') + '</div>'
        + '<div class="item-sub" style="margin-top:4px;">Rare: ' + (m.rareDrops || []).map(esc).join(' &middot; ') + '</div></td>'
        + '</tr>';
    }).join('');

    var dropsHtml = uniqueDrops.map(function (u) {
      return '<div class="panel">'
        + '<div class="item-cell" style="margin-bottom:8px;">'
        + '  <span class="item-icon-box"><img src="' + esc(u.texture) + '" alt="' + esc(u.name) + '" class="pixel-art"></span>'
        + '  <span><span class="item-name">' + esc(u.name) + '</span><span class="item-sub">Non-Craftable Drop</span></span>'
        + '</div>'
        + '<p style="margin:0;font-size:0.85rem;">' + esc(u.description) + '</p>'
        + '</div>';
    }).join('');

    article.innerHTML = ''
      + '<div class="page-kicker">Gear &amp; Vehicles &middot; World Bosses</div>'
      + '<h1 class="page-title">Tank Mobs</h1>'
      + '<p class="page-lead">Armored world bosses (140&ndash;160 HP, 22&ndash;25 melee damage, 6 Armor / 2 Toughness, scaled 3D hitboxes, live Boss HP ActionBar) dropping SlopCoins, Echo Shards, Compressed TNT, and non-craftable mythic gear.</p>'

      + '<div class="spec-strip">'
      + '  <div class="spec-cell"><div class="spec-label">Overworld Spawns</div><div class="spec-value">Surface Only</div><div class="spec-note">Never underground &middot; No X-ray glow</div></div>'
      + '  <div class="spec-cell"><div class="spec-label">Mitigation</div><div class="spec-value">6 Armor / 2 Tough</div><div class="spec-note">~24% DR &middot; 1.55&times;&ndash;1.85&times; 3D hitbox</div></div>'
      + '  <div class="spec-cell"><div class="spec-label">Hit Telemetry</div><div class="spec-value">Live ActionBar</div><div class="spec-note">Real-time HP bar &amp; damage delta</div></div>'
      + '  <div class="spec-cell"><div class="spec-label">Anti-Cheese</div><div class="spec-value">3&times;4&times;3 + Phase-Slam</div><div class="spec-note">Shatters boats &amp; minecarts</div></div>'
      + '</div>'

      + '<section class="doc-section">'
      + '  <h2 id="mob-3d-viewer">Interactive 3D Tank Boss Viewer</h2>'
      + '  <div class="viewer-card">'
      + '    <div class="viewer-tabs" id="mob-viewer-tabs">' + tabsHtml + '</div>'
      + '    <div class="viewer-stage" id="mob-viewer-stage"></div>'
      + '    <div class="viewer-meta" id="mob-viewer-meta"></div>'
      + '  </div>'
      + '</section>'

      + '<div class="callout callout--warn">'
      + '  <div class="callout-title">100% Untrappable Boss AI</div>'
      + '  <p>' + esc(antiTrap.summary || '') + '</p>'
      + '</div>'

      + '<section class="doc-section">'
      + '  <h2 id="mob-roster">Tank Mob Roster</h2>'
      + '  <div class="table-wrap">'
      + '    <table class="data-table">'
      + '      <thead><tr><th>Mob &amp; Spawn</th><th class="num">HP</th><th class="num">Dmg</th><th>Gear</th><th class="num">Bounty</th><th>Drops &amp; Rare Table</th></tr></thead>'
      + '      <tbody>' + rowsHtml + '</tbody>'
      + '    </table>'
      + '  </div>'
      + '</section>'

      + '<section class="doc-section">'
      + '  <h2 id="unique-drops">Unique Non-Craftable Drops</h2>'
      + '  <div class="split-grid">' + dropsHtml + '</div>'
      + '</section>';

    var stageEl = document.getElementById('mob-viewer-stage');
    var metaEl = document.getElementById('mob-viewer-meta');
    var viewerCtrl = null;

    function updateMeta(m) {
      if (!metaEl || !m) return;
      metaEl.innerHTML = '<span><strong>' + esc(m.name) + '</strong> &middot; ' + esc(m.spawnWorld) + ' (' + esc(m.minDistanceFromSpawn) + 'b+)</span>'
        + '<span class="mono" style="color:var(--text-muted);font-size:0.78rem;">' + esc(m.hp) + ' HP &middot; ' + esc(m.attackDamage) + ' dmg &middot; $' + fmtNum(m.coinReward) + ' bounty</span>';
    }

    var initialMob = list.find(function (m) { return m.id === activeId; }) || list[0];
    if (stageEl && initialMob && initialMob.modelPath && window.SlopViewer3D && typeof window.SlopViewer3D.mount === 'function') {
      viewerCtrl = window.SlopViewer3D.mount(stageEl, {
        modelUrl: initialMob.modelPath,
        textureBaseUrl: (CODEX.meta && CODEX.meta.textureBaseUrl) || 'assets/textures/item/',
        title: initialMob.name,
        subtitle: initialMob.hp + ' HP · ' + initialMob.attackDamage + ' Dmg · ' + initialMob.spawnWorld,
        autoRotate: true
      });
      if (viewerCtrl && typeof viewerCtrl.destroy === 'function') activeCleanups.push(viewerCtrl.destroy);
      updateMeta(initialMob);
    }

    document.querySelectorAll('#mob-viewer-tabs .viewer-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-mob-id');
        var m = list.find(function (x) { return x.id === id; });
        if (!m || !m.modelPath) return;
        document.querySelectorAll('#mob-viewer-tabs .viewer-tab').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        updateMeta(m);
        if (viewerCtrl && typeof viewerCtrl.loadModel === 'function') {
          viewerCtrl.loadModel(m.modelPath, {
            title: m.name,
            subtitle: m.hp + ' HP · ' + m.attackDamage + ' Dmg · ' + m.spawnWorld
          });
        }
      });
    });
  }

  function renderCommands(article, params) {
    var groups = CODEX.commands || [];
    var activeCat = 'All';
    var query = (params && params.q) || '';

    var categories = ['All'].concat(groups.map(function (g) { return g.category; }));

    article.innerHTML = ''
      + '<div class="page-kicker">Reference &middot; Player CLI</div>'
      + '<h1 class="page-title">Commands</h1>'
      + '<p class="page-lead">All player-accessible server commands and field interactions. Click Copy on any row to place the command on your clipboard.</p>'
      + '<section class="doc-section">'
      + '  <h2 id="command-directory">Command Directory</h2>'
      + '  <div class="cmd-toolbar">'
      + '    <input type="search" id="cmd-filter-input" class="cmd-search" placeholder="Filter commands or descriptions..." value="' + esc(query) + '">'
      + '    <div class="filter-pills" id="cmd-cat-pills">'
      + categories.map(function (c) {
        return '<button type="button" class="filter-pill' + (c === activeCat ? ' is-active' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('')
      + '    </div>'
      + '  </div>'
      + '  <div id="cmd-list-mount"></div>'
      + '</section>';

    function renderList() {
      var mount = document.getElementById('cmd-list-mount');
      if (!mount) return;
      var q = query.trim().toLowerCase();
      var rows = [];

      groups.forEach(function (g) {
        if (activeCat !== 'All' && g.category !== activeCat) return;
        (g.items || []).forEach(function (item) {
          if (q && (item.cmd.toLowerCase().indexOf(q) === -1 && item.desc.toLowerCase().indexOf(q) === -1)) return;
          rows.push({ category: g.category, cmd: item.cmd, desc: item.desc });
        });
      });

      if (!rows.length) {
        mount.innerHTML = '<div class="search-empty">No commands match "' + esc(query) + '".</div>';
        return;
      }

      mount.innerHTML = '<div class="cmd-list">' + rows.map(function (r) {
        return '<div class="cmd-row">'
          + '<code class="cmd-syntax">' + esc(r.cmd) + '</code>'
          + '<span class="cmd-desc">' + esc(r.desc) + '</span>'
          + '<button type="button" class="copy-btn" data-copy="' + esc(r.cmd) + '">Copy</button>'
          + '</div>';
      }).join('') + '</div>';

      mount.querySelectorAll('.copy-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          copyText(btn.getAttribute('data-copy') || '');
        });
      });
    }

    var input = document.getElementById('cmd-filter-input');
    if (input) {
      input.addEventListener('input', function () {
        query = input.value;
        renderList();
      });
    }

    document.querySelectorAll('#cmd-cat-pills .filter-pill').forEach(function (pill) {
      pill.addEventListener('click', function () {
        activeCat = pill.getAttribute('data-cat') || 'All';
        document.querySelectorAll('#cmd-cat-pills .filter-pill').forEach(function (p) {
          p.classList.toggle('is-active', p === pill);
        });
        renderList();
      });
    });

    renderList();
  }

  /* ========================================================================
     Router Dispatch
     ======================================================================== */
  var RENDERERS = {
    overview: renderOverview,
    crafting: renderCrafting,
    raiding: renderRaiding,
    claims: renderClaims,
    economy: renderEconomy,
    arsenal: renderArsenal,
    vehicles: renderVehicles,
    dinos: renderDinos,
    mobs: renderMobs,
    commands: renderCommands
  };

  function renderCurrentRoute() {
    cleanupPage();
    var parsed = parseHash();
    var route = parsed.route;
    var params = parsed.params;

    document.querySelectorAll('#sidebar-nav .nav-link').forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('data-route') === route);
    });

    setSidebarOpen(false);

    var article = document.getElementById('doc-article');
    if (!article) return;

    var fn = RENDERERS[route] || renderOverview;
    fn(article, params);

    var routeMeta = ROUTES.find(function (r) { return r.id === route; });
    if (routeMeta) {
      document.title = routeMeta.title + ' — SlopFactions Codex';
    }

    buildTOC(article);
    renderPager(route);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ========================================================================
     Bootstrap
     ======================================================================== */
  function init() {
    syncThemeLabel();
    buildSearchIndex();

    if (CODEX.meta) {
      var verEl = document.getElementById('sidebar-meta-ver');
      if (verEl && CODEX.meta.serverVersion) {
        verEl.textContent = CODEX.meta.serverVersion + ' · Codex';
      }
      var packLink = document.getElementById('pack-download-link');
      if (packLink && CODEX.meta.packDownloadPath) {
        packLink.setAttribute('href', CODEX.meta.packDownloadPath);
      }
    }

    // Theme toggles
    document.querySelectorAll('.theme-toggle-btn').forEach(function (btn) {
      btn.addEventListener('click', toggleTheme);
    });

    // Mobile drawer
    var menuBtn = document.getElementById('mobile-menu-btn');
    var closeBtn = document.getElementById('sidebar-close-btn');
    var backdrop = document.getElementById('sidebar-backdrop');
    if (menuBtn) menuBtn.addEventListener('click', function () { setSidebarOpen(true); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setSidebarOpen(false); });
    if (backdrop) backdrop.addEventListener('click', function () { setSidebarOpen(false); });

    // Search triggers
    var searchBtn = document.getElementById('search-trigger');
    var mobileSearchBtn = document.getElementById('mobile-search-btn');
    var searchBackdrop = document.getElementById('search-backdrop');
    var searchInput = document.getElementById('search-input');

    if (searchBtn) searchBtn.addEventListener('click', openSearchModal);
    if (mobileSearchBtn) mobileSearchBtn.addEventListener('click', openSearchModal);
    if (searchBackdrop) searchBackdrop.addEventListener('click', closeSearchModal);

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        searchSelectedIdx = 0;
        renderSearchResults(searchInput.value);
      });
      searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (currentSearchMatches.length) {
            searchSelectedIdx = (searchSelectedIdx + 1) % currentSearchMatches.length;
            renderSearchResults(searchInput.value);
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (currentSearchMatches.length) {
            searchSelectedIdx = (searchSelectedIdx - 1 + currentSearchMatches.length) % currentSearchMatches.length;
            renderSearchResults(searchInput.value);
          }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          selectSearchMatch(searchSelectedIdx);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeSearchModal();
        }
      });
    }

    // Global keyboard shortcuts (Cmd/Ctrl+K and /)
    document.addEventListener('keydown', function (e) {
      var modal = document.getElementById('search-modal');
      var isModalOpen = modal && !modal.hidden;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isModalOpen) closeSearchModal();
        else openSearchModal();
        return;
      }

      if (e.key === 'Escape' && isModalOpen) {
        e.preventDefault();
        closeSearchModal();
        return;
      }

      if (e.key === '/' && !isModalOpen) {
        var tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
        if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
          e.preventDefault();
          openSearchModal();
        }
      }
    });

    window.addEventListener('hashchange', renderCurrentRoute);
    renderCurrentRoute();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
