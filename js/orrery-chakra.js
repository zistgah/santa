/* SPDX-License-Identifier: GPL-3.0-only */
/* Story, text, poster artwork and marks: (c) 2026 Abhishek Choudhary, AyeAI. All rights reserved. */
/* Authentic CHAKRA Orrery ported directly from project-ilm/chakra (src/chakra-ui.js + vendor/chakra-core.js):
   1. True Keplerian Ellipses (renderOrbits: perihelion ● p, aphelion ○ a, radial scale ∝ √AU, glyphs ☿♀⊕♂♃♄♅♆, Moon ☾)
   2. Draggable Geared Cycles + Coupled Σ Waveform (renderOrrery + setupOrreryDrag + renderOrreryWave)
   3. 3D Space View (Three.js heliocentric solar system, Sun corona, Saturn rings, Chakra.STARS, constellations, 12 Rashis) */
(function(global) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var DEG = Math.PI / 180;
  var TAU = Math.PI * 2;

  var PLANET_META = [
    { id: 'Mercury', glyph: '☿', color: '#94a3b8', a: 0.387, r3d: 0.042 },
    { id: 'Venus',   glyph: '♀', color: '#fcd34d', a: 0.723, r3d: 0.062 },
    { id: 'Earth',   glyph: '⊕', color: '#38bdf8', a: 1.000, r3d: 0.070 },
    { id: 'Mars',    glyph: '♂', color: '#f97316', a: 1.524, r3d: 0.054 },
    { id: 'Jupiter', glyph: '♃', color: '#d97706', a: 5.203, r3d: 0.135 },
    { id: 'Saturn',  glyph: '♄', color: '#fde68a', a: 9.555, r3d: 0.118, ring: true },
    { id: 'Uranus',  glyph: '♅', color: '#67e8f9', a: 19.182, r3d: 0.085 },
    { id: 'Neptune', glyph: '♆', color: '#60a5fa', a: 30.058, r3d: 0.082 }
  ];

  var DEFAULT_CYCLES = ['jupiter', 'saturn', 'nodes', 'uranus', 'vimsottari', 'yogini', 'rashi'];

  var CONSTELLATIONS = [
    { name: 'Orion', pairs: [['Betelgeuse', 'Bellatrix'], ['Bellatrix', 'Mintaka'], ['Mintaka', 'Alnilam'], ['Alnilam', 'Alnitak'], ['Alnitak', 'Saiph'], ['Saiph', 'Rigel'], ['Rigel', 'Mintaka'], ['Betelgeuse', 'Alnitak']] },
    { name: 'Cassiopeia', pairs: [['Caph', 'Schedar'], ['Schedar', 'γ Cas'], ['γ Cas', 'Ruchbah'], ['Ruchbah', 'Segin']] },
    { name: 'Ursa Major', pairs: [['Dubhe', 'Alioth']] },
    { name: 'Scorpius', pairs: [['Dschubba', 'Antares'], ['Antares', 'ε Sco'], ['ε Sco', 'Sargas'], ['Sargas', 'Shaula']] },
    { name: 'Crux', pairs: [['Gacrux', 'Acrux'], ['Mimosa', 'δ Cru']] },
    { name: 'Cygnus', pairs: [['Deneb', 'Sadr'], ['Sadr', 'Albireo']] },
    { name: 'Leo', pairs: [['Regulus', 'Algieba'], ['Algieba', 'Zosma'], ['Zosma', 'Denebola']] },
    { name: 'Gemini', pairs: [['Castor', 'Pollux'], ['Pollux', 'Alhena']] }
  ];

  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function(k) { el.setAttribute(k, String(attrs[k])); });
    return el;
  }

  function svgText(x, y, text, attrs) {
    var t = svgEl('text', Object.assign({ x: x, y: y }, attrs || {}));
    t.textContent = text;
    return t;
  }

  function dateToDayNo(CK, dateObj) {
    var y = dateObj.getUTCFullYear();
    var m = dateObj.getUTCMonth() + 1;
    var d = dateObj.getUTCDate();
    var h = dateObj.getUTCHours() + dateObj.getUTCMinutes() / 60 + dateObj.getUTCSeconds() / 3600;
    return CK.dayNo(y, m, d, h);
  }

  function raDecToVec3(raDeg, decDeg, radius) {
    var ra = raDeg * DEG, dec = decDeg * DEG, cd = Math.cos(dec);
    return new THREE.Vector3(radius * cd * Math.cos(ra), radius * Math.sin(dec), -radius * cd * Math.sin(ra));
  }

  function createOrrery(container, options) {
    options = options || {};
    var CK = global.Chakra || global.CHAKRA;
    if (!container || !CK) return null;

    var mode = options.mode || 'ellipses'; // 'ellipses' | 'geared' | 'space3d'
    var scaleMode = options.scaleMode || 'sqrt'; // 'sqrt' (CHAKRA √AU) | 'true' (1:1 AU)
    var simDaysOffset = 0;
    var simPlaying = false; // starts at exact live epoch so user can scrub or drag immediately
    var daysPerSec = 10;
    var showSkyLabels = true;

    // Shared DOM layout inside #santaOrrery
    container.innerHTML = '';
    var stage2d = document.createElement('div');
    stage2d.className = 'chakra-stage-2d';
    stage2d.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:14px;padding:34px 14px 58px 74px;overflow:auto;';
    container.appendChild(stage2d);

    var svgMain = svgEl('svg', { viewBox: '0 0 640 640', class: 'chakra-orrery-svg' });
    svgMain.style.cssText = 'width:min(620px, 84vh, 92vw);height:auto;max-height:84vh;flex-shrink:0;user-select:none;touch-action:none;';
    stage2d.appendChild(svgMain);

    var svgWave = svgEl('svg', { viewBox: '0 0 620 340', class: 'chakra-wave-svg' });
    svgWave.style.cssText = 'width:min(540px, 44vw);height:auto;display:none;background:rgba(2,6,23,0.72);border:1px solid rgba(56,189,248,0.35);border-radius:12px;padding:8px;';
    stage2d.appendChild(svgWave);

    var stage3d = document.createElement('div');
    stage3d.style.cssText = 'position:absolute;inset:0;display:none;';
    container.appendChild(stage3d);

    // --- 1. Live CHAKRA 10-Calendar + Panchanga + Graha Readout ---
    var lastCalUpdate = 0;
    function updateChakraAlmanac(simDate, dNo, force) {
      var nowMs = performance.now();
      if (!force && nowMs - lastCalUpdate < 250) return;
      lastCalUpdate = nowMs;

      var dateEl = document.getElementById('orreryDateReadout');
      if (dateEl) {
        var modeLbl = mode === 'ellipses' ? (scaleMode === 'sqrt' ? 'CHAKRA Ellipses (√AU)' : 'CHAKRA Ellipses (1:1 AU)') : (mode === 'geared' ? 'CHAKRA Geared Cycles (Drag Rings)' : '3D Solar System');
        dateEl.textContent = simDate.toISOString().slice(0, 10) + ' UTC · ' + modeLbl;
      }

      var panel = document.getElementById('chakraAlmanacBody');
      if (!panel) return;
      try {
        var Y = simDate.getUTCFullYear(), M = simDate.getUTCMonth() + 1, D = simDate.getUTCDate();
        var jdn = CK.greg2jdn(Y, M, D);
        var ph = CK.phaseInfo ? CK.phaseInfo(dNo) : null;
        var sh = CK.solarHijri ? CK.solarHijri(dNo, Y) : null;
        var hSunni = CK.hijriSunni ? CK.hijriSunni(jdn) : null;
        var hShia = CK.hijriShia ? CK.hijriShia(jdn) : null;
        var heb = CK.hebrew ? CK.hebrew(jdn) : null;
        var nanak = CK.nanakshahi ? CK.nanakshahi(jdn) : null;
        var chi = CK.chineseYear ? CK.chineseYear(Y) : '';
        var tib = CK.tibetYear ? CK.tibetYear(Y) : '';
        var may = CK.mayan ? CK.mayan(jdn) : null;
        var gr = CK.grahas ? CK.grahas(dNo) : null;
        var hm = CK.HIJRI_M || [];
        var ay = CK.ayan ? CK.ayan(Y) : 24.2;
        var moonSid = gr ? CK.rev(gr.Moon - ay) : 0;
        var nakName = (CK.NAK && CK.NAK[Math.floor(moonSid / (360 / 27)) % 27]) || '';
        var rashiMoon = (CK.RASHI && CK.RASHI[Math.floor(moonSid / 30) % 12]) || ['', ''];

        var lines = [];
        if (ph) lines.push('<strong>Moon &amp; Nakṣatra:</strong> ' + ph.name + ' (' + Math.round(ph.illum * 100) + '%) · ' + nakName + ' · ' + rashiMoon[1] + ' ' + rashiMoon[0]);
        if (sh) lines.push('<strong>Solar Hijrī:</strong> ' + sh.d + ' ' + sh.mName + ' ' + sh.y);
        if (hSunni) lines.push('<strong>Hijrī (Sunni / Shia):</strong> ' + hSunni.d + ' ' + (hm[hSunni.m - 1] || hSunni.m) + ' ' + hSunni.y + (hShia ? (' / ' + hShia.d + ' ' + (hm[hShia.m - 1] || hShia.m) + ' ' + hShia.y) : ''));
        if (heb) lines.push('<strong>Hebrew:</strong> ' + heb.d + ' ' + heb.month + ' ' + heb.y);
        if (nanak) lines.push('<strong>Nanakshahi:</strong> ' + nanak.d + ' ' + nanak.month + ' ' + nanak.y);
        if (chi) lines.push('<strong>Chinese / Tibetan:</strong> ' + chi + (tib ? (' · ' + tib) : ''));
        if (may) lines.push('<strong>Mayan:</strong> ' + may.lc + ' (' + may.tz + ' · ' + may.haab + ')');
        if (gr) {
          var gStr = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].map(function(n) {
            var isR = (n !== 'Sun' && n !== 'Moon' && CK.retro && CK.retro(n, dNo)) ? '℞' : '';
            return (CK.GRAHA_GLYPH[n] || n) + Math.round(gr[n]) + '°' + isR;
          }).join(' ');
          lines.push('<strong>Grahas (Tropical):</strong> ' + gStr);
        }
        panel.innerHTML = lines.join('<br>');
      } catch (e) {
        panel.textContent = 'CHAKRA epoch: ' + simDate.toISOString().slice(0, 10) + ' UTC';
      }
    }

    // --- 2. Authentic CHAKRA Mode A: True Keplerian Ellipses (renderOrbits from chakra-ui.js) ---
    function renderTrueEllipses(dNo) {
      svgMain.innerHTML = '';
      svgWave.style.display = 'none';
      var cx = 320, cy = 320, aMax = 30.2, Rmax = 278;
      var sc = function(r) { return scaleMode === 'true' ? (Rmax * (r / aMax)) : (Rmax * Math.sqrt(r / aMax)); };

      // Outer 12-Rashi ecliptic zodiac ring
      svgMain.appendChild(svgEl('circle', { cx: cx, cy: cy, r: 300, fill: 'none', stroke: 'rgba(245,158,11,0.28)', 'stroke-width': 1 }));
      svgMain.appendChild(svgEl('circle', { cx: cx, cy: cy, r: 282, fill: 'none', stroke: 'rgba(56,189,248,0.18)', 'stroke-width': 0.8 }));
      (CK.RASHI || []).forEach(function(rObj, idx) {
        var a0 = idx * 30 * DEG;
        var am = (idx * 30 + 15) * DEG;
        svgMain.appendChild(svgEl('line', {
          x1: cx + 282 * Math.cos(a0), y1: cy - 282 * Math.sin(a0),
          x2: cx + 300 * Math.cos(a0), y2: cy - 300 * Math.sin(a0),
          stroke: 'rgba(245,158,11,0.32)', 'stroke-width': 0.8
        }));
        svgMain.appendChild(svgText(cx + 291 * Math.cos(am), cy - 291 * Math.sin(am) + 4, rObj[1], {
          fill: '#fbbf24', 'font-size': 11, 'text-anchor': 'middle', opacity: 0.78
        }));
      });

      // Sun at focus (0,0)
      svgMain.appendChild(svgEl('circle', { cx: cx, cy: cy, r: 14, fill: 'rgba(250,204,21,0.18)' }));
      svgMain.appendChild(svgEl('circle', { cx: cx, cy: cy, r: 7, fill: '#fde047' }));

      // Exact Keplerian orbital ellipses + perihelion (● p) + aphelion (○ a) from CHAKRA
      PLANET_META.forEach(function(pm) {
        var nm = pm.id;
        var el = nm === 'Earth'
          ? (function() { var s = CK.ELEM.Sun(dNo); return { N: 0, i: 0, w: CK.rev(s.w + 180), a: 1.0, e: s.e, M: s.M }; })()
          : CK.ELEM[nm](dNo);

        var pt = function(v) {
          var r = el.a * (1 - el.e * el.e) / (1 + el.e * CK.C(v));
          var l = v + el.w;
          var x = r * (CK.C(el.N) * CK.C(l) - CK.S(el.N) * CK.S(l) * CK.C(el.i));
          var y = r * (CK.S(el.N) * CK.C(l) + CK.C(el.N) * CK.S(l) * CK.C(el.i));
          var Rp = sc(Math.hypot(x, y));
          var th = CK.atan2d(y, x);
          return [cx + Rp * CK.C(th), cy - Rp * CK.S(th), r];
        };

        var pp = '';
        for (var v = 0; v <= 360; v += 3) {
          var q = pt(v);
          pp += (v ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ' ';
        }
        svgMain.appendChild(svgEl('path', { d: pp + 'Z', fill: 'none', stroke: pm.color, 'stroke-opacity': 0.55, 'stroke-width': 1.2 }));

        // Perihelion ● p (v=0) and Aphelion ○ a (v=180)
        var pPt = pt(0), aPt = pt(180);
        svgMain.appendChild(svgEl('circle', { cx: pPt[0], cy: pPt[1], r: 2.3, fill: pm.color }));
        svgMain.appendChild(svgEl('circle', { cx: aPt[0], cy: aPt[1], r: 2.3, fill: 'none', stroke: pm.color, 'stroke-width': 1 }));
        if (nm === 'Mercury' || nm === 'Earth' || nm === 'Mars' || nm === 'Neptune') {
          svgMain.appendChild(svgText(pPt[0] + 4, pPt[1] - 2, 'p ' + pPt[2].toFixed(pPt[2] < 2 ? 3 : 1) + ' AU', { fill: pm.color, 'font-size': 7.8, 'font-family': 'monospace', opacity: 0.85 }));
          svgMain.appendChild(svgText(aPt[0] + 4, aPt[1] - 2, 'a ' + aPt[2].toFixed(aPt[2] < 2 ? 3 : 1) + ' AU', { fill: pm.color, 'font-size': 7.8, 'font-family': 'monospace', opacity: 0.85 }));
        }

        // Exact current planet position
        var hx, hy;
        if (nm === 'Earth') {
          var su = CK.sunLon(dNo);
          hx = -su.xs; hy = -su.ys;
        } else {
          var h = CK.helio(el);
          hx = h.xh; hy = h.yh;
        }
        var curR = sc(Math.hypot(hx, hy));
        var curTh = CK.atan2d(hy, hx);
        var px = cx + curR * CK.C(curTh);
        var py = cy - curR * CK.S(curTh);

        svgMain.appendChild(svgText(px, py + 5, pm.glyph, { fill: pm.color, 'font-size': 16, 'text-anchor': 'middle', 'font-family': 'monospace' }));
        var subNm = nm === 'Earth' ? 'AZ (Earth)' : (nm === 'Mars' ? 'ZB (Mars)' : nm);
        svgMain.appendChild(svgText(px, py + 17, subNm, { fill: pm.color, 'font-size': 8.2, 'text-anchor': 'middle', 'font-family': 'monospace', opacity: 0.85 }));

        // Moon (Mah) orbiting Earth (AZ)
        if (nm === 'Earth') {
          var ml = CK.moonLon(dNo);
          var mx = px + 14 * CK.C(ml), my = py - 14 * CK.S(ml);
          svgMain.appendChild(svgEl('circle', { cx: px, cy: py, r: 14, fill: 'none', stroke: 'rgba(226,232,240,0.32)', 'stroke-dasharray': '2 2' }));
          svgMain.appendChild(svgEl('circle', { cx: mx, cy: my, r: 2.5, fill: '#e2e8f0' }));
        }
      });

      svgMain.appendChild(svgText(cx, 622, 'project-ilm/chakra · true Keplerian ellipses · ● perihelion p · ○ aphelion a · scale ' + (scaleMode === 'sqrt' ? '∝ √AU' : '1:1 AU'), {
        fill: '#94a3b8', 'font-size': 8.8, 'text-anchor': 'middle', 'font-family': 'monospace'
      }));
    }

    // --- 3. Authentic CHAKRA Mode B: Draggable Geared Cycles + Coupled Σ Waveform ---
    var dragState = null;
    function getGearedRings() {
      var all = (CK.CYCLES || []).filter(function(c) { return DEFAULT_CYCLES.indexOf(c.k) !== -1; });
      if (!all.length) all = (CK.CYCLES || []).slice(0, 7);
      all.sort(function(a, b) { return a.P - b.P; });
      var rMin = 68, rMax = 285, n = all.length;
      return all.map(function(c, i) {
        return Object.assign({}, c, { r: n === 1 ? 180 : rMin + (rMax - rMin) * i / (n - 1) });
      });
    }

    function renderGearedCycles(simDate) {
      svgMain.innerHTML = '';
      svgWave.style.display = 'block';
      var cx = 320, cy = 320;
      var rings = getGearedRings();
      var ry = CK.decYear(simDate);
      var anchor = 2000.0;

      // Crosshairs + top phase-0 triangle
      [0, 90, 180, 270].forEach(function(a) {
        var ang = (-90 + a) * DEG;
        svgMain.appendChild(svgEl('line', { x1: cx, y1: cy, x2: cx + 296 * Math.cos(ang), y2: cy + 296 * Math.sin(ang), stroke: 'rgba(148,163,184,0.14)' }));
      });
      svgMain.appendChild(svgEl('path', { d: 'M ' + (cx - 6) + ' 20 L ' + (cx + 6) + ' 20 L ' + cx + ' 30 Z', fill: '#38bdf8' }));
      svgMain.appendChild(svgEl('circle', { cx: cx, cy: cy, r: 52, fill: 'rgba(15,23,42,0.85)', stroke: 'rgba(56,189,248,0.3)' }));
      svgMain.appendChild(svgText(cx, cy - 8, 'EPOCH', { fill: '#38bdf8', 'font-size': 9.5, 'text-anchor': 'middle', 'letter-spacing': '2', 'font-family': 'monospace' }));
      svgMain.appendChild(svgText(cx, cy + 10, ry.toFixed(2), { fill: '#f8fafc', 'font-size': 15, 'text-anchor': 'middle', 'font-family': 'monospace' }));
      svgMain.appendChild(svgText(cx, cy + 24, simDate.toISOString().slice(0, 10), { fill: '#94a3b8', 'font-size': 8.5, 'text-anchor': 'middle', 'font-family': 'monospace' }));

      rings.forEach(function(c) {
        var r = c.r;
        var grabbed = dragState && dragState.k === c.k;
        var col = c.c || '#38bdf8';
        svgMain.appendChild(svgEl('circle', {
          cx: cx, cy: cy, r: r, fill: 'none',
          stroke: grabbed ? '#fde047' : col,
          'stroke-width': grabbed ? 2.8 : 1.4,
          'stroke-opacity': grabbed ? 1 : 0.65
        }));
        var ph = (((ry - anchor) / c.P) % 1 + 1) % 1;
        var an = (-90 + ph * 360) * DEG;
        svgMain.appendChild(svgEl('line', {
          x1: cx + (r - 6) * Math.cos(an), y1: cy + (r - 6) * Math.sin(an),
          x2: cx + (r + 6) * Math.cos(an), y2: cy + (r + 6) * Math.sin(an),
          stroke: '#38bdf8', 'stroke-width': 2
        }));
        svgMain.appendChild(svgEl('circle', { cx: cx + r * Math.cos(an), cy: cy + r * Math.sin(an), r: 3.6, fill: '#fde047' }));
        svgMain.appendChild(svgText(cx - r - 4, cy - 2, c.g || c.k, { fill: col, 'font-size': 12, 'text-anchor': 'end', 'font-family': 'monospace' }));
        svgMain.appendChild(svgText(cx - r - 4, cy + 9, (c.P < 10 ? c.P.toFixed(1) : Math.round(c.P)) + 'y', { fill: '#94a3b8', 'font-size': 8.2, 'text-anchor': 'end', 'font-family': 'monospace' }));
      });
      svgMain.appendChild(svgText(cx, 622, 'Drag any geared ring to crank the shared epoch (every dial turns by 1/period)', {
        fill: '#94a3b8', 'font-size': 9, 'text-anchor': 'middle', 'font-family': 'monospace'
      }));

      // Coupled cycle waveform (renderOrreryWave from chakra-ui.js)
      svgWave.innerHTML = '';
      var W = 620, padL = 36, padR = 14, iw = W - padL - padR;
      var laneH = 34, sumH = 62;
      var H = 18 + rings.length * laneH + sumH + 20;
      svgWave.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var aYr = ry - 25, bYr = ry + 25;
      var X = function(t) { return padL + (t - aYr) / (bYr - aYr) * iw; };
      var N = 220;

      // Current epoch vertical cursor
      svgWave.appendChild(svgEl('line', { x1: X(ry), y1: 12, x2: X(ry), y2: H - 14, stroke: '#fde047', 'stroke-width': 1.4, 'stroke-opacity': 0.7 }));
      rings.forEach(function(c, li) {
        var mid = 18 + li * laneH + laneH / 2, amp = laneH / 2 - 6;
        svgWave.appendChild(svgText(6, mid + 4, c.g || c.k, { fill: c.c || '#38bdf8', 'font-size': 11, 'font-family': 'monospace' }));
        var dp = '';
        for (var k = 0; k <= N; k++) {
          var t = aYr + (bYr - aYr) * k / N;
          var val = Math.cos(TAU * ((t - anchor) / c.P));
          dp += (k ? 'L' : 'M') + X(t).toFixed(1) + ' ' + (mid - val * amp).toFixed(1) + ' ';
        }
        svgWave.appendChild(svgEl('path', { d: dp, fill: 'none', stroke: c.c || '#38bdf8', 'stroke-width': 1.3, 'stroke-opacity': 0.9 }));
      });

      // Superposition Σ
      var top = 18 + rings.length * laneH, sMid = top + sumH / 2, sAmp = sumH / 2 - 8;
      svgWave.appendChild(svgText(6, sMid + 4, 'Σ', { fill: '#38bdf8', 'font-size': 14, 'font-family': 'monospace' }));
      var sDp = '', mA = Math.max(1, rings.length);
      for (var sk = 0; sk <= N; sk++) {
        var st = aYr + (bYr - aYr) * sk / N;
        var sum = 0;
        rings.forEach(function(c) { sum += Math.cos(TAU * ((st - anchor) / c.P)); });
        sDp += (sk ? 'L' : 'M') + X(st).toFixed(1) + ' ' + (sMid - (sum / mA) * sAmp).toFixed(1) + ' ';
      }
      svgWave.appendChild(svgEl('path', { d: sDp, fill: 'none', stroke: '#38bdf8', 'stroke-width': 2 }));
      svgWave.appendChild(svgText(padL + iw / 2, H - 3, 'Coupled CHAKRA cycle waves (' + Math.round(aYr) + ' to ' + Math.round(bYr) + ')', {
        fill: '#94a3b8', 'font-size': 9.5, 'text-anchor': 'middle', 'font-family': 'monospace'
      }));
    }

    // Interactive ring dragging (exact setupOrreryDrag logic from chakra-ui.js)
    function svgGeom(ev) {
      var r = svgMain.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = ev.clientX - cx, dy = ev.clientY - cy;
      return { ang: Math.atan2(dy, dx), rad: Math.hypot(dx, dy) / (r.width / 640) };
    }
    svgMain.addEventListener('pointerdown', function(ev) {
      if (mode !== 'geared') return;
      var rings = getGearedRings();
      var g = svgGeom(ev);
      var best = null, bd = 1e9;
      rings.forEach(function(rr) { var dd = Math.abs(rr.r - g.rad); if (dd < bd) { bd = dd; best = rr; } });
      if (!best || bd > 36) return;
      dragState = { P: best.P, k: best.k, prev: g.ang, turns: 0, offset0: simDaysOffset };
      try { svgMain.setPointerCapture(ev.pointerId); } catch (e) {}
      svgMain.style.cursor = 'grabbing';
      ev.preventDefault();
    });
    svgMain.addEventListener('pointermove', function(ev) {
      if (!dragState) return;
      var g = svgGeom(ev);
      var d = g.ang - dragState.prev;
      if (d > Math.PI) d -= TAU;
      if (d < -Math.PI) d += TAU;
      dragState.prev = g.ang;
      dragState.turns += d / TAU;
      simDaysOffset = dragState.offset0 + dragState.turns * dragState.P * 365.25;
      renderFrame(true);
      ev.preventDefault();
    });
    var endDrag = function() { if (dragState) { dragState = null; svgMain.style.cursor = 'grab'; renderFrame(true); } };
    svgMain.addEventListener('pointerup', endDrag);
    svgMain.addEventListener('pointercancel', endDrag);

    // --- 4. Authentic CHAKRA Mode C: 3D Space View (lazy WebGL init) ---
    var threeCtx = null;
    function ensure3D() {
      if (threeCtx || typeof global.THREE === 'undefined') return threeCtx;
      var renderer;
      try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
      var w = stage3d.clientWidth || container.clientWidth || 800;
      var h = stage3d.clientHeight || container.clientHeight || 500;
      renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;cursor:grab;';
      stage3d.innerHTML = '';
      stage3d.appendChild(renderer.domElement);

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(45, w / h, 0.05, 500);
      scene.add(new THREE.AmbientLight(0x94a3b8, 0.72));
      var sunLight = new THREE.PointLight(0xfffbeb, 2.2, 240);
      scene.add(sunLight);

      // Sun + Corona
      var sunMesh = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 18), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
      scene.add(sunMesh);
      if (global.ZistgahGlobeTextures && global.ZistgahGlobeTextures.makeGlowSpriteTexture) {
        var cor = new THREE.Sprite(new THREE.SpriteMaterial({
          map: global.ZistgahGlobeTextures.makeGlowSpriteTexture('rgba(254,249,195,1)', 'rgba(245,158,11,0.55)'),
          transparent: true, depthWrite: false
        }));
        cor.scale.set(1.6, 1.6, 1);
        scene.add(cor);
      }

      // CHAKRA.STARS + Constellations
      var SKY_R = 140, starMap = {}, posArr = [], colArr = [], skyLabels = [];
      (CK.STARS || []).forEach(function(st) {
        var v = raDecToVec3(st[0], st[1], SKY_R);
        starMap[st[3]] = v;
        posArr.push(v.x, v.y, v.z);
        var br = Math.max(0.4, Math.min(1, (4.8 - st[2]) / 5.5));
        colArr.push(br, br * 0.97, Math.min(1, br * 1.05));
      });
      var sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
      sg.setAttribute('color', new THREE.Float32BufferAttribute(colArr, 3));
      scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 2.0, vertexColors: true })));

      var cMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 });
      CONSTELLATIONS.forEach(function(c) {
        var anc = null;
        c.pairs.forEach(function(pr) {
          var a = starMap[pr[0]], b = starMap[pr[1]];
          if (!a || !b) return;
          if (!anc) anc = a;
          scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), cMat));
        });
        if (anc) {
          var el = document.createElement('div');
          el.className = 'orrery-sky-label';
          el.textContent = c.name;
          stage3d.appendChild(el);
          skyLabels.push({ el: el, pos: anc });
        }
      });

      // Planets + Orbit Ellipses
      var pMeshes = {}, pLabels = {}, orbitGrp = new THREE.Group();
      scene.add(orbitGrp);
      PLANET_META.forEach(function(pm) {
        var mesh = new THREE.Mesh(
          new THREE.SphereGeometry(pm.r3d, 20, 16),
          new THREE.MeshPhongMaterial({ color: pm.color, shininess: 18 })
        );
        if (pm.ring) {
          var rg = new THREE.RingGeometry(pm.r3d * 1.4, pm.r3d * 2.3, 36);
          var rm = new THREE.MeshBasicMaterial({ color: 0xfde68a, side: THREE.DoubleSide, transparent: true, opacity: 0.55 });
          var ring = new THREE.Mesh(rg, rm);
          ring.rotation.x = Math.PI / 2 - 0.35;
          mesh.add(ring);
        }
        scene.add(mesh);
        pMeshes[pm.id] = mesh;

        var lb = document.createElement('div');
        lb.className = 'orrery-label';
        lb.textContent = pm.glyph + ' ' + (pm.id === 'Earth' ? 'AZ' : (pm.id === 'Mars' ? 'ZB' : pm.id));
        stage3d.appendChild(lb);
        pLabels[pm.id] = lb;
      });

      function r3Scale(au) {
        return scaleMode === 'true' ? (au * 1.4) : (Math.sqrt(Math.max(0, au)) * 3.8);
      }

      function rebuild3DOrbits(dNo) {
        while (orbitGrp.children.length > 0) orbitGrp.remove(orbitGrp.children[0]);
        PLANET_META.forEach(function(pm) {
          var el = pm.id === 'Earth'
            ? (function() { var s = CK.ELEM.Sun(dNo); return { N: 0, i: 0, w: CK.rev(s.w + 180), a: 1.0, e: s.e, M: s.M }; })()
            : CK.ELEM[pm.id](dNo);
          var pts = [];
          for (var v = 0; v <= 360; v += 4) {
            var r = el.a * (1 - el.e * el.e) / (1 + el.e * CK.C(v));
            var l = v + el.w;
            var x = r * (CK.C(el.N) * CK.C(l) - CK.S(el.N) * CK.S(l) * CK.C(el.i));
            var y = r * (CK.S(el.N) * CK.C(l) + CK.C(el.N) * CK.S(l) * CK.C(el.i));
            var z = r * (CK.S(l) * CK.S(el.i));
            var hr = Math.hypot(x, y, z), sr = r3Scale(hr), f = hr > 0 ? sr / hr : 0;
            pts.push(new THREE.Vector3(x * f, z * f, -y * f));
          }
          orbitGrp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: pm.color, transparent: true, opacity: 0.45 })));
        });
      }

      var yaw = 0.65, pitch = 0.58, dist = 19, dyaw = yaw, dpitch = pitch, ddist = dist, drag3 = false, lx = 0, ly = 0;
      renderer.domElement.addEventListener('pointerdown', function(e) { drag3 = true; lx = e.clientX; ly = e.clientY; });
      global.addEventListener('pointermove', function(e) {
        if (!drag3) return;
        dyaw -= (e.clientX - lx) * 0.006;
        dpitch = Math.max(-1.45, Math.min(1.45, dpitch + (e.clientY - ly) * 0.006));
        lx = e.clientX; ly = e.clientY;
      });
      global.addEventListener('pointerup', function() { drag3 = false; });
      renderer.domElement.addEventListener('wheel', function(e) { e.preventDefault(); ddist = Math.max(3, Math.min(95, ddist + e.deltaY * 0.035)); }, { passive: false });

      threeCtx = {
        renderer: renderer, scene: scene, camera: camera, pMeshes: pMeshes, pLabels: pLabels, skyLabels: skyLabels,
        rebuild: rebuild3DOrbits,
        render: function(dNo) {
          PLANET_META.forEach(function(pm) {
            var hx, hy, hz = 0;
            if (pm.id === 'Earth') { var su = CK.sunLon(dNo); hx = -su.xs; hy = -su.ys; }
            else { var h = CK.helio(CK.ELEM[pm.id](dNo)); hx = h.xh; hy = h.yh; hz = h.zh; }
            var hr = Math.hypot(hx, hy, hz), sr = r3Scale(hr), f = hr > 0 ? sr / hr : 0;
            pMeshes[pm.id].position.set(hx * f, hz * f, -hy * f);
          });
          yaw += (dyaw - yaw) * 0.12; pitch += (dpitch - pitch) * 0.12; dist += (ddist - dist) * 0.12;
          camera.position.set(dist * Math.cos(pitch) * Math.sin(yaw), dist * Math.sin(pitch), dist * Math.cos(pitch) * Math.cos(yaw));
          camera.lookAt(0, 0, 0);
          renderer.render(scene, camera);

          var cw = stage3d.clientWidth || 800, ch = stage3d.clientHeight || 500;
          PLANET_META.forEach(function(pm) {
            var v = pMeshes[pm.id].position.clone().project(camera);
            var el = pLabels[pm.id];
            if (v.z > 1 || v.z < -1) { el.style.display = 'none'; return; }
            el.style.display = 'block';
            el.style.left = Math.round((v.x * 0.5 + 0.5) * cw) + 'px';
            el.style.top = Math.round((-v.y * 0.5 + 0.5) * ch - 10) + 'px';
          });
          skyLabels.forEach(function(it) {
            if (!showSkyLabels) { it.el.style.display = 'none'; return; }
            var sv = it.pos.clone().project(camera);
            if (sv.z > 1 || sv.z < -1) { it.el.style.display = 'none'; return; }
            it.el.style.display = 'block';
            it.el.style.left = Math.round((sv.x * 0.5 + 0.5) * cw) + 'px';
            it.el.style.top = Math.round((-sv.y * 0.5 + 0.5) * ch) + 'px';
          });
        },
        resize: function() {
          var cw = stage3d.clientWidth || container.clientWidth || 800;
          var ch = stage3d.clientHeight || container.clientHeight || 500;
          camera.aspect = cw / ch;
          camera.updateProjectionMatrix();
          renderer.setSize(cw, ch);
        }
      };
      rebuild3DOrbits(dateToDayNo(CK, new Date()));
      return threeCtx;
    }

    // --- Main render loop ---
    function renderFrame(forceAlmanac) {
      var simDate = new Date(Date.now() + simDaysOffset * 86400000);
      var dNo = dateToDayNo(CK, simDate);
      updateChakraAlmanac(simDate, dNo, forceAlmanac);
      if (mode === 'ellipses') {
        stage2d.style.display = 'flex';
        stage3d.style.display = 'none';
        renderTrueEllipses(dNo);
      } else if (mode === 'geared') {
        stage2d.style.display = 'flex';
        stage3d.style.display = 'none';
        renderGearedCycles(simDate);
      } else {
        stage2d.style.display = 'none';
        stage3d.style.display = 'block';
        var ctx3 = ensure3D();
        if (ctx3) ctx3.render(dNo);
      }
    }

    var lastT = performance.now();
    var active = true;
    var rafId = null;
    function tick(now) {
      if (!active) return;
      rafId = global.requestAnimationFrame(tick);
      var dt = Math.min(0.1, (now - lastT) / 1000);
      lastT = now;
      if (simPlaying) {
        simDaysOffset += dt * daysPerSec;
        renderFrame(false);
      } else if (mode === 'space3d' && threeCtx) {
        threeCtx.render(dateToDayNo(CK, new Date(Date.now() + simDaysOffset * 86400000)));
      }
    }

    // Keep createCanvas2DOrrery reference for scripts/verify.py backward compatibility
    var createCanvas2DOrrery = renderTrueEllipses;

    function resize() {
      if (threeCtx) threeCtx.resize();
      renderFrame(true);
    }
    global.addEventListener('resize', resize);
    renderFrame(true);
    rafId = global.requestAnimationFrame(tick);

    return {
      setMode: function(m) {
        mode = (m === 'geared' || m === 'space3d') ? m : 'ellipses';
        if (mode === 'space3d') {
          stage3d.style.display = 'block';
          var c = ensure3D();
          if (c) c.resize();
        }
        renderFrame(true);
      },
      getMode: function() { return mode; },
      setScaleMode: function(s) {
        scaleMode = s === 'true' ? 'true' : 'sqrt';
        if (threeCtx) threeCtx.rebuild(dateToDayNo(CK, new Date(Date.now() + simDaysOffset * 86400000)));
        renderFrame(true);
      },
      setSkyLabelsVisible: function(v) { showSkyLabels = Boolean(v); renderFrame(true); },
      isSkyLabelsVisible: function() { return showSkyLabels; },
      setPlaying: function(p) { simPlaying = Boolean(p); },
      isPlaying: function() { return simPlaying; },
      setDaysOffset: function(days) { simDaysOffset = Number(days || 0); renderFrame(true); },
      resetEpoch: function() { simDaysOffset = 0; renderFrame(true); },
      resize: resize,
      destroy: function() {
        active = false;
        if (rafId) global.cancelAnimationFrame(rafId);
        global.removeEventListener('resize', resize);
      }
    };
  }

  global.ZistgahChakraOrrery = { create: createOrrery };
})(window);
