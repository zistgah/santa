/* SPDX-License-Identifier: GPL-3.0-only */
/* Story, text, poster artwork and marks: (c) 2026 Abhishek Choudhary, AyeAI. All rights reserved. */
/* Reusable globe texture generator: offline/night Earth from project-ilm/chakra COAST + on-demand Esri Satellite + Mah/ZB planets */
(function(global) {
  'use strict';

  var DEG = Math.PI / 180;

  function getChakra() {
    return global.Chakra || global.CHAKRA || null;
  }

  /**
   * Draw crisp 100% offline equirectangular Earth texture using Chakra.COAST (Natural Earth polygons).
   * Zero network calls, zero API keys.
   * mode: 'street' (Offline Globe) | 'dark' (Night Globe with glowing cities) | 'satellite' (initial base before user loads Esri)
   */
  function makeOfflineEarthTexture(mode, stops) {
    var c = document.createElement('canvas');
    c.width = 2048;
    c.height = 1024;
    var ctx = c.getContext('2d');

    var palettes = {
      street: {
        seaTop: '#0e4f82', seaMid: '#09355c', seaBot: '#06223d',
        landTop: '#3e8e57', landBot: '#245c38', stroke: '#bae6fd',
        grid: 'rgba(186,230,253,0.12)', polar: 'rgba(241,245,249,0.52)', lights: false
      },
      satellite: {
        seaTop: '#0a2d52', seaMid: '#071f3b', seaBot: '#041224',
        landTop: '#426e45', landBot: '#294a30', stroke: '#7dd3fc',
        grid: 'rgba(148,163,184,0.09)', polar: 'rgba(241,245,249,0.45)', lights: false
      },
      dark: {
        seaTop: '#020617', seaMid: '#050d24', seaBot: '#020617',
        landTop: '#1e293b', landBot: '#0f172a', stroke: '#38bdf8',
        grid: 'rgba(56,189,248,0.12)', polar: 'rgba(148,163,184,0.22)', lights: true
      }
    };
    var pal = palettes[mode] || palettes.street;

    // Bathymetric ocean gradient
    var grad = ctx.createLinearGradient(0, 0, 0, c.height);
    grad.addColorStop(0, pal.seaTop);
    grad.addColorStop(0.5, pal.seaMid);
    grad.addColorStop(1, pal.seaBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);

    // Soft polar ice glow bands
    ctx.fillStyle = pal.polar;
    ctx.fillRect(0, 0, c.width, 28);
    ctx.fillRect(0, c.height - 32, c.width, 32);

    // Subtle lat/lng graticule
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (var gx = 0; gx <= c.width; gx += c.width / 24) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, c.height); ctx.stroke();
    }
    for (var gy = 0; gy <= c.height; gy += c.height / 12) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(c.width, gy); ctx.stroke();
    }

    // Draw real coastlines from project-ilm/chakra COAST (133 polygons, lon*10, lat*10)
    var CH = getChakra();
    var coast = CH && Array.isArray(CH.COAST) ? CH.COAST : null;
    var landGrad = ctx.createLinearGradient(0, 0, 0, c.height);
    landGrad.addColorStop(0, pal.landTop);
    landGrad.addColorStop(0.5, pal.landBot);
    landGrad.addColorStop(1, pal.landTop);
    ctx.fillStyle = landGrad;
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = mode === 'dark' ? 1.5 : 1.15;

    if (coast) {
      coast.forEach(function(poly) {
        if (!poly || poly.length < 4) return;
        ctx.beginPath();
        for (var i = 0; i < poly.length; i += 2) {
          var lon = poly[i] / 10;
          var lat = poly[i + 1] / 10;
          var x = ((lon + 180) / 360) * c.width;
          var y = ((90 - lat) / 180) * c.height;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    }

    // In Night Globe mode, render warm city lights for all 197 cities from STOPS
    if (pal.lights && Array.isArray(stops)) {
      stops.forEach(function(st) {
        var places = st.places || [st];
        places.forEach(function(pl) {
          var cx = ((pl.lng + 180) / 360) * c.width;
          var cy = ((90 - pl.lat) / 180) * c.height;
          var rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 8);
          rg.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
          rg.addColorStop(0.4, 'rgba(251, 191, 36, 0.45)');
          rg.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(cx, cy, 8, 0, Math.PI * 2);
          ctx.fill();
        });
      });
    }

    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  /**
   * Fetch z=2 Esri World Imagery tiles (ONLY on explicit user intention for Satellite Earth)
   * and reproject Web Mercator -> Equirectangular so domes align with continents.
   */
  function loadEsriSatelliteTexture(onReady, onError) {
    var z = 2;
    var n = 4;
    var tileSize = 256;
    var outW = 1024;
    var outH = 512;

    var mercCanvas = document.createElement('canvas');
    mercCanvas.width = n * tileSize;
    mercCanvas.height = n * tileSize;
    var mCtx = mercCanvas.getContext('2d');

    var loaded = 0;
    var failed = 0;
    var total = n * n;

    function finalize() {
      if (loaded === 0) {
        if (onError) onError();
        return;
      }
      try {
        var eqCanvas = document.createElement('canvas');
        eqCanvas.width = outW;
        eqCanvas.height = outH;
        var eCtx = eqCanvas.getContext('2d');
        var srcData = mCtx.getImageData(0, 0, mercCanvas.width, mercCanvas.height);
        var dstData = eCtx.createImageData(outW, outH);
        var maxLat = 85.05112878 * DEG;

        for (var y = 0; y < outH; y++) {
          var lat = (Math.PI / 2) - (y / (outH - 1)) * Math.PI;
          var clamped = Math.max(-maxLat, Math.min(maxLat, lat));
          var mercY = (1 - Math.log(Math.tan(clamped) + 1 / Math.cos(clamped)) / Math.PI) / 2;
          var sy = Math.min(mercCanvas.height - 1, Math.max(0, Math.floor(mercY * (mercCanvas.height - 1))));
          for (var x = 0; x < outW; x++) {
            var si = (sy * mercCanvas.width + x) * 4;
            var di = (y * outW + x) * 4;
            dstData.data[di] = srcData.data[si];
            dstData.data[di + 1] = srcData.data[si + 1];
            dstData.data[di + 2] = srcData.data[si + 2];
            dstData.data[di + 3] = 255;
          }
        }
        eCtx.putImageData(dstData, 0, 0);
        var tex = new THREE.CanvasTexture(eqCanvas);
        tex.needsUpdate = true;
        if (onReady) onReady(tex);
      } catch (e) {
        if (onError) onError();
      }
    }

    for (var tx = 0; tx < n; tx++) {
      for (var ty = 0; ty < n; ty++) {
        (function(ix, iy) {
          var img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = function() {
            mCtx.drawImage(img, ix * tileSize, iy * tileSize, tileSize, tileSize);
            loaded++;
            if (loaded + failed === total) finalize();
          };
          img.onerror = function() {
            failed++;
            if (loaded + failed === total) finalize();
          };
          img.src = 'https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/tile/' + z + '/' + iy + '/' + ix;
        })(tx, ty);
      }
    }
  }

  /**
   * Procedural cratered texture for Mah (Moon) or iron-oxide texture for ZB (Mars).
   */
  function makePlanetTexture(kind) {
    var c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    var ctx = c.getContext('2d');
    if (kind === 'moon') {
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(0, 0, 512, 256);
      for (var i = 0; i < 65; i++) {
        var cx = (Math.sin(i * 12.9898) * 0.5 + 0.5) * 512;
        var cy = (Math.cos(i * 78.233) * 0.5 + 0.5) * 256;
        var cr = 4 + (i % 18);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(71,85,105,0.45)' : 'rgba(226,232,240,0.28)';
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(241,245,249,0.5)';
      ctx.fillRect(0, 234, 512, 22);
    } else {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, 0, 512, 256);
      for (var j = 0; j < 55; j++) {
        var mx = (Math.sin(j * 41.3) * 0.5 + 0.5) * 512;
        var my = (Math.cos(j * 17.7) * 0.5 + 0.5) * 256;
        ctx.fillStyle = j % 2 === 0 ? 'rgba(124,45,18,0.48)' : 'rgba(251,146,60,0.26)';
        ctx.beginPath();
        ctx.ellipse(mx, my, 14 + (j % 28), 7 + (j % 16), 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,237,213,0.7)';
      ctx.fillRect(0, 0, 512, 12);
      ctx.fillRect(0, 244, 512, 12);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  /**
   * Procedural radial glow sprite texture (for Sun corona & Quantum Tumtum halo, zero external images).
   */
  function makeGlowSpriteTexture(innerColor, midColor) {
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, innerColor || 'rgba(254,240,138,1)');
    g.addColorStop(0.35, midColor || 'rgba(245,158,11,0.55)');
    g.addColorStop(1, 'rgba(245,158,11,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  global.ZistgahGlobeTextures = {
    getChakra: getChakra,
    makeOfflineEarthTexture: makeOfflineEarthTexture,
    loadEsriSatelliteTexture: loadEsriSatelliteTexture,
    makePlanetTexture: makePlanetTexture,
    makeGlowSpriteTexture: makeGlowSpriteTexture
  };
})(window);
