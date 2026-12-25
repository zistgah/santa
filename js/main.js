/* SPDX-License-Identifier: GPL-3.0-only */
/* Story, text, poster artwork and marks: (c) 2026 Abhishek Choudhary, AyeAI. All rights reserved. */
/* Main orchestrator: wires config, 3D Satellite Earth Globe (AZ / Mah / ZB + zistgah/dome), 2D Map, Waves, Ticker & Workshop */
(function(global) {
  'use strict';

  var U = global.ZistgahUtils;
  var STOPS = global.ZISTGAH_STOPS || [];
  var ILM76 = global.ZISTGAH_ILM76 || [];

  function boot(ZCFG) {
    var currentStopIdx = 0;
    var waveNumber = 1;
    var flightTimer = null;
    var quantumMeridianEnabled = true;
    var activeLayer = ZCFG.default_layer || 'satellite';
    var activeView = ZCFG.default_view || 'globe';
    var worlds = Array.isArray(ZCFG.worlds) ? ZCFG.worlds : [];

    function isDeliveryDone() {
      if (ZCFG && ZCFG.delivery_completed === true) return true;
      var lastStop = STOPS[STOPS.length - 1];
      return lastStop ? U.getEffectiveNowMs() >= Date.parse(lastStop.iso) : false;
    }

    var isPostDeliveryMode = isDeliveryDone();

    // --- Initialize 3D Globe (default: Satellite Earth + zistgah/dome + Mah + ZB) ---
    var globeHost = document.getElementById('santaGlobe');
    var mapHost = document.getElementById('santaMap');
    var globe = null;
    var map2d = null;

    function onSelectWorld(world) {
      if (!world) return;
      document.querySelectorAll('.world-pill').forEach(function(b) {
        b.classList.toggle('active', b.getAttribute('data-world') === world.id);
      });
      var infoEl = document.getElementById('worldMetaLine');
      if (infoEl) {
        infoEl.textContent = world.label + ' | Pin: ' + (world.pin || 'Home') + ' | Gravity: ' + world.gravity + 'g | Embodiment: ' + world.embodiment;
      }
      U.showToast('Focused on ' + world.label + ' (' + world.gravity + 'g)');
    }

    function updateHudForStop(idx) {
      var st = STOPS[idx];
      if (!st) return;
      var pList = st.places || [];
      var cityNames = pList.map(function(p) { return p.name; }).slice(0, 5).join(', ');
      if (pList.length > 5) cityNames += ' +' + (pList.length - 5) + ' more';

      var titleEl = document.getElementById('hudStopTitle');
      var metaEl = document.getElementById('hudStopMeta');
      if (titleEl) {
        titleEl.textContent = (isPostDeliveryMode ? ('Apparition Wave #' + waveNumber + ' | ') : '') + 'Stop ' + st.idx + '/35: ' + st.name + ' (' + st.utc + ')';
      }
      if (metaEl) {
        metaEl.textContent = isPostDeliveryMode
          ? ('Delivery completed | 35 Zistgah Domes | ' + cityNames)
          : (st.iso.replace('T', ' ').replace('Z', ' UTC') + ' | ' + cityNames + ' | ' + st.note);
      }

      var slider = document.getElementById('routeSlider');
      if (slider) slider.value = String(idx);
      var gmaps = document.getElementById('gmapsLink');
      if (gmaps) gmaps.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(st.lat + ',' + st.lng);

      var qCountEl = document.getElementById('hudMeridianPlacesCount');
      var fCountEl = document.getElementById('hudFactoriesCount');
      if (qCountEl) {
        qCountEl.textContent = quantumMeridianEnabled
          ? ('\uD83D\uDEFA Quantum Tumtum: ' + pList.length + ' places on ' + st.utc + ' at once')
          : ('\uD83D\uDEFA Single-point focus: ' + st.name);
      }
      if (fCountEl) {
        var totalFactories = 0;
        var cap = isPostDeliveryMode ? STOPS.length : idx;
        for (var k = 0; k < cap; k++) totalFactories += (STOPS[k].places || [1]).length;
        fCountEl.textContent = isPostDeliveryMode
          ? ('\uD83C\uDFED ' + totalFactories + ' Open Toy Factories · 35 Domes (Wave #' + waveNumber + ')')
          : ('\uD83C\uDFED ' + totalFactories + ' Open Toy Factories left behind');
      }

      document.querySelectorAll('.stop-item').forEach(function(el, i) {
        el.classList.toggle('active', i === idx);
      });
    }

    function selectStop(idx, fly) {
      currentStopIdx = Math.max(0, Math.min(STOPS.length - 1, idx));
      if (globe) globe.focusStop(currentStopIdx, fly);
      if (map2d) map2d.focusStop(currentStopIdx, fly && activeView === 'map2d', waveNumber);
      updateHudForStop(currentStopIdx);
      if (typeof global.recordTumtumObservation === 'function') {
        global.recordTumtumObservation(currentStopIdx, false);
      }
    }

    function setViewMode(mode) {
      if (mode === 'globe' && !globe) {
        globe = global.ZistgahWorldsGlobe && global.ZistgahWorldsGlobe.create(globeHost, {
          stops: STOPS,
          worlds: worlds,
          defaultLayer: activeLayer,
          onSelectStop: function(i) { selectStop(i, true); },
          onSelectWorld: onSelectWorld
        });
        if (!globe) {
          mode = 'map2d';
          U.showToast('WebGL unavailable; switched to 2D Satellite Map');
        }
      }
      if (mode === 'map2d' && !map2d) {
        map2d = global.ZistgahMap2D && global.ZistgahMap2D.create('santaMap', {
          stops: STOPS,
          defaultLayer: activeLayer,
          isDeliveryDone: isDeliveryDone,
          onSelectStop: function(i, f) { selectStop(i, f); }
        });
      }

      activeView = mode;
      if (globeHost) globeHost.style.display = mode === 'globe' ? 'block' : 'none';
      if (mapHost) mapHost.style.display = mode === 'map2d' ? 'block' : 'none';

      var worldDock = document.getElementById('globeWorldDock');
      if (worldDock) worldDock.style.display = mode === 'globe' ? 'flex' : 'none';

      document.querySelectorAll('.view-btn').forEach(function(b) {
        b.classList.toggle('active', b.getAttribute('data-view') === mode);
      });

      if (mode === 'globe' && globe) {
        globe.resize();
        globe.focusStop(currentStopIdx, false);
      } else if (mode === 'map2d' && map2d) {
        map2d.invalidateSize();
        map2d.focusStop(currentStopIdx, false, waveNumber);
      }
    }

    function setLayer(key) {
      activeLayer = key;
      if (globe) globe.setLayer(key);
      if (map2d) map2d.setLayer(key);
      document.querySelectorAll('.layer-btn').forEach(function(b) {
        b.classList.toggle('active', b.getAttribute('data-layer') === key);
      });
    }

    function startApparitionWaves(intervalMs) {
      var btn = document.getElementById('playFlightBtn');
      var delay = intervalMs || ZCFG.apparition_wave_interval_ms || 3200;
      if (flightTimer) { global.clearInterval(flightTimer); flightTimer = null; }
      if (btn) btn.textContent = isPostDeliveryMode ? 'Pause Waves' : 'Pause Flight';
      flightTimer = global.setInterval(function() {
        var next = (currentStopIdx + 1) % STOPS.length;
        if (isPostDeliveryMode && next === 0) {
          waveNumber++;
          var badge = document.getElementById('replayBadge');
          if (badge) {
            badge.style.display = 'inline-block';
            badge.textContent = 'Delivery completed | Apparition Wave #' + waveNumber;
          }
        }
        selectStop(next, false);
        if (activeView === 'map2d' && map2d) map2d.panToStop(next);
      }, delay);
    }

    function syncToLiveClock() {
      var replayEl = document.getElementById('replayBadge');
      if (isDeliveryDone()) {
        isPostDeliveryMode = true;
        waveNumber = 1;
        if (replayEl) {
          replayEl.style.display = 'inline-block';
          replayEl.textContent = 'Delivery completed | Apparition Wave #1';
        }
        selectStop(currentStopIdx || 0, false);
        startApparitionWaves();
        return;
      }
      var now = U.getEffectiveNowMs();
      var best = 0;
      for (var i = 0; i < STOPS.length; i++) {
        if (Date.parse(STOPS[i].iso) <= now) best = i;
      }
      selectStop(best, true);
    }

    // Quantum mode toggle API
    global.setQuantumMeridianMode = function(enabled) {
      quantumMeridianEnabled = Boolean(enabled);
      if (map2d) {
        map2d.setQuantumMeridianMode(quantumMeridianEnabled);
        map2d.focusStop(currentStopIdx, false, waveNumber);
      }
      updateHudForStop(currentStopIdx);
      var qBtn = document.getElementById('qc-quantum');
      var sBtn = document.getElementById('qc-sleigh');
      var note = document.getElementById('qc-note');
      if (note) note.style.display = quantumMeridianEnabled ? 'block' : 'none';
      if (qBtn) {
        qBtn.style.background = quantumMeridianEnabled ? '#f59e0b' : '#334155';
        qBtn.style.color = quantumMeridianEnabled ? '#111' : '#fff';
      }
      if (sBtn) {
        sBtn.style.background = quantumMeridianEnabled ? '#334155' : '#f59e0b';
        sBtn.style.color = quantumMeridianEnabled ? '#fff' : '#111';
      }
    };

    // Timetable renderer
    function renderPraktanTimetable() {
      var box = document.getElementById('cycleTimetable');
      if (!box || !Array.isArray(ZCFG.cycles)) return;
      box.innerHTML = '';
      var nowMs = U.getEffectiveNowMs();
      var nextUnlockMs = null;
      var nextUnlockTitle = '';
      ZCFG.cycles.forEach(function(item) {
        var unlockMs = item.unlock_date ? Date.parse(item.unlock_date + 'T00:00:00Z') : null;
        var isLive = item.status === 'live' || (unlockMs !== null && nowMs >= unlockMs);
        if (!isLive && unlockMs !== null && (nextUnlockMs === null || unlockMs < nextUnlockMs)) {
          nextUnlockMs = unlockMs;
          nextUnlockTitle = item.title;
        }
        var card = document.createElement('div');
        card.style.cssText = 'background:#0f172a;border:1px solid ' + (isLive ? '#10b981' : '#334155') + ';border-radius:7px;padding:7px 9px;font-size:0.74rem;color:#e2e8f0;';
        card.innerHTML = '<div style="display:flex;justify-content:space-between;gap:6px;"><strong>' + U.escHtml(item.title) + '</strong><span style="color:' + (isLive ? '#6ee7b7' : '#fde68a') + ';font-weight:800;">' + (isLive ? 'LIVE' : 'SOON') + '</span></div>'
          + '<div style="color:#94a3b8;font-size:0.7rem;margin-top:2px;">' + U.escHtml(item.licence || '') + ' | ' + U.escHtml(item.power_source || '') + '</div>';
        box.appendChild(card);
      });
      var unlockEl = document.getElementById('praktanNextUnlock');
      if (unlockEl && nextUnlockMs !== null) {
        var localStr = new Date(nextUnlockMs).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
        unlockEl.textContent = 'Next unlock (' + nextUnlockTitle + '): ' + localStr + ' (your local time)';
      }
    }

    // Wire UI controls
    function openWorkshopTab(tabName) {
      var sp = document.getElementById('sidePanel');
      var db = document.getElementById('desktopToggleBtn');
      if (sp) {
        sp.classList.remove('collapsed');
        if (global.innerWidth < 900) sp.classList.add('mobile-open');
      }
      if (db) db.textContent = 'Hide Workshop Panel';
      var tabBtn = document.querySelector('.panel-tabs button[data-tab="' + tabName + '"]');
      if (tabBtn) tabBtn.click();
      global.setTimeout(function() {
        if (globe) globe.resize();
        if (map2d) map2d.invalidateSize();
      }, 280);
    }

    document.querySelectorAll('.layer-btn').forEach(function(btn) {
      btn.addEventListener('click', function() { setLayer(btn.getAttribute('data-layer')); });
    });
    document.querySelectorAll('.view-btn').forEach(function(btn) {
      btn.addEventListener('click', function() { setViewMode(btn.getAttribute('data-view')); });
    });
    document.querySelectorAll('.world-pill').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var wid = btn.getAttribute('data-world');
        if (activeView !== 'globe') setViewMode('globe');
        if (globe) globe.focusWorld(wid);
        var wObj = worlds.filter(function(w) { return w.id === wid; })[0];
        if (wObj) onSelectWorld(wObj);
      });
    });

    var slider = document.getElementById('routeSlider');
    if (slider) slider.addEventListener('input', function(e) { selectStop(parseInt(e.target.value, 10), true); });
    var prevBtn = document.getElementById('prevStopBtn');
    var nextBtn = document.getElementById('nextStopBtn');
    if (prevBtn) prevBtn.addEventListener('click', function() { selectStop((currentStopIdx - 1 + STOPS.length) % STOPS.length, true); });
    if (nextBtn) nextBtn.addEventListener('click', function() { selectStop((currentStopIdx + 1) % STOPS.length, true); });

    document.addEventListener('keydown', function(e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
      if (e.key === 'ArrowRight') selectStop((currentStopIdx + 1) % STOPS.length, true);
      if (e.key === 'ArrowLeft') selectStop((currentStopIdx - 1 + STOPS.length) % STOPS.length, true);
    });

    var liveBtn = document.getElementById('liveClockBtn');
    if (liveBtn) liveBtn.addEventListener('click', function() {
      if (flightTimer) { global.clearInterval(flightTimer); flightTimer = null; }
      syncToLiveClock();
      U.showToast(isPostDeliveryMode ? 'Running continuous apparition waves' : 'Synced to live UTC clock');
    });
    var playBtn = document.getElementById('playFlightBtn');
    if (playBtn) playBtn.addEventListener('click', function() {
      if (flightTimer) {
        global.clearInterval(flightTimer);
        flightTimer = null;
        playBtn.textContent = isPostDeliveryMode ? 'Resume Waves' : 'Fly Route';
        return;
      }
      startApparitionWaves(isPostDeliveryMode ? undefined : 1800);
    });

    // Side panel & mobile drawer
    var sidePanel = document.getElementById('sidePanel');
    var desktopBtn = document.getElementById('desktopToggleBtn');
    var mobileFab = document.getElementById('mobileGiftFab');
    if (desktopBtn) desktopBtn.addEventListener('click', function() {
      var collapsed = sidePanel.classList.toggle('collapsed');
      desktopBtn.textContent = collapsed ? 'Open Workshop Panel' : 'Hide Workshop Panel';
      global.setTimeout(function() { if (globe) globe.resize(); if (map2d) map2d.invalidateSize(); }, 280);
    });
    if (mobileFab) mobileFab.addEventListener('click', function() {
      sidePanel.classList.add('mobile-open');
      sidePanel.classList.remove('collapsed');
    });
    var closeBtn = document.getElementById('closePanelBtn');
    if (closeBtn) closeBtn.addEventListener('click', function() {
      if (global.innerWidth < 900) {
        sidePanel.classList.remove('mobile-open');
      } else {
        sidePanel.classList.add('collapsed');
        if (desktopBtn) desktopBtn.textContent = 'Open Workshop Panel';
        global.setTimeout(function() { if (globe) globe.resize(); if (map2d) map2d.invalidateSize(); }, 280);
      }
    });

    document.querySelectorAll('.panel-tabs button').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var tab = btn.getAttribute('data-tab');
        document.querySelectorAll('.panel-tabs button').forEach(function(b) { b.classList.toggle('active', b === btn); });
        document.querySelectorAll('.tab-pane').forEach(function(p) { p.classList.toggle('active', p.id === 'pane-' + tab); });
      });
    });

    // Mobile folded controls
    var discBtn = document.getElementById('mobFullDiscBtn');
    var discEl = document.getElementById('intl-disclaimer');
    var optBtn = document.getElementById('mobOptionsBtn');
    var popEl = document.getElementById('mobile-options-popover');
    var prakBtn = document.getElementById('mobPraktanBtn');
    var prakEl = document.getElementById('praktan-banner');
    if (discBtn && discEl) discBtn.addEventListener('click', function() {
      var open = discEl.classList.toggle('mobile-open');
      discBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      discBtn.textContent = open ? 'Hide' : 'Full';
      if (globe) globe.resize();
      if (map2d) map2d.invalidateSize();
    });
    if (prakBtn && prakEl) prakBtn.addEventListener('click', function() {
      prakBtn.classList.toggle('active', prakEl.classList.toggle('mobile-open'));
      if (globe) globe.resize();
      if (map2d) map2d.invalidateSize();
    });
    if (optBtn && popEl) optBtn.addEventListener('click', function() {
      optBtn.classList.toggle('active', popEl.classList.toggle('open'));
    });

    // Initialize reusable modules
    if (global.ZistgahWorkshop) {
      global.ZistgahWorkshop.init({
        STOPS: STOPS,
        ILM76: ILM76,
        ZCFG: ZCFG,
        utils: U,
        selectStop: selectStop,
        renderPraktanTimetable: renderPraktanTimetable
      });
    }
    if (global.ZistgahQuantumWaves) {
      global.ZistgahQuantumWaves.init({
        stops: STOPS,
        selectStop: selectStop,
        getCurrentIdx: function() { return currentStopIdx; }
      });
    }
    if (global.ZistgahEcosystemTicker) {
      global.ZistgahEcosystemTicker.init({
        messages: ZCFG.ecosystem_messages || [],
        intervalMs: 7500,
        onJumpTab: openWorkshopTab
      });
    }

    // Bind QC buttons
    var qBtn = document.getElementById('qc-quantum');
    var sBtn = document.getElementById('qc-sleigh');
    if (qBtn) qBtn.onclick = function() { global.setQuantumMeridianMode(true); };
    if (sBtn) sBtn.onclick = function() { global.setQuantumMeridianMode(false); };

    // Boot default view: 3D Satellite Earth Globe with Zistgah Domes + Mah + ZB
    setViewMode(activeView);
    setLayer(activeLayer);
    syncToLiveClock();
    global.setQuantumMeridianMode(true);
  }

  U.loadConfig('config/santa-config.json').then(boot);
})(window);
