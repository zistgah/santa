/* SPDX-License-Identifier: GPL-3.0-only */
/* Story, text, poster artwork and marks: (c) 2026 Abhishek Choudhary, AyeAI. All rights reserved. */
/* Reusable Live Feeds module: IMD INSAT-3D Weather Satellite, RainViewer Global IR Clouds,
   Real Live Satellites (WhereTheISS.at + CelesTrak NORAD GP), and Real Live ADS-B Flights */
(function(global) {
  'use strict';

  var DEG = Math.PI / 180;

  // Verified live IMD Mausam INSAT-3D Asia-sector satellite products (HTTP 200)
  var IMD_PRODUCTS = {
    ir1: { label: 'IMD INSAT-3D IR1 (Thermal)', url: 'https://mausam.imd.gov.in/Satellite/3Dasiasec_ir1.jpg' },
    vis: { label: 'IMD INSAT-3D VIS (Visible)', url: 'https://mausam.imd.gov.in/Satellite/3Dasiasec_vis.jpg' },
    wv:  { label: 'IMD INSAT-3D WV (Water Vapor)', url: 'https://mausam.imd.gov.in/Satellite/3Dasiasec_wv.jpg' }
  };

  // Exact pixel-calibrated Mercator bounds for IMD 2002x2242 INSAT-3D image (including 241px top header clipped by CSS)
  // Gridlines measured: 50E..100E -> [39.986E .. 110.084E], EQ..40N -> [-10.056S .. 45.484N map / 50.422N full]
  var IMD_BOUNDS = [[-10.056, 39.986], [50.422, 110.084]];

  /**
   * Fetch live ISS telemetry from WhereTheISS.at (CORS *, zero API key).
   */
  function fetchLiveISS() {
    return fetch('https://api.wheretheiss.at/v1/satellites/25544', { cache: 'no-cache' })
      .then(function(r) { if (!r.ok) throw new Error('ISS HTTP ' + r.status); return r.json(); })
      .then(function(d) {
        return {
          name: 'ISS (ZARYA)',
          norad: 25544,
          lat: Number(d.latitude),
          lng: Number(d.longitude),
          altKm: Number(d.altitude || 420),
          velKmh: Number(d.velocity || 27600),
          kind: 'station',
          source: 'wheretheiss.at'
        };
      });
  }

  /**
   * Propagate a CelesTrak GP JSON element to approximate live sub-satellite (lat, lng, altKm)
   * using circular/Keplerian mean-motion propagation from EPOCH + GMST earth rotation.
   */
  function propagateGP(gp, nowMs) {
    var epochMs = Date.parse(gp.EPOCH + (gp.EPOCH.indexOf('Z') === -1 ? 'Z' : ''));
    if (isNaN(epochMs)) return null;
    var dtDays = (nowMs - epochMs) / 86400000;
    var n = Number(gp.MEAN_MOTION || 1); // rev/day
    var inc = Number(gp.INCLINATION || 0) * DEG;
    var raan = Number(gp.RA_OF_ASC_NODE || 0) * DEG;
    var argp = Number(gp.ARG_OF_PERICENTER || 0) * DEG;
    var M0 = Number(gp.MEAN_ANOMALY || 0) * DEG;

    var M = M0 + dtDays * n * Math.PI * 2;
    var u = argp + M; // argument of latitude (circular approx)

    // Semi-major axis (km) from mean motion: a = (mu / (n_rad_s)^2)^(1/3)
    var nRadS = (n * Math.PI * 2) / 86400;
    var aKm = Math.pow(398600.4418 / (nRadS * nRadS), 1 / 3);
    var altKm = Math.max(180, aKm - 6371);

    // ECI unit vector
    var cosU = Math.cos(u), sinU = Math.sin(u);
    var cosO = Math.cos(raan), sinO = Math.sin(raan);
    var cosI = Math.cos(inc), sinI = Math.sin(inc);
    var x = cosO * cosU - sinO * sinU * cosI;
    var y = sinO * cosU + cosO * sinU * cosI;
    var z = sinU * sinI;

    // GMST (rad) at nowMs
    var jd = nowMs / 86400000 + 2440587.5;
    var gmstDeg = (280.46061837 + 360.98564736629 * (jd - 2451545.0)) % 360;
    var gmst = gmstDeg * DEG;

    var lat = Math.asin(Math.max(-1, Math.min(1, z))) / DEG;
    var ra = Math.atan2(y, x);
    var lng = ((ra - gmst) / DEG + 540) % 360 - 180;

    return {
      name: gp.OBJECT_NAME || ('SAT-' + gp.NORAD_CAT_ID),
      norad: gp.NORAD_CAT_ID,
      lat: lat,
      lng: lng,
      altKm: altKm,
      kind: altKm > 30000 ? 'geo-weather' : 'leo-weather',
      source: 'celestrak.org'
    };
  }

  /**
   * Fetch real weather satellites (INSAT-3D/3DR/3DS, NOAA, METOP, GOES, METEOSAT)
   * from CelesTrak NORAD GP JSON (CORS *, zero API key).
   */
  function fetchRealWeatherSatellites(maxCount) {
    var limit = maxCount || 28;
    return fetch('https://celestrak.org/NORAD/elements/gp.php?GROUP=weather&FORMAT=json', { cache: 'no-cache' })
      .then(function(r) { if (!r.ok) throw new Error('CelesTrak HTTP ' + r.status); return r.json(); })
      .then(function(arr) {
        if (!Array.isArray(arr)) return [];
        var nowMs = Date.now();
        // Prioritize Indian INSAT weather satellites first, then major global weather sats
        var priority = [];
        var rest = [];
        arr.forEach(function(gp) {
          var nm = String(gp.OBJECT_NAME || '').toUpperCase();
          if (nm.indexOf('INSAT') !== -1 || nm.indexOf('KALPANA') !== -1 || nm.indexOf('OCEANSAT') !== -1 || nm.indexOf('SCATSAT') !== -1) {
            priority.push(gp);
          } else if (nm.indexOf('NOAA') !== -1 || nm.indexOf('METEOSAT') !== -1 || nm.indexOf('GOES') !== -1 || nm.indexOf('METOP') !== -1 || nm.indexOf('HIMAWARI') !== -1) {
            rest.push(gp);
          }
        });
        var selected = priority.concat(rest).slice(0, limit);
        var out = [];
        selected.forEach(function(gp) {
          var p = propagateGP(gp, nowMs);
          if (p) out.push(p);
        });
        return out;
      });
  }

  /**
   * Fetch latest RainViewer global IR satellite cloud tile host/path (CORS *, zero API key)
   * and build an equirectangular overlay canvas for the 3D Globe.
   */
  function loadRainViewerIRCloudTexture(onReady, onError) {
    fetch('https://api.rainviewer.com/public/weather-maps.json', { cache: 'no-cache' })
      .then(function(r) { if (!r.ok) throw new Error('RainViewer HTTP ' + r.status); return r.json(); })
      .then(function(data) {
        var satFrames = data && data.satellite && data.satellite.infrared;
        if (!Array.isArray(satFrames) || !satFrames.length) throw new Error('No IR frames');
        var latest = satFrames[satFrames.length - 1];
        var host = data.host || 'https://tilecache.rainviewer.com';
        var path = latest.path;

        // Stitch z=1 (2x2 tiles = 512x512) and reproject Web Mercator -> Equirectangular
        var z = 1, n = 2, ts = 256, outW = 1024, outH = 512;
        var merc = document.createElement('canvas');
        merc.width = n * ts; merc.height = n * ts;
        var mCtx = merc.getContext('2d');
        var done = 0, ok = 0, total = n * n;

        function finish() {
          if (ok === 0) { if (onError) onError('No IR cloud tiles loaded'); return; }
          try {
            var eq = document.createElement('canvas');
            eq.width = outW; eq.height = outH;
            var eCtx = eq.getContext('2d');
            var src = mCtx.getImageData(0, 0, merc.width, merc.height);
            var dst = eCtx.createImageData(outW, outH);
            var maxLat = 85.05112878 * DEG;
            for (var y = 0; y < outH; y++) {
              var lat = (Math.PI / 2) - (y / (outH - 1)) * Math.PI;
              var cl = Math.max(-maxLat, Math.min(maxLat, lat));
              var my = (1 - Math.log(Math.tan(cl) + 1 / Math.cos(cl)) / Math.PI) / 2;
              var sy = Math.min(merc.height - 1, Math.max(0, Math.floor(my * (merc.height - 1))));
              for (var x = 0; x < outW; x++) {
                var sx = Math.min(merc.width - 1, Math.floor((x / outW) * merc.width));
                var si = (sy * merc.width + sx) * 4;
                var di = (y * outW + x) * 4;
                dst.data[di] = src.data[si];
                dst.data[di + 1] = src.data[si + 1];
                dst.data[di + 2] = src.data[si + 2];
                dst.data[di + 3] = Math.round(src.data[si + 3] * 0.72);
              }
            }
            eCtx.putImageData(dst, 0, 0);
            var tex = new THREE.CanvasTexture(eq);
            tex.needsUpdate = true;
            if (onReady) onReady(tex, latest.time);
          } catch (e) {
            if (onError) onError(String(e));
          }
        }

        for (var tx = 0; tx < n; tx++) {
          for (var ty = 0; ty < n; ty++) {
            (function(ix, iy) {
              var img = new Image();
              img.crossOrigin = 'anonymous';
              img.onload = function() { mCtx.drawImage(img, ix * ts, iy * ts, ts, ts); ok++; done++; if (done === total) finish(); };
              img.onerror = function() { done++; if (done === total) finish(); };
              img.src = host + path + '/256/' + z + '/' + ix + '/' + iy + '/0/0_0.png';
            })(tx, ty);
          }
        }
      })
      .catch(function(err) { if (onError) onError(String(err)); });
  }

  /**
   * Fetch real live ADS-B aircraft from same-origin data/live-flights.json (updated via GitHub Actions from api.adsb.lol,
   * zero CORS issues, zero API keys) with optional direct fallback.
   */
  function fetchRealFlights() {
    return fetch('data/live-flights.json?t=' + Date.now(), { cache: 'no-cache' })
      .then(function(r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(j) {
        var list = Array.isArray(j.flights) ? j.flights : [];
        return {
          flights: list,
          updatedUtc: j.updated_utc || '',
          source: j.source || 'api.adsb.lol',
          corsBlocked: false
        };
      })
      .catch(function() {
        return { flights: [], updatedUtc: '', source: 'api.adsb.lol', corsBlocked: false };
      });
  }

  // Verified open-access NASA GIBS WMTS layers (HTTP 200, CORS *, zero API key)
  function getGibsDateStr(daysAgo) {
    var d = new Date(Date.now() - (daysAgo || 2) * 86400000);
    return d.toISOString().slice(0, 10);
  }

  var NASA_GIBS_LAYERS = {
    truecolor: {
      label: 'NASA NOAA-20 True Color',
      layer: 'VIIRS_NOAA20_CorrectedReflectance_TrueColor',
      matrix: 'GoogleMapsCompatible_Level9',
      ext: 'jpg',
      opacity: 0.92,
      attribution: 'NASA GIBS / VIIRS NOAA-20'
    },
    rain: {
      label: 'NASA IMERG Rainfall',
      layer: 'IMERG_Precipitation_Rate',
      matrix: 'GoogleMapsCompatible_Level6',
      ext: 'png',
      opacity: 0.78,
      attribution: 'NASA GIBS / GPM IMERG Precipitation'
    },
    sst: {
      label: 'NASA Sea Surface Temp',
      layer: 'GHRSST_L4_MUR_Sea_Surface_Temperature',
      matrix: 'GoogleMapsCompatible_Level7',
      ext: 'png',
      opacity: 0.78,
      attribution: 'NASA GIBS / GHRSST MUR SST'
    }
  };

  function getNasaGibsTileTemplate(key) {
    var cfg = NASA_GIBS_LAYERS[key];
    if (!cfg) return null;
    var dt = getGibsDateStr(2);
    return 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/' + cfg.layer + '/default/' + dt + '/' + cfg.matrix + '/{z}/{y}/{x}.' + cfg.ext;
  }

  /**
   * Stitch z=2 NASA GIBS WMTS tiles and reproject Web Mercator -> Equirectangular for the 3D Globe.
   */
  function loadNasaGibsGlobeTexture(key, onReady, onError) {
    var tpl = getNasaGibsTileTemplate(key);
    var cfg = NASA_GIBS_LAYERS[key];
    if (!tpl || !cfg) { if (onError) onError('Unknown GIBS layer'); return; }

    var z = 2, n = 4, ts = 256, outW = 1024, outH = 512;
    var merc = document.createElement('canvas');
    merc.width = n * ts; merc.height = n * ts;
    var mCtx = merc.getContext('2d');
    var done = 0, ok = 0, total = n * n;

    function finish() {
      if (ok === 0) { if (onError) onError('No GIBS tiles loaded'); return; }
      try {
        var eq = document.createElement('canvas');
        eq.width = outW; eq.height = outH;
        var eCtx = eq.getContext('2d');
        var src = mCtx.getImageData(0, 0, merc.width, merc.height);
        var dst = eCtx.createImageData(outW, outH);
        var maxLat = 85.05112878 * DEG;
        for (var y = 0; y < outH; y++) {
          var lat = (Math.PI / 2) - (y / (outH - 1)) * Math.PI;
          var cl = Math.max(-maxLat, Math.min(maxLat, lat));
          var my = (1 - Math.log(Math.tan(cl) + 1 / Math.cos(cl)) / Math.PI) / 2;
          var sy = Math.min(merc.height - 1, Math.max(0, Math.floor(my * (merc.height - 1))));
          for (var x = 0; x < outW; x++) {
            var si = (sy * merc.width + x) * 4;
            var di = (y * outW + x) * 4;
            dst.data[di] = src.data[si];
            dst.data[di + 1] = src.data[si + 1];
            dst.data[di + 2] = src.data[si + 2];
            dst.data[di + 3] = cfg.ext === 'png' ? Math.round(src.data[si + 3] * 0.85) : 235;
          }
        }
        eCtx.putImageData(dst, 0, 0);
        var tex = new THREE.CanvasTexture(eq);
        tex.needsUpdate = true;
        if (onReady) onReady(tex, cfg);
      } catch (e) {
        if (onError) onError(String(e));
      }
    }

    for (var tx = 0; tx < n; tx++) {
      for (var ty = 0; ty < n; ty++) {
        (function(ix, iy) {
          var img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = function() { mCtx.drawImage(img, ix * ts, iy * ts, ts, ts); ok++; done++; if (done === total) finish(); };
          img.onerror = function() { done++; if (done === total) finish(); };
          img.src = tpl.replace('{z}', z).replace('{y}', iy).replace('{x}', ix);
        })(tx, ty);
      }
    }
  }

  /**
   * Fetch live local weather + Air Quality (Open-Meteo, CORS *, zero API key) for any lat/lng.
   */
  function fetchLocalWeatherAndAqi(lat, lng) {
    var wUrl = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat.toFixed(3) + '&longitude=' + lng.toFixed(3) + '&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m';
    var aUrl = 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + lat.toFixed(3) + '&longitude=' + lng.toFixed(3) + '&current=us_aqi,pm2_5,uv_index';
    return Promise.all([
      fetch(wUrl, { cache: 'no-cache' }).then(function(r) { return r.ok ? r.json() : null; }).catch(function() { return null; }),
      fetch(aUrl, { cache: 'no-cache' }).then(function(r) { return r.ok ? r.json() : null; }).catch(function() { return null; })
    ]).then(function(res) {
      var w = res[0] && res[0].current ? res[0].current : null;
      var a = res[1] && res[1].current ? res[1].current : null;
      return {
        tempC: w ? w.temperature_2m : null,
        humidity: w ? w.relative_humidity_2m : null,
        rainMm: w ? w.precipitation : null,
        windKmh: w ? w.wind_speed_10m : null,
        aqi: a ? a.us_aqi : null,
        pm25: a ? a.pm2_5 : null,
        uv: a ? a.uv_index : null
      };
    });
  }

  global.ZistgahLiveFeeds = {
    IMD_PRODUCTS: IMD_PRODUCTS,
    IMD_BOUNDS: IMD_BOUNDS,
    NASA_GIBS_LAYERS: NASA_GIBS_LAYERS,
    getNasaGibsTileTemplate: getNasaGibsTileTemplate,
    loadNasaGibsGlobeTexture: loadNasaGibsGlobeTexture,
    fetchLocalWeatherAndAqi: fetchLocalWeatherAndAqi,
    fetchLiveISS: fetchLiveISS,
    fetchRealWeatherSatellites: fetchRealWeatherSatellites,
    loadRainViewerIRCloudTexture: loadRainViewerIRCloudTexture,
    fetchRealFlights: fetchRealFlights
  };
})(window);
