/* SPDX-License-Identifier: GPL-3.0-only */
/* Reusable Leaflet 2D map adapter (Satellite Earth default, Zistgah Domes at every stop, Open Toy Factories) */
(function(global) {
  'use strict';

  function create2DMap(containerId, options) {
    var STOPS = options.stops || [];
    var onSelectStop = options.onSelectStop || function() {};
    var isDeliveryDone = options.isDeliveryDone || function() { return true; };
    var defaultLayer = options.defaultLayer || 'satellite';

    if (typeof global.L === 'undefined') return null;

    var map = global.ZSANTA_MAP = L.map(containerId, {
      center: [17.3850, 78.4867],
      zoom: 3,
      minZoom: 2,
      maxZoom: 16,
      worldCopyJump: true,
      zoomControl: false
    });
    if (L.control && L.control.zoom) {
      L.control.zoom({ position: 'bottomright' }).addTo(map);
    }

    function ZLAND(fill, sea) {
      var g = L.layerGroup();
      g.on('add', function() {
        var host = document.getElementById(containerId);
        if (host) host.style.background = sea;
      });
      if (typeof global.fetch === 'function' && typeof global.topojson !== 'undefined') {
        fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/land-50m.json')
          .then(function(r) { return r.json(); })
          .then(function(t) {
            L.geoJSON(topojson.feature(t, t.objects.land), {
              style: { color: '#e8f1ff', weight: 0.5, fillColor: fill, fillOpacity: 1 },
              attribution: 'Land: Natural Earth (public domain). No political boundaries.'
            }).addTo(g);
          }).catch(function() {});
      }
      return g;
    }

    var TILE_LAYERS = {
      satellite: L.tileLayer('https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri World Imagery'
      }),
      street: ZLAND('#2e6b3f', '#0b3d66'),
      dark: ZLAND('#334155', '#020617')
    };

    var activeTileLayer = (TILE_LAYERS[defaultLayer] || TILE_LAYERS.satellite).addTo(map);

    // Split route polyline at antimeridian jumps
    var segments = [];
    var curSeg = [];
    STOPS.forEach(function(st, i) {
      if (i > 0 && Math.abs(st.lng - STOPS[i - 1].lng) > 180) {
        if (curSeg.length > 1) segments.push(curSeg);
        curSeg = [];
      }
      curSeg.push([st.lat, st.lng]);
    });
    if (curSeg.length > 1) segments.push(curSeg);
    segments.forEach(function(seg) {
      L.polyline(seg, { color: '#e11d48', weight: 3, opacity: 0.88, dashArray: '6 5' }).addTo(map);
    });

    // Place Zistgah Dome marker at EVERY stop (35 meridians)
    var domeIcon = L.divIcon({
      className: 'zistgah-dome-2d-wrap',
      html: '<div class="zistgah-dome-2d" title="Zistgah Dome (zistgah/dome)">&#9679;</div>',
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });
    var stopMarkers = [];
    STOPS.forEach(function(st, i) {
      var m = L.marker([st.lat, st.lng], { icon: domeIcon, zIndexOffset: 700 }).addTo(map);
      if (m.bindTooltip) m.bindTooltip('Dome #' + st.idx + ': ' + st.name + ' (' + st.utc + ')', { direction: 'top' });
      m.on('click', function() { onSelectStop(i, true); });
      stopMarkers.push(m);
    });

    var sleighIcon = L.divIcon({
      className: 'tumtum-lead-wrap',
      html: '<div class="tumtum-lead-pin" title="Santa Quantum Tumtum (Active Meridian)">&#128762;</div>',
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });
    var tumtumNodeIcon = L.divIcon({
      className: 'tumtum-node-wrap',
      html: '<div class="tumtum-node-pin" title="Quantum Tumtum Superposition along Time Meridian">&#128762;</div>',
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
    var factoryLeftIcon = L.divIcon({
      className: 'factory-left-wrap',
      html: '<div class="factory-left-pin" title="Open Toy Factory left behind (1.5V DIY Box)">&#127981;</div>',
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });

    var sleighMarker = L.marker([STOPS[0].lat, STOPS[0].lng], { icon: sleighIcon, zIndexOffset: 1200 }).addTo(map);
    var meridianWaveLayer = L.layerGroup().addTo(map);
    var factoryLayer = L.layerGroup().addTo(map);
    var realSatLayer = L.layerGroup().addTo(map);
    var realFlightLayer = L.layerGroup().addTo(map);
    var imdOverlay = null;
    var weatherTileOverlay = null;
    var quantumMeridianEnabled = true;

    function setWeatherTileOverlay(tpl, opts) {
      if (weatherTileOverlay) { map.removeLayer(weatherTileOverlay); weatherTileOverlay = null; }
      if (!tpl) return;
      opts = opts || {};
      weatherTileOverlay = L.tileLayer(tpl, {
        maxZoom: 9,
        opacity: typeof opts.opacity === 'number' ? opts.opacity : 0.78,
        attribution: opts.attribution || 'NASA GIBS'
      }).addTo(map);
    }

    function setImdOverlay(url, bounds) {
      if (imdOverlay) { map.removeLayer(imdOverlay); imdOverlay = null; }
      if (!url || !L.imageOverlay) return;
      imdOverlay = L.imageOverlay(
        url + '?t=' + Date.now(),
        bounds || [[-10.056, 39.986], [50.422, 110.084]],
        { opacity: 0.68, className: 'imd-cropped-overlay', attribution: 'Weather Satellite: IMD Mausam (INSAT-3D L1C Mercator)' }
      ).addTo(map);
    }

    function setRealSatellites(sats) {
      realSatLayer.clearLayers();
      if (!Array.isArray(sats)) return;
      sats.forEach(function(sat) {
        var isISS = sat.kind === 'station';
        var isInsat = String(sat.name || '').toUpperCase().indexOf('INSAT') !== -1;
        var col = isISS ? '#fef08a' : (isInsat ? '#34d399' : '#38bdf8');
        var m = L.circleMarker([sat.lat, sat.lng], { radius: isISS ? 7 : 5, color: col, fillColor: col, fillOpacity: 0.9, weight: 2 });
        if (m.bindTooltip) m.bindTooltip(sat.name + ' (' + Math.round(sat.altKm) + ' km · ' + sat.source + ')', { direction: 'top' });
        m.addTo(realSatLayer);
      });
    }

    function setRealFlights(flights) {
      realFlightLayer.clearLayers();
      if (!Array.isArray(flights)) return;
      var DEG = Math.PI / 180;
      flights.forEach(function(fl) {
        var hdg = Number(fl.heading || 0);
        var hRad = hdg * DEG;
        var cosLat = Math.max(0.2, Math.cos(fl.lat * DEG));
        var dBack = 0.85, dFwd = 0.55;
        var pBack = [fl.lat - dBack * Math.cos(hRad), fl.lng - (dBack * Math.sin(hRad)) / cosLat];
        var pCur = [fl.lat, fl.lng];
        var pFwd = [fl.lat + dFwd * Math.cos(hRad), fl.lng + (dFwd * Math.sin(hRad)) / cosLat];

        // Flight track path
        L.polyline([pBack, pCur, pFwd], { color: '#fbbf24', weight: 1.5, opacity: 0.55, dashArray: '3 4' }).addTo(realFlightLayer);

        // Crisp SVG jet airplane silhouette rotated to exact heading
        var svgHtml = '<div style="transform:rotate(' + Math.round(hdg) + 'deg);width:18px;height:18px;display:flex;align-items:center;justify-content:center;">'
          + '<svg viewBox="0 0 24 24" width="16" height="16" fill="#fde047" stroke="#0f172a" stroke-width="1.2">'
          + '<path d="M12 2L14 9L21 13V15L14 13.5L13.5 19L16 21V22L12 20.8L8 22V21L10.5 19L10 13.5L3 15V13L10 9L12 2Z"/></svg></div>';
        var planeIcon = L.divIcon({ className: 'flight-svg-wrap', html: svgHtml, iconSize: [18, 18], iconAnchor: [9, 9] });
        var m = L.marker(pCur, { icon: planeIcon, zIndexOffset: 900 });
        var altFt = Math.round((fl.altM || 0) * 3.28084);
        var kts = Math.round((fl.velMs || 0) * 1.94384);
        if (m.bindTooltip) {
          m.bindTooltip(fl.callsign + (fl.type ? (' (' + fl.type + ')') : '') + ' · ' + altFt.toLocaleString() + ' ft · ' + kts + ' kt · HDG ' + Math.round(hdg) + '°', { direction: 'top' });
        }
        m.addTo(realFlightLayer);
      });
    }

    function renderOverlay(activeIdx, waveNumber) {
      meridianWaveLayer.clearLayers();
      factoryLayer.clearLayers();
      var activeStop = STOPS[activeIdx];
      if (!activeStop) return { openFactoryCount: 0 };
      var activePlaces = activeStop.places || [{ name: activeStop.name, lat: activeStop.lat, lng: activeStop.lng, country: activeStop.region }];
      var allDone = isDeliveryDone();
      var maxFactoryIdx = allDone ? STOPS.length : activeIdx;
      var openFactoryCount = 0;

      for (var mIdx = 0; mIdx < maxFactoryIdx; mIdx++) {
        var pastStop = STOPS[mIdx];
        var pastPlaces = pastStop.places || [{ name: pastStop.name, lat: pastStop.lat, lng: pastStop.lng, country: pastStop.region }];
        pastPlaces.forEach(function(pl) {
          openFactoryCount++;
          var fm = L.marker([pl.lat, pl.lng], { icon: factoryLeftIcon, zIndexOffset: 500 });
          if (fm.bindTooltip) {
            fm.bindTooltip('Open Toy Factory: ' + pl.name + ', ' + pl.country + ' (' + pastStop.utc + ') | 1.5V DIY Box', { direction: 'top' });
          }
          if (fm.on) {
            (function(ci) {
              fm.on('click', function() { onSelectStop(ci, true); });
            })(mIdx);
          }
          fm.addTo(factoryLayer);
        });
      }

      if (quantumMeridianEnabled) {
        var mLng = (typeof activeStop.meridianLng === 'number') ? activeStop.meridianLng : activeStop.lng;
        L.polyline([[-75, mLng], [78, mLng]], { color: '#38bdf8', weight: 4, opacity: 0.45, dashArray: '10 6' }).addTo(meridianWaveLayer);
        var sorted = activePlaces.slice().sort(function(a, b) { return b.lat - a.lat; });
        if (sorted.length > 1) {
          L.polyline(sorted.map(function(p) { return [p.lat, p.lng]; }), { color: '#facc15', weight: 2.5, opacity: 0.85, dashArray: '4 5' }).addTo(meridianWaveLayer);
        }
        activePlaces.forEach(function(pl, pIdx) {
          if (pIdx === 0) return;
          var qm = L.marker([pl.lat, pl.lng], { icon: tumtumNodeIcon, zIndexOffset: 1100 });
          if (qm.bindTooltip) qm.bindTooltip('Quantum Tumtum (Simultaneous): ' + pl.name + ', ' + pl.country, { direction: 'top' });
          qm.addTo(meridianWaveLayer);
        });
      }

      return { openFactoryCount: openFactoryCount, waveNumber: waveNumber || 1 };
    }

    return {
      map: map,
      setLayer: function(key) {
        if (!TILE_LAYERS[key]) return;
        map.removeLayer(activeTileLayer);
        activeTileLayer = TILE_LAYERS[key].addTo(map);
      },
      setImdOverlay: setImdOverlay,
      setWeatherTileOverlay: setWeatherTileOverlay,
      setRealSatellites: setRealSatellites,
      setRealFlights: setRealFlights,
      setQuantumMeridianMode: function(enabled) {
        quantumMeridianEnabled = Boolean(enabled);
      },
      focusStop: function(idx, fly, waveNumber) {
        var st = STOPS[idx];
        if (!st) return { openFactoryCount: 0 };
        sleighMarker.setLatLng([st.lat, st.lng]);
        if (fly) map.flyTo([st.lat, st.lng], Math.max(map.getZoom(), 3), { duration: 0.85 });
        return renderOverlay(idx, waveNumber);
      },
      panToStop: function(idx) {
        var st = STOPS[idx];
        if (st && map.panTo) map.panTo([st.lat, st.lng], { animate: true, duration: 0.7 });
      },
      invalidateSize: function() {
        if (map && map.invalidateSize) map.invalidateSize();
      }
    };
  }

  global.ZistgahMap2D = { create: create2DMap };
})(window);
