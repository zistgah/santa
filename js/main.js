/* SPDX-License-Identifier: GPL-3.0-only */
/* Story, text, poster artwork and marks: (c) 2026 Abhishek Choudhary, AyeAI. All rights reserved. */
/* Main orchestrator (v5.0): full-viewport stage, all panels collapsed by default, icon dock with intention gates, on-demand Satellite Data + Satellites, Chakra Orrery */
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
    var externalConsentGiven = false;
    var satelliteApproved = false;
    var activeImdChannel = 'ir1';
    var satRefreshTimer = null;
    var flightRefreshTimer = null;
    var activeLayer = ZCFG.default_layer || 'satellite';
    var activeView = ZCFG.default_view || 'globe';
    var activeWorldId = 'earth';
    var worlds = Array.isArray(ZCFG.worlds) ? ZCFG.worlds : [];

    var globeHost = document.getElementById('santaGlobe');
    var mapHost = document.getElementById('santaMap');
    var orreryHost = document.getElementById('santaOrrery');
    var globe = null;
    var map2d = null;
    var orrery = null;

    function isDeliveryDone() {
      if (ZCFG && ZCFG.delivery_completed === true) return true;
      var lastStop = STOPS[STOPS.length - 1];
      return lastStop ? U.getEffectiveNowMs() >= Date.parse(lastStop.iso) : false;
    }

    var isPostDeliveryMode = isDeliveryDone();

    // --- Reusable Intention Gate Modal ---
    var gate = global.ZistgahIntentionGate ? global.ZistgahIntentionGate.create() : { ask: function(o) { if (o && o.onConfirm) o.onConfirm(); }, close: function() {} };
    var askIntention = gate.ask;
    var closeIntention = gate.close;

    // --- Folded Popover Controller (all closed by default) ---
    function closeAllPopovers() {
      document.querySelectorAll('.icon-popover.open').forEach(function(el) { el.classList.remove('open'); });
      document.querySelectorAll('.dock-icon.active').forEach(function(el) { el.classList.remove('active'); });
    }

    function togglePopover(popoverId, iconBtn) {
      var pop = document.getElementById(popoverId);
      if (!pop) return;
      var wasOpen = pop.classList.contains('open');
      closeAllPopovers();
      if (!wasOpen) {
        pop.classList.add('open');
        if (iconBtn) iconBtn.classList.add('active');
      }
    }

    // --- World Selection ---
    function onSelectWorld(world) {
      if (!world) return;
      activeWorldId = world.id || 'earth';
      document.querySelectorAll('.world-pill').forEach(function(b) {
        b.classList.toggle('active', b.getAttribute('data-world') === world.id);
      });
      var infoEl = document.getElementById('worldMetaLine');
      if (infoEl) {
        infoEl.textContent = world.label + ' | Pin: ' + (world.pin || 'Home') + ' | Gravity: ' + world.gravity + 'g | Embodiment: ' + world.embodiment;
      }
      U.showToast('Focused on ' + world.label + ' (' + world.gravity + 'g)');
    }

    // --- HUD Stop Update ---
    function updateHudForStop(idx) {
      var st = STOPS[idx];
      if (!st) return;
      var pList = st.places || [];
      var cityNames = pList.map(function(p) { return p.name; }).slice(0, 5).join(', ');
      if (pList.length > 5) cityNames += ' +' + (pList.length - 5) + ' more';

      var titleEl = document.getElementById('hudStopTitle');
      var metaEl = document.getElementById('hudStopMeta');
      if (titleEl) {
        titleEl.textContent = (isPostDeliveryMode ? ('Wave #' + waveNumber + ' | ') : '') + 'Stop ' + st.idx + '/35: ' + st.name + ' (' + st.utc + ')';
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
          ? ('Quantum Tumtum: ' + pList.length + ' places on ' + st.utc + ' at once')
          : ('Single-point focus: ' + st.name);
      }
      if (fCountEl) {
        var totalFactories = 0;
        var cap = isPostDeliveryMode ? STOPS.length : idx;
        for (var k = 0; k < cap; k++) totalFactories += (STOPS[k].places || [1]).length;
        fCountEl.textContent = isPostDeliveryMode
          ? (totalFactories + ' Open Toy Factories · 35 Domes (Wave #' + waveNumber + ')')
          : (totalFactories + ' Open Toy Factories left behind');
      }

      document.querySelectorAll('.stop-item').forEach(function(el, i) {
        el.classList.toggle('active', i === idx);
      });

      var pillText = document.getElementById('liveWaveText');
      if (pillText) {
        pillText.textContent = (isPostDeliveryMode ? ('Wave #' + waveNumber + ' · ') : '') + 'Stop ' + st.idx + '/35 ' + st.name.split(',')[0] + ' (' + st.utc + ') · 197 Toy Factories';
      }
    }

    function selectStop(idx, fly) {
      currentStopIdx = Math.max(0, Math.min(STOPS.length - 1, idx));
      if (globe) globe.focusStop(currentStopIdx, fly);
      if (map2d) map2d.focusStop(currentStopIdx, fly && activeView === 'map2d', waveNumber);
      updateHudForStop(currentStopIdx);
      if (typeof global.recordTumtumObservation === 'function') {
        global.recordTumtumObservation(currentStopIdx, false);
      }
      if (externalConsentGiven && fly) {
        refreshLocalWeather();
      }
    }

    // --- View Switcher: 3D Globe (default) | 2D Map | Chakra Orrery ---
    function setViewMode(mode) {
      // Reveal target host BEFORE initializing WebGL/Leaflet so clientWidth/clientHeight are non-zero
      if (globeHost) globeHost.style.display = mode === 'globe' ? 'block' : 'none';
      if (mapHost) mapHost.style.display = mode === 'map2d' ? 'block' : 'none';
      if (orreryHost) orreryHost.style.display = mode === 'orrery' ? 'block' : 'none';

      if (mode === 'globe' && !globe) {
        globe = global.ZistgahWorldsGlobe && global.ZistgahWorldsGlobe.create(globeHost, {
          stops: STOPS,
          worlds: worlds,
          defaultLayer: activeLayer,
          autoLoadSatellite: satelliteApproved,
          onSelectStop: function(i) {
            selectStop(i, true);
            if (global.ZistgahDomePortal && STOPS[i]) global.ZistgahDomePortal.openDomeForStop(STOPS[i]);
          },
          onSelectWorld: onSelectWorld
        });
        if (!globe) {
          mode = 'map2d';
          if (globeHost) globeHost.style.display = 'none';
          if (mapHost) mapHost.style.display = 'block';
          U.showToast('Switched to 2D Map');
        }
      }
      if (mode === 'map2d' && !map2d) {
        map2d = global.ZistgahMap2D && global.ZistgahMap2D.create('santaMap', {
          stops: STOPS,
          defaultLayer: satelliteApproved ? 'satellite' : 'street',
          isDeliveryDone: isDeliveryDone,
          onSelectStop: function(i, f) { selectStop(i, f); }
        });
      }
      if (mode === 'orrery' && !orrery) {
        populateOrreryBodySelect();
        var urlParams = typeof URLSearchParams !== 'undefined' ? new URLSearchParams(global.location.search || '') : null;
        var initBody = (urlParams && urlParams.get('body')) || (activeWorldId === 'moon' ? 'Moon' : (activeWorldId === 'mars' ? 'Mars' : 'Earth'));
        orrery = global.ZistgahChakraOrrery && global.ZistgahChakraOrrery.create(orreryHost, {
          initialBody: initBody
        });
        if (!orrery) {
          U.showToast('Could not start Orrery');
          return;
        }
      }

      activeView = mode;

      var orreryControls = document.getElementById('orreryHud');
      if (orreryControls) orreryControls.style.display = mode === 'orrery' ? 'flex' : 'none';
      var chakraCard = document.getElementById('chakraAlmanacCard');
      if (chakraCard) chakraCard.style.display = mode === 'orrery' ? 'block' : 'none';
      var wavePill = document.getElementById('liveWavePill');
      if (wavePill) wavePill.style.display = mode === 'orrery' ? 'none' : 'flex';

      document.querySelectorAll('.view-btn').forEach(function(b) {
        b.classList.toggle('active', b.getAttribute('data-view') === mode);
      });

      if (mode === 'globe' && globe) {
        globe.resize();
        globe.focusStop(currentStopIdx, false);
      } else if (mode === 'map2d' && map2d) {
        map2d.invalidateSize();
        map2d.focusStop(currentStopIdx, false, waveNumber);
      } else if (mode === 'orrery' && orrery) {
        orrery.resize();
      }
    }

    // --- Single Once-Per-Session Consent for ALL External Live Data (ZERO nagging on every click!) ---
    function ensureExternalConsent(onReady) {
      if (externalConsentGiven) {
        if (onReady) onReady();
        return;
      }
      askIntention({
        title: 'Enable Live External Data & Weather Satellite',
        body: 'Confirm once for this session to load live external feeds: IMD Mausam INSAT-3D weather satellite (mausam.imd.gov.in), RainViewer global IR clouds, Esri Satellite Earth, real satellites (WhereTheISS.at + CelesTrak NORAD GP), and real ADS-B flights (OpenSky / adsb.lol). Zero personal data is sent.',
        disclaimer: 'Disclaimer: Contains AI. Under adult supervision only. External imagery and telemetry come from third-party public services and are for educational viewing, not navigation or safety-critical use.',
        confirmLabel: 'Confirm Once & Load Live Data',
        isLocal: false,
        onConfirm: function() {
          externalConsentGiven = true;
          satelliteApproved = true;
          var satBtn = document.getElementById('dockSatBtn');
          if (satBtn) satBtn.classList.add('enabled');
          if (onReady) onReady();
        }
      });
    }

    function loadImdImage(ch) {
      var F = global.ZistgahLiveFeeds;
      if (!F || !F.IMD_PRODUCTS[ch]) return;
      activeImdChannel = ch;
      var img = document.getElementById('imdSatImg');
      if (img) {
        img.src = F.IMD_PRODUCTS[ch].url + '?t=' + Date.now();
        img.style.display = 'block';
      }
      U.showToast('Loaded live ' + F.IMD_PRODUCTS[ch].label);
    }

    function refreshRealSatellites() {
      var F = global.ZistgahLiveFeeds;
      var stEl = document.getElementById('liveSatStatus');
      if (!F) return;
      if (stEl) stEl.textContent = 'Fetching real ISS + INSAT-3D / NOAA satellites...';
      Promise.all([
        F.fetchLiveISS().catch(function() { return null; }),
        F.fetchRealWeatherSatellites(28).catch(function() { return []; })
      ]).then(function(res) {
        var iss = res[0];
        var sats = res[1] || [];
        if (iss) sats.unshift(iss);
        if (globe && globe.setRealSatellites) globe.setRealSatellites(sats);
        if (map2d && map2d.setRealSatellites) map2d.setRealSatellites(sats);
        var insatNames = sats.filter(function(s) { return String(s.name).toUpperCase().indexOf('INSAT') !== -1; }).map(function(s) { return s.name; });
        var issTxt = iss ? ('ISS: ' + iss.lat.toFixed(1) + ', ' + iss.lng.toFixed(1) + ' (' + Math.round(iss.altKm) + ' km, ' + Math.round(iss.velKmh) + ' km/h)') : 'ISS unavailable';
        if (stEl) stEl.textContent = 'LIVE (' + sats.length + ' real sats) | ' + issTxt + (insatNames.length ? (' | ' + insatNames.slice(0, 3).join(', ')) : '');
      });
    }

    function refreshRealFlights() {
      var F = global.ZistgahLiveFeeds;
      var flEl = document.getElementById('liveFlightStatus');
      if (!F) return;
      if (flEl) flEl.textContent = 'Loading real ADS-B aircraft onto Globe & Map...';
      F.fetchRealFlights().then(function(res) {
        if (res.flights && res.flights.length) {
          if (globe && globe.setRealFlights) globe.setRealFlights(res.flights);
          if (map2d && map2d.setRealFlights) map2d.setRealFlights(res.flights);
          var ts = res.updatedUtc ? (' · ' + res.updatedUtc.replace('T', ' ').replace('Z', ' UTC')) : '';
          if (flEl) flEl.textContent = 'LIVE: ' + res.flights.length + ' real ADS-B aircraft plotted (' + res.source + ts + ')';
        } else {
          if (flEl) flEl.textContent = 'No ADS-B aircraft loaded yet; retry in a moment.';
        }
      });
    }

    function refreshLocalWeather() {
      var F = global.ZistgahLiveFeeds;
      var cityEl = document.getElementById('localWeatherCity');
      var statsEl = document.getElementById('localWeatherStats');
      var st = STOPS[currentStopIdx];
      if (!F || !st || !statsEl) return;
      if (cityEl) cityEl.textContent = st.name + ' — Live Weather & Air Quality (Open-Meteo)';
      statsEl.textContent = 'Fetching live weather & AQI...';
      F.fetchLocalWeatherAndAqi(st.lat, st.lng).then(function(w) {
        var parts = [];
        if (w.tempC !== null) parts.push('Temp: ' + w.tempC + ' °C');
        if (w.humidity !== null) parts.push('RH: ' + w.humidity + '%');
        if (w.windKmh !== null) parts.push('Wind: ' + w.windKmh + ' km/h');
        if (w.rainMm !== null) parts.push('Rain: ' + w.rainMm + ' mm');
        if (w.aqi !== null) parts.push('US AQI: ' + w.aqi);
        if (w.pm25 !== null) parts.push('PM2.5: ' + w.pm25 + ' µg/m³');
        if (w.uv !== null) parts.push('UV: ' + w.uv);
        statsEl.textContent = parts.length ? parts.join(' · ') : 'Weather telemetry unavailable for this stop.';
      });
    }

    function applyNasaGibsLayer(key) {
      var F = global.ZistgahLiveFeeds;
      if (!F) return;
      var cfg = F.NASA_GIBS_LAYERS[key];
      if (!cfg) return;
      U.showToast('Loading ' + cfg.label + '...');
      if (globe && globe.setWeatherCloudTexture) {
        F.loadNasaGibsGlobeTexture(key, function(tex) {
          globe.setWeatherCloudTexture(tex);
          U.showToast('Applied ' + cfg.label + ' on 3D Globe');
        });
      }
      if (map2d && map2d.setWeatherTileOverlay) {
        map2d.setWeatherTileOverlay(F.getNasaGibsTileTemplate(key), { opacity: cfg.opacity, attribution: cfg.attribution });
      }
    }

    function requestSatelliteData() {
      ensureExternalConsent(function() {
        togglePopover('popLive', document.getElementById('dockSatBtn'));
        loadImdImage(activeImdChannel);
        refreshLocalWeather();
        if (globe) globe.enableSatelliteData();
        if (map2d) map2d.setLayer('satellite');
        refreshRealSatellites();
        refreshRealFlights();
        if (global.ZistgahLiveFeeds && globe && globe.setWeatherCloudTexture) {
          global.ZistgahLiveFeeds.loadRainViewerIRCloudTexture(function(tex) {
            globe.setWeatherCloudTexture(tex);
          });
        }
        if (!satRefreshTimer) {
          satRefreshTimer = global.setInterval(refreshRealSatellites, 20000);
        }
        if (!flightRefreshTimer) {
          flightRefreshTimer = global.setInterval(refreshRealFlights, 60000);
        }
      });
    }

    function setLayer(key) {
      if (key === 'satellite' && !satelliteApproved) {
        requestSatelliteData();
        return;
      }
      activeLayer = key;
      if (globe) globe.setLayer(key);
      if (map2d) map2d.setLayer(key);
      document.querySelectorAll('.layer-btn').forEach(function(b) {
        b.classList.toggle('active', b.getAttribute('data-layer') === key);
      });
    }

    // --- Continuous Post-Delivery Apparition Waves ---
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
            badge.textContent = 'Delivery completed | Wave #' + waveNumber;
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
          replayEl.textContent = 'Delivery completed | Wave #1';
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

    global.setQuantumMeridianMode = function(enabled) {
      quantumMeridianEnabled = Boolean(enabled);
      if (map2d) {
        map2d.setQuantumMeridianMode(quantumMeridianEnabled);
        map2d.focusStop(currentStopIdx, false, waveNumber);
      }
      updateHudForStop(currentStopIdx);
    };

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
        unlockEl.textContent = 'Next unlock (' + nextUnlockTitle + '): ' + new Date(nextUnlockMs).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
      }
    }

    function openWorkshopTab(tabName) {
      closeAllPopovers();
      var sp = document.getElementById('sidePanel');
      if (sp) {
        sp.classList.remove('collapsed');
        sp.classList.add('mobile-open');
      }
      var tabBtn = document.querySelector('.panel-tabs button[data-tab="' + tabName + '"]');
      if (tabBtn) tabBtn.click();
      global.setTimeout(function() {
        if (globe) globe.resize();
        if (map2d) map2d.invalidateSize();
        if (orrery) orrery.resize();
      }, 280);
    }

    // --- Wire Edge Icon Dock (LOCAL PANELS OPEN IN 1 CLICK! External data confirms ONCE per session!) ---
    var rBtn = document.getElementById('dockRouteBtn');
    if (rBtn) rBtn.addEventListener('click', function() { togglePopover('popRoute', rBtn); });
    var wBtn = document.getElementById('dockWorldsBtn');
    if (wBtn) wBtn.addEventListener('click', function() { togglePopover('popWorlds', wBtn); });
    var satDockBtn = document.getElementById('dockSatBtn');
    if (satDockBtn) satDockBtn.addEventListener('click', requestSatelliteData);
    var oBtn = document.getElementById('dockOrreryBtn');
    if (oBtn) oBtn.addEventListener('click', function() { closeAllPopovers(); setViewMode('orrery'); });
    var eBtn = document.getElementById('dockEcosystemBtn');
    if (eBtn) eBtn.addEventListener('click', function() { togglePopover('popEcosystem', eBtn); });
    var wsBtn = document.getElementById('dockWorkshopBtn');
    if (wsBtn) wsBtn.addEventListener('click', function() { openWorkshopTab('route'); });
    var tBtn = document.getElementById('dockTranslateBtn');
    if (tBtn) tBtn.addEventListener('click', function() {
      ensureExternalConsent(function() {
        togglePopover('popTranslate', tBtn);
        if (!document.getElementById('gtrans-script')) {
          global.googleTranslateElementInit = function() {
            new google.translate.TranslateElement({ pageLanguage: 'en', layout: google.translate.TranslateElement.InlineLayout.SIMPLE }, 'google_translate_element');
          };
          var sc = document.createElement('script');
          sc.id = 'gtrans-script';
          sc.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
          sc.async = true;
          document.body.appendChild(sc);
        }
      });
    });

    // Wire Live Data Popover buttons
    var liveEsriBtn = document.getElementById('liveEsriBtn');
    if (liveEsriBtn) liveEsriBtn.addEventListener('click', function() {
      if (globe) globe.enableSatelliteData();
      if (map2d) map2d.setLayer('satellite');
      U.showToast('Esri Satellite Earth loaded');
    });
    var liveCloudsBtn = document.getElementById('liveCloudsBtn');
    if (liveCloudsBtn) liveCloudsBtn.addEventListener('click', function() {
      if (global.ZistgahLiveFeeds && globe && globe.setWeatherCloudTexture) {
        global.ZistgahLiveFeeds.loadRainViewerIRCloudTexture(function(tex) {
          globe.setWeatherCloudTexture(tex);
          U.showToast('Loaded live RainViewer Global IR weather clouds');
        });
      }
    });
    document.querySelectorAll('[data-gibs]').forEach(function(b) {
      b.addEventListener('click', function() { applyNasaGibsLayer(b.getAttribute('data-gibs')); });
    });
    var clearOvBtn = document.getElementById('liveClearOverlayBtn');
    if (clearOvBtn) clearOvBtn.addEventListener('click', function() {
      if (globe && globe.setWeatherCloudTexture) globe.setWeatherCloudTexture(null);
      if (map2d && map2d.setWeatherTileOverlay) map2d.setWeatherTileOverlay(null);
      if (map2d && map2d.setImdOverlay) map2d.setImdOverlay(null);
      U.showToast('Cleared weather overlays');
    });
    var liveSatsBtn = document.getElementById('liveSatsBtn');
    if (liveSatsBtn) liveSatsBtn.addEventListener('click', refreshRealSatellites);
    var liveFlightsBtn = document.getElementById('liveFlightsBtn');
    if (liveFlightsBtn) liveFlightsBtn.addEventListener('click', refreshRealFlights);
    document.querySelectorAll('[data-imd-ch]').forEach(function(b) {
      b.addEventListener('click', function() { loadImdImage(b.getAttribute('data-imd-ch')); });
    });
    var imdMapBtn = document.getElementById('imdMapOverlayBtn');
    if (imdMapBtn) imdMapBtn.addEventListener('click', function() {
      setViewMode('map2d');
      var F = global.ZistgahLiveFeeds;
      if (map2d && map2d.setImdOverlay && F && F.IMD_PRODUCTS[activeImdChannel]) {
        map2d.setImdOverlay(F.IMD_PRODUCTS[activeImdChannel].url, F.IMD_BOUNDS);
        U.showToast('Overlaid live IMD INSAT-3D on 2D Map');
      }
    });

    // Close buttons inside popovers
    document.querySelectorAll('[data-close-pop]').forEach(function(btn) {
      btn.addEventListener('click', closeAllPopovers);
    });

    // Disclaimer expand/collapse button
    var discBtn = document.getElementById('mobFullDiscBtn');
    var discFull = document.getElementById('discFullPanel');
    if (discBtn && discFull) {
      discBtn.addEventListener('click', function() {
        var open = discFull.classList.toggle('open');
        discBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        discBtn.textContent = open ? 'Hide' : 'Full';
      });
    }

    // Populate 76-Body Grouped Selector for CHAKRA 3D Solar System Sky View & User Craft
    function populateOrreryBodySelect() {
      var sel = document.getElementById('orreryBodySelect');
      var CAT = global.ZistgahSolarCatalog;
      if (!sel || !CAT || sel.options.length > 0) return;
      var groups = {};
      var order = [];
      function add(def) {
        var g = def.group || (def.parent ? (def.parent + ' Moons') : 'Solar System');
        if (!groups[g]) { groups[g] = []; order.push(g); }
        groups[g].push(def);
      }
      (CAT.PLANETS || []).forEach(add);
      (CAT.MINOR_BODIES || []).forEach(add);
      (CAT.MOONS || []).forEach(add);

      order.forEach(function(gName) {
        var og = document.createElement('optgroup');
        og.label = gName + ' (' + groups[gName].length + ')';
        groups[gName].forEach(function(d) {
          var opt = document.createElement('option');
          opt.value = d.id;
          opt.textContent = (d.glyph ? d.glyph + ' ' : '') + d.name;
          og.appendChild(opt);
        });
        sel.appendChild(og);
      });
      sel.value = 'Earth';
    }

    // Wire CHAKRA 3D Solar System Sky View & First-Person User Craft Controls
    var orrBodySel = document.getElementById('orreryBodySelect');
    var orrFlyBtn = document.getElementById('orreryFlyToBtn');
    var orrHorBtn = document.getElementById('orreryHorizonBtn');
    var orrScaleBtn = document.getElementById('orreryScaleBtn');
    var orrOrbitsBtn = document.getElementById('orreryOrbitsBtn');
    var orrSkyBtn = document.getElementById('orrerySkyBtn');
    var orrPlayBtn = document.getElementById('orreryPlayBtn');
    var orrBackBtn = document.getElementById('orreryBackBtn');
    var orrFovSlider = document.getElementById('orreryFovSlider');
    var orrFovLbl = document.getElementById('orreryFovLbl');
    var almMinBtn = document.getElementById('chakraAlmanacMinBtn');
    var almInner = document.getElementById('chakraAlmanacInner');

    if (orrBodySel) orrBodySel.addEventListener('change', function() {
      if (orrery && orrery.selectBody) orrery.selectBody(orrBodySel.value);
    });
    if (orrFlyBtn) orrFlyBtn.addEventListener('click', function() {
      if (orrery && orrery.flyToBody && orrBodySel) orrery.flyToBody(orrBodySel.value);
    });
    if (orrHorBtn) orrHorBtn.addEventListener('click', function() {
      if (orrery && orrery.toggleHorizonMode) orrery.toggleHorizonMode();
    });

    var scaleSteps = [1, 50, 400];
    var scaleIdx = 0;
    if (orrScaleBtn) orrScaleBtn.addEventListener('click', function() {
      scaleIdx = (scaleIdx + 1) % scaleSteps.length;
      var mult = scaleSteps[scaleIdx];
      if (orrery && orrery.setBodyScale) orrery.setBodyScale(mult);
      orrScaleBtn.textContent = mult === 1 ? 'Scale: 1× True' : ('Scale: ' + mult + '× Body');
    });
    if (orrOrbitsBtn) orrOrbitsBtn.addEventListener('click', function() {
      if (!orrery || !orrery.setOrbitsVisible) return;
      var next = !orrery.isOrbitsVisible();
      orrery.setOrbitsVisible(next);
      orrOrbitsBtn.classList.toggle('active', next);
    });
    if (orrSkyBtn) orrSkyBtn.addEventListener('click', function() {
      if (!orrery || !orrery.setSkyLabelsVisible) return;
      var next = !orrery.isSkyLabelsVisible();
      orrery.setSkyLabelsVisible(next);
      orrSkyBtn.classList.toggle('active', next);
    });
    if (orrPlayBtn) orrPlayBtn.addEventListener('click', function() {
      if (!orrery) return;
      var next = !orrery.isPlaying();
      orrery.setPlaying(next);
      orrPlayBtn.textContent = next ? 'Pause' : 'Play';
      orrPlayBtn.classList.toggle('active', next);
    });
    if (orrFovSlider) orrFovSlider.addEventListener('input', function(e) {
      var fv = parseFloat(e.target.value);
      if (orrFovLbl) orrFovLbl.textContent = Math.round(fv) + '°';
      if (orrery && orrery.setFov) orrery.setFov(fv);
    });
    if (almMinBtn && almInner) almMinBtn.addEventListener('click', function() {
      var hidden = almInner.style.display === 'none';
      almInner.style.display = hidden ? 'block' : 'none';
      almMinBtn.textContent = hidden ? '−' : '+';
      almMinBtn.setAttribute('aria-expanded', hidden ? 'true' : 'false');
    });
    if (orrBackBtn) orrBackBtn.addEventListener('click', function() { setViewMode('globe'); });

    // First-person User Craft Flight Controls (0 to 1,000 c)
    var craftFlyBtn = document.getElementById('craftFlyBtn');
    var craftHaltBtn = document.getElementById('craftHaltBtn');
    var craftRevBtn = document.getElementById('craftRevBtn');
    var craftSpSlider = document.getElementById('craftSpeedSlider');
    if (craftFlyBtn) craftFlyBtn.addEventListener('click', function() {
      if (orrery && orrery.toggleCruise) orrery.toggleCruise(1);
    });
    if (craftRevBtn) craftRevBtn.addEventListener('click', function() {
      if (orrery && orrery.toggleCruise) orrery.toggleCruise(-1);
    });
    if (craftHaltBtn) craftHaltBtn.addEventListener('click', function() {
      if (orrery && orrery.haltCraft) orrery.haltCraft();
    });
    if (craftSpSlider) craftSpSlider.addEventListener('input', function(e) {
      if (orrery && orrery.setSpeedC) orrery.setSpeedC(Math.pow(10, parseFloat(e.target.value)));
    });
    document.querySelectorAll('[data-speed-c]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var cVal = parseFloat(btn.getAttribute('data-speed-c'));
        if (orrery && orrery.setSpeedC) orrery.setSpeedC(cVal);
      });
    });

    var orrSlider = document.getElementById('orreryEpochSlider');
    var orrToday = document.getElementById('orreryTodayBtn');
    if (orrSlider) orrSlider.addEventListener('input', function(e) {
      if (orrery && orrery.setDaysOffset) {
        orrery.setPlaying(false);
        if (orrPlayBtn) { orrPlayBtn.textContent = 'Play'; orrPlayBtn.classList.remove('active'); }
        orrery.setDaysOffset(parseFloat(e.target.value));
      }
    });
    if (orrToday) orrToday.addEventListener('click', function() {
      if (orrSlider) orrSlider.value = '0';
      if (orrery && orrery.resetEpoch) orrery.resetEpoch();
    });
    if (global.ZistgahDomePortal) global.ZistgahDomePortal.init();

    // Wire Live Wave Pill Quick Controls & Viral Share / Postcard
    function currentShareState() {
      var st = STOPS[currentStopIdx] || STOPS[0];
      return {
        view: activeView,
        world: activeWorldId,
        stopIdx: currentStopIdx,
        headline: 'Wave #' + waveNumber + ' · Stop ' + st.idx + '/35 ' + st.name.split(',')[0],
        subline: '35 Zistgah Domes · 197 Open Toy Factories · AZ, Mah & ZB'
      };
    }
    var pillPrev = document.getElementById('pillPrevBtn');
    var pillNext = document.getElementById('pillNextBtn');
    var pillShare = document.getElementById('pillShareBtn');
    var pillPostcard = document.getElementById('pillPostcardBtn');
    if (pillPrev) pillPrev.addEventListener('click', function() { selectStop((currentStopIdx - 1 + STOPS.length) % STOPS.length, true); });
    if (pillNext) pillNext.addEventListener('click', function() { selectStop((currentStopIdx + 1) % STOPS.length, true); });
    if (pillShare) pillShare.addEventListener('click', function() {
      if (global.ZistgahShare) global.ZistgahShare.shareCurrent(currentShareState(), U);
    });
    if (pillPostcard) pillPostcard.addEventListener('click', function() {
      if (global.ZistgahShare) {
        global.ZistgahShare.downloadPostcard(currentShareState());
        U.showToast('Downloaded 1200x630 offline PNG postcard');
      }
    });

    // Standard controls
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
      if (e.key === 'Escape') { closeIntention(); closeAllPopovers(); return; }
      if (activeView === 'orrery') return;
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

    // Side panel close (starts collapsed by default!)
    var sidePanel = document.getElementById('sidePanel');
    var closeBtn = document.getElementById('closePanelBtn');
    if (closeBtn && sidePanel) closeBtn.addEventListener('click', function() {
      sidePanel.classList.add('collapsed');
      sidePanel.classList.remove('mobile-open');
      global.setTimeout(function() { if (globe) globe.resize(); if (map2d) map2d.invalidateSize(); if (orrery) orrery.resize(); }, 280);
    });

    document.querySelectorAll('.panel-tabs button').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var tab = btn.getAttribute('data-tab');
        document.querySelectorAll('.panel-tabs button').forEach(function(b) { b.classList.toggle('active', b === btn); });
        document.querySelectorAll('.tab-pane').forEach(function(p) { p.classList.toggle('active', p.id === 'pane-' + tab); });
      });
    });

    // Initialize reusable modules
    if (global.ZistgahWorkshop) {
      global.ZistgahWorkshop.init({
        STOPS: STOPS, ILM76: ILM76, ZCFG: ZCFG, utils: U,
        selectStop: selectStop,
        renderPraktanTimetable: renderPraktanTimetable
      });
    }
    if (global.ZistgahQuantumWaves) {
      global.ZistgahQuantumWaves.init({
        stops: STOPS, selectStop: selectStop,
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

    // Boot full-viewport stage (honoring optional deep links ?view=...&world=...&stop=...)
    var deep = global.ZistgahShare ? global.ZistgahShare.parseDeepLink() : {};
    if (typeof deep.stopIdx === 'number') {
      currentStopIdx = Math.max(0, Math.min(STOPS.length - 1, deep.stopIdx));
    }
    setViewMode(deep.view || activeView);
    syncToLiveClock();
    if (deep.world && deep.world !== 'earth' && globe) {
      globe.focusWorld(deep.world);
      var wObj = worlds.filter(function(w) { return w.id === deep.world; })[0];
      if (wObj) onSelectWorld(wObj);
    }
  }

  U.loadConfig('config/santa-config.json').then(boot);
})(window);
