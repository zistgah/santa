/* SPDX-License-Identifier: GPL-3.0-only */
/* Story, text, poster artwork and marks: (c) 2026 Abhishek Choudhary, AyeAI. All rights reserved. */
/* Reusable To-Scale Solar System Orrery powered by project-ilm/chakra (vendor/chakra-core.js) */
(function(global) {
  'use strict';

  var DEG = Math.PI / 180;

  var PLANETS = [
    { id: 'Sun',     label: 'Sun',     a: 0,       rTrue: 0.095, color: 0xfde047, emissive: 0xf59e0b },
    { id: 'Mercury', label: 'Mercury', a: 0.387,   rTrue: 0.028, color: 0x94a3b8 },
    { id: 'Venus',   label: 'Venus',   a: 0.723,   rTrue: 0.042, color: 0xfcd34d },
    { id: 'Earth',   label: 'Earth (AZ)', a: 1.000, rTrue: 0.048, color: 0x38bdf8 },
    { id: 'Mars',    label: 'Mars (ZB)',  a: 1.524, rTrue: 0.036, color: 0xf97316 },
    { id: 'Jupiter', label: 'Jupiter', a: 5.203,   rTrue: 0.095, color: 0xd97706 },
    { id: 'Saturn',  label: 'Saturn',  a: 9.555,   rTrue: 0.082, color: 0xfde68a, ring: true },
    { id: 'Uranus',  label: 'Uranus',  a: 19.182,  rTrue: 0.058, color: 0x67e8f9 },
    { id: 'Neptune', label: 'Neptune', a: 30.058,  rTrue: 0.056, color: 0x3b82f6 }
  ];

  // Constellation stick-figure pairs matched against CHAKRA.STARS names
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

  function raDecToVec3(raDeg, decDeg, radius) {
    var ra = raDeg * DEG;
    var dec = decDeg * DEG;
    var cd = Math.cos(dec);
    return new THREE.Vector3(
      radius * cd * Math.cos(ra),
      radius * Math.sin(dec),
      -radius * cd * Math.sin(ra)
    );
  }

  function dateToDayNo(CHAKRA, dateObj) {
    var y = dateObj.getUTCFullYear();
    var m = dateObj.getUTCMonth() + 1;
    var d = dateObj.getUTCDate();
    var h = dateObj.getUTCHours() + dateObj.getUTCMinutes() / 60 + dateObj.getUTCSeconds() / 3600;
    return CHAKRA.dayNo(y, m, d) + h / 24;
  }

  function scaleRadius(au, mode) {
    if (mode === 'true') {
      // Strictly linear AU scale: 1 AU = 2.2 units (Neptune at ~66 units)
      return au * 2.2;
    }
    // Viewable log-compressed scale preserving exact CHAKRA heliocentric angles
    return au <= 0 ? 0 : Math.log2(1 + au * 2.4) * 2.3;
  }

  function createCanvas2DOrrery(container, CHAKRA, options) {
    var canvas = document.createElement('canvas');
    canvas.style.cssText = 'width:100%;height:100%;display:block;';
    container.innerHTML = '';
    container.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var scaleMode = options.scaleMode || 'true';
    var simDaysOffset = 0;
    var simPlaying = true;
    var daysPerSec = options.daysPerSec || 12;
    var lastTime = performance.now();
    var active = true;
    var rafId = null;

    function resize() {
      canvas.width = Math.max(300, container.clientWidth || global.innerWidth || 800);
      canvas.height = Math.max(240, container.clientHeight || global.innerHeight || 500);
    }
    resize();
    global.addEventListener('resize', resize);

    function draw(now) {
      if (!active) return;
      rafId = global.requestAnimationFrame(draw);
      var dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      if (simPlaying) simDaysOffset += dt * daysPerSec;

      var simDate = new Date(Date.now() + simDaysOffset * 86400000);
      var dNo = dateToDayNo(CHAKRA, simDate);
      var dateEl = document.getElementById('orreryDateReadout');
      if (dateEl) dateEl.textContent = simDate.toISOString().slice(0, 10) + ' UTC | ' + (scaleMode === 'true' ? 'To-Scale AU (2D)' : 'Log View (2D)');

      var w = canvas.width, h = canvas.height;
      var cx = w / 2, cy = h / 2;
      var maxR = Math.min(w, h) * 0.44;
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, h);

      // Stars from CHAKRA.STARS
      (CHAKRA.STARS || []).forEach(function(st) {
        var sx = ((st[0] % 360) / 360) * w;
        var sy = ((90 - st[1]) / 180) * h;
        ctx.fillStyle = 'rgba(226,232,240,0.75)';
        ctx.fillRect(sx, sy, 2, 2);
      });

      var maxAU = scaleMode === 'true' ? 31 : Math.log2(1 + 31 * 2.4);
      var toPx = function(au) {
        var v = scaleMode === 'true' ? au : (au <= 0 ? 0 : Math.log2(1 + au * 2.4));
        return (v / maxAU) * maxR;
      };

      // Orbits & planets
      PLANETS.forEach(function(p) {
        if (p.a > 0) {
          ctx.strokeStyle = 'rgba(148,163,184,0.28)';
          ctx.beginPath();
          ctx.arc(cx, cy, toPx(p.a), 0, Math.PI * 2);
          ctx.stroke();
        }
        var px = cx, py = cy;
        if (p.id === 'Earth') {
          var su = CHAKRA.sunLon(dNo);
          var r = toPx(Math.hypot(su.xs, su.ys));
          var a = Math.atan2(-su.ys, -su.xs);
          px = cx + r * Math.cos(a); py = cy - r * Math.sin(a);
        } else if (p.id !== 'Sun') {
          var el = CHAKRA.ELEM[p.id](dNo);
          var he = CHAKRA.helio(el);
          var hr = Math.hypot(he.xh, he.yh);
          var sr = toPx(hr);
          var ang = Math.atan2(he.yh, he.xh);
          px = cx + sr * Math.cos(ang); py = cy - sr * Math.sin(ang);
        }
        ctx.fillStyle = '#' + p.color.toString(16).padStart(6, '0');
        ctx.beginPath();
        ctx.arc(px, py, p.id === 'Sun' ? 8 : 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '11px system-ui,sans-serif';
        ctx.fillText(p.label, px + 7, py + 3);
      });
    }
    rafId = global.requestAnimationFrame(draw);

    return {
      setScaleMode: function(m) { scaleMode = m === 'log' ? 'log' : 'true'; },
      setPlaying: function(p) { simPlaying = Boolean(p); },
      isPlaying: function() { return simPlaying; },
      resetEpoch: function() { simDaysOffset = 0; },
      resize: resize,
      destroy: function() { active = false; if (rafId) global.cancelAnimationFrame(rafId); global.removeEventListener('resize', resize); }
    };
  }

  function createOrrery(container, options) {
    options = options || {};
    var CHAKRA = global.Chakra || global.CHAKRA;
    if (!container || !CHAKRA) return null;

    if (typeof global.THREE === 'undefined') {
      return createCanvas2DOrrery(container, CHAKRA, options);
    }

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) {
      return createCanvas2DOrrery(container, CHAKRA, options);
    }
    var width = container.clientWidth || 800;
    var height = container.clientHeight || 500;
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;cursor:grab;';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(45, width / height, 0.05, 500);

    scene.add(new THREE.AmbientLight(0x94a3b8, 0.65));
    var sunLight = new THREE.PointLight(0xfffbeb, 2.2, 220);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    var scaleMode = options.scaleMode || 'true'; // default to-scale AU as requested
    var simDaysOffset = 0;
    var simPlaying = true;
    var daysPerSec = options.daysPerSec || 12;

    // --- Celestial Sphere: CHAKRA.STARS + Constellations ---
    var SKY_R = 140;
    var starGroup = new THREE.Group();
    scene.add(starGroup);

    var starMap = {};
    var starPositions = [];
    var starColors = [];
    var starsArr = CHAKRA.STARS || [];

    starsArr.forEach(function(st) {
      var ra = st[0], dec = st[1], mag = st[2], name = st[3];
      var v = raDecToVec3(ra, dec, SKY_R);
      starMap[name] = v;
      starPositions.push(v.x, v.y, v.z);
      var bright = Math.max(0.35, Math.min(1.0, (4.8 - mag) / 5.5));
      starColors.push(bright, bright * 0.97, Math.min(1.0, bright * 1.05));
    });

    var sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    sGeo.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));
    starGroup.add(new THREE.Points(sGeo, new THREE.PointsMaterial({ size: 1.9, vertexColors: true, transparent: true, opacity: 0.95 })));

    // Constellation stick-figures + optional constellation & nakshatra labels
    var constLineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 });
    var showSkyLabels = true;
    var skyLabelNodes = [];

    CONSTELLATIONS.forEach(function(c) {
      var anchor = null;
      c.pairs.forEach(function(pair) {
        var a = starMap[pair[0]];
        var b = starMap[pair[1]];
        if (!a || !b) return;
        if (!anchor) anchor = a;
        var g = new THREE.BufferGeometry().setFromPoints([a, b]);
        starGroup.add(new THREE.Line(g, constLineMat));
      });
      if (anchor) {
        var cl = document.createElement('div');
        cl.className = 'orrery-sky-label';
        cl.textContent = c.name;
        container.appendChild(cl);
        skyLabelNodes.push({ el: cl, pos: anchor });
      }
    });

    // Bright named nakshatra yogatara markers (Sirius, Polaris/Dhruva, Spica/Citra, Antares/Jyeshtha, Vega/Abhijit)
    var FEATURED_STARS = ['Polaris', 'Sirius', 'Spica', 'Antares', 'Vega', 'Arcturus', 'Aldebaran', 'Betelgeuse'];
    starsArr.forEach(function(st) {
      if (FEATURED_STARS.indexOf(st[3]) === -1) return;
      var v = starMap[st[3]];
      if (!v) return;
      var sl = document.createElement('div');
      sl.className = 'orrery-sky-label nak';
      sl.textContent = st[4] ? (st[3] + ' · ' + st[4]) : st[3];
      container.appendChild(sl);
      skyLabelNodes.push({ el: sl, pos: v });
    });

    // Subtle background deep-field stars
    var bgCount = 700;
    var bgArr = new Float32Array(bgCount * 3);
    for (var i = 0; i < bgCount; i++) {
      var theta = Math.random() * Math.PI * 2;
      var phi = Math.acos(2 * Math.random() - 1);
      var rr = SKY_R + 8 + Math.random() * 25;
      bgArr[i * 3] = rr * Math.sin(phi) * Math.cos(theta);
      bgArr[i * 3 + 1] = rr * Math.cos(phi);
      bgArr[i * 3 + 2] = rr * Math.sin(phi) * Math.sin(theta);
    }
    var bgGeo = new THREE.BufferGeometry();
    bgGeo.setAttribute('position', new THREE.BufferAttribute(bgArr, 3));
    scene.add(new THREE.Points(bgGeo, new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.55, transparent: true, opacity: 0.55 })));

    // --- Planet Meshes, Labels & Orbit Paths ---
    var planetMeshes = {};
    var orbitGroup = new THREE.Group();
    scene.add(orbitGroup);

    var moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
    );
    scene.add(moonMesh);

    // Radiant procedural Sun corona sprite
    if (global.ZistgahGlobeTextures && global.ZistgahGlobeTextures.makeGlowSpriteTexture) {
      var sunCorona = new THREE.Sprite(new THREE.SpriteMaterial({
        map: global.ZistgahGlobeTextures.makeGlowSpriteTexture('rgba(254,249,195,1)', 'rgba(245,158,11,0.55)'),
        transparent: true,
        depthWrite: false
      }));
      sunCorona.scale.set(1.65, 1.65, 1);
      scene.add(sunCorona);
    }

    // --- Ecliptic Zodiac Ring (12 Rashis from project-ilm/chakra) ---
    var rashiRingR = 14.5;
    var rashiPts = [];
    for (var rk = 0; rk <= 96; rk++) {
      var ra0 = (rk / 96) * Math.PI * 2;
      rashiPts.push(new THREE.Vector3(rashiRingR * Math.cos(ra0), 0, -rashiRingR * Math.sin(ra0)));
    }
    scene.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(rashiPts),
      new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.35 })
    ));
    var rashiList = CHAKRA.RASHI || [];
    rashiList.forEach(function(rObj, rIdx) {
      var ang = (rIdx * 30 + 15) * DEG;
      var rp = new THREE.Vector3(rashiRingR * 1.04 * Math.cos(ang), 0.1, -rashiRingR * 1.04 * Math.sin(ang));
      var rl = document.createElement('div');
      rl.className = 'orrery-sky-label rashi';
      rl.textContent = rObj[1] + ' ' + rObj[0];
      container.appendChild(rl);
      skyLabelNodes.push({ el: rl, pos: rp });
    });

    // Live CHAKRA 10-Calendar + Panchanga + Graha telemetry updater
    var lastCalUpdateMs = 0;
    function updateChakraReadout(simDate, dNo) {
      var nowMs = performance.now();
      if (nowMs - lastCalUpdateMs < 400) return;
      lastCalUpdateMs = nowMs;
      var panel = document.getElementById('chakraAlmanacBody');
      if (!panel) return;
      try {
        var Y = simDate.getUTCFullYear();
        var M = simDate.getUTCMonth() + 1;
        var D = simDate.getUTCDate();
        var jdn = CHAKRA.greg2jdn(Y, M, D);
        var ph = CHAKRA.phaseInfo ? CHAKRA.phaseInfo(dNo) : null;
        var sh = CHAKRA.solarHijri ? CHAKRA.solarHijri(dNo, Y) : null;
        var hSunni = CHAKRA.hijriSunni ? CHAKRA.hijriSunni(jdn) : null;
        var hShia = CHAKRA.hijriShia ? CHAKRA.hijriShia(jdn) : null;
        var heb = CHAKRA.hebrew ? CHAKRA.hebrew(jdn) : null;
        var nanak = CHAKRA.nanakshahi ? CHAKRA.nanakshahi(jdn) : null;
        var chi = CHAKRA.chineseYear ? CHAKRA.chineseYear(Y) : '';
        var tib = CHAKRA.tibetYear ? CHAKRA.tibetYear(Y) : '';
        var may = CHAKRA.mayan ? CHAKRA.mayan(jdn) : null;
        var gr = CHAKRA.grahas ? CHAKRA.grahas(dNo) : null;
        var hm = CHAKRA.HIJRI_M || [];
        var ay = CHAKRA.ayan ? CHAKRA.ayan(Y) : 24.2;
        var moonSid = gr ? ((gr.Moon - ay + 360) % 360) : 0;
        var nakName = (CHAKRA.NAK && CHAKRA.NAK[Math.floor(moonSid / (360 / 27)) % 27]) || '';
        var rashiMoon = (CHAKRA.RASHI && CHAKRA.RASHI[Math.floor(moonSid / 30) % 12]) || ['', ''];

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
            var isR = (n !== 'Sun' && n !== 'Moon' && CHAKRA.retro && CHAKRA.retro(n, dNo)) ? '℞' : '';
            return (CHAKRA.GRAHA_GLYPH[n] || n) + Math.round(gr[n]) + '°' + isR;
          }).join(' ');
          lines.push('<strong>Grahas (Tropical):</strong> ' + gStr);
        }
        panel.innerHTML = lines.join('<br>');
      } catch (e) {
        panel.textContent = 'Chakra epoch: ' + simDate.toISOString().slice(0, 10) + ' UTC';
      }
    }

    var labelEls = {};
    var planetInfo = {};
    PLANETS.forEach(function(p) {
      var mat = p.id === 'Sun'
        ? new THREE.MeshBasicMaterial({ color: p.color })
        : new THREE.MeshPhongMaterial({ color: p.color, shininess: 18 });
      var mesh = new THREE.Mesh(new THREE.SphereGeometry(p.rTrue * (p.id === 'Sun' ? 2.1 : 1.5), 24, 18), mat);
      scene.add(mesh);
      planetMeshes[p.id] = mesh;

      if (p.ring) {
        var rGeo = new THREE.RingGeometry(p.rTrue * 2.0, p.rTrue * 3.3, 40);
        var rMat = new THREE.MeshBasicMaterial({ color: 0xfde68a, side: THREE.DoubleSide, transparent: true, opacity: 0.55 });
        var ring = new THREE.Mesh(rGeo, rMat);
        ring.rotation.x = Math.PI / 2 - 0.35;
        mesh.add(ring);
      }

      var lbl = document.createElement('button');
      lbl.type = 'button';
      lbl.className = 'orrery-label';
      lbl.textContent = p.label;
      lbl.addEventListener('click', function(ev) {
        ev.stopPropagation();
        var info = planetInfo[p.id] || (p.label + ' (' + p.a + ' AU)');
        if (global.ZistgahUtils && global.ZistgahUtils.showToast) global.ZistgahUtils.showToast(info);
      });
      container.appendChild(lbl);
      labelEls[p.id] = lbl;
    });

    function rebuildOrbits() {
      while (orbitGroup.children.length > 0) orbitGroup.remove(orbitGroup.children[0]);
      var d0 = dateToDayNo(CHAKRA, new Date());
      PLANETS.forEach(function(p) {
        if (p.id === 'Sun') return;
        var pts = [];
        var samples = 96;
        var period = Math.sqrt(Math.pow(p.a, 3)) * 365.25;
        for (var k = 0; k <= samples; k++) {
          var dk = d0 + (k / samples) * period;
          var pos;
          if (p.id === 'Earth') {
            var su = CHAKRA.sunLon(dk);
            var rr = scaleRadius(Math.hypot(su.xs, su.ys), scaleMode);
            var ang = Math.atan2(-su.ys, -su.xs);
            pos = new THREE.Vector3(rr * Math.cos(ang), 0, -rr * Math.sin(ang));
          } else {
            var el = CHAKRA.ELEM[p.id](dk);
            var h = CHAKRA.helio(el);
            var hr = Math.hypot(h.xh, h.yh, h.zh);
            var sr = scaleRadius(hr, scaleMode);
            var factor = hr > 0 ? sr / hr : 0;
            pos = new THREE.Vector3(h.xh * factor, h.zh * factor, -h.yh * factor);
          }
          pts.push(pos);
        }
        var og = new THREE.BufferGeometry().setFromPoints(pts);
        orbitGroup.add(new THREE.Line(og, new THREE.LineBasicMaterial({ color: p.color, transparent: true, opacity: 0.38 })));
      });
    }

    function updatePositions(dayNo) {
      var earthPos = new THREE.Vector3();
      PLANETS.forEach(function(p) {
        var mesh = planetMeshes[p.id];
        if (!mesh) return;
        if (p.id === 'Sun') {
          mesh.position.set(0, 0, 0);
          planetInfo.Sun = 'Sun (0.00 AU) | Center of the Chakra Orrery';
          return;
        }
        if (p.id === 'Earth') {
          var su = CHAKRA.sunLon(dayNo);
          var erAU = Math.hypot(su.xs, su.ys);
          var er = scaleRadius(erAU, scaleMode);
          var ea = Math.atan2(-su.ys, -su.xs);
          earthPos.set(er * Math.cos(ea), 0, -er * Math.sin(ea));
          mesh.position.copy(earthPos);
          planetInfo.Earth = 'Earth (AZ) | ' + erAU.toFixed(3) + ' AU | 35 Zistgah Domes + Mah (Moon)';
          return;
        }
        var el = CHAKRA.ELEM[p.id](dayNo);
        var h = CHAKRA.helio(el);
        var hr = Math.hypot(h.xh, h.yh, h.zh);
        var sr = scaleRadius(hr, scaleMode);
        var factor = hr > 0 ? sr / hr : 0;
        mesh.position.set(h.xh * factor, h.zh * factor, -h.yh * factor);
        planetInfo[p.id] = p.label + ' | ' + hr.toFixed(2) + ' AU from Sun (Chakra ephemeris)';
      });

      // Moon (Mah) around Earth (AZ)
      var mlon = CHAKRA.moonLon(dayNo) * DEG;
      var md = 0.24;
      moonMesh.position.set(
        earthPos.x + md * Math.cos(mlon),
        earthPos.y + 0.02 * Math.sin(mlon),
        earthPos.z - md * Math.sin(mlon)
      );
    }

    // Camera orbit controls
    var yaw = 0.65, pitch = 0.55, dist = scaleMode === 'true' ? 18 : 16;
    var desiredYaw = yaw, desiredPitch = pitch, desiredDist = dist;
    var dragging = false, lx = 0, ly = 0;

    renderer.domElement.addEventListener('pointerdown', function(e) {
      dragging = true; lx = e.clientX; ly = e.clientY;
      renderer.domElement.style.cursor = 'grabbing';
    });
    global.addEventListener('pointermove', function(e) {
      if (!dragging) return;
      desiredYaw -= (e.clientX - lx) * 0.006;
      desiredPitch = Math.max(-1.45, Math.min(1.45, desiredPitch + (e.clientY - ly) * 0.006));
      lx = e.clientX; ly = e.clientY;
    });
    global.addEventListener('pointerup', function() {
      dragging = false;
      renderer.domElement.style.cursor = 'grab';
    });
    renderer.domElement.addEventListener('wheel', function(e) {
      e.preventDefault();
      desiredDist = Math.max(2.2, Math.min(115, desiredDist + e.deltaY * 0.04));
    }, { passive: false });

    function updateLabels() {
      var w = container.clientWidth || 800;
      var h = container.clientHeight || 500;
      PLANETS.forEach(function(p) {
        var el = labelEls[p.id];
        var mesh = planetMeshes[p.id];
        if (!el || !mesh) return;
        var v = mesh.position.clone().project(camera);
        if (v.z > 1 || v.z < -1) { el.style.display = 'none'; return; }
        el.style.display = 'block';
        el.style.left = Math.round((v.x * 0.5 + 0.5) * w) + 'px';
        el.style.top = Math.round((-v.y * 0.5 + 0.5) * h - 10) + 'px';
      });
      skyLabelNodes.forEach(function(item) {
        if (!showSkyLabels) { item.el.style.display = 'none'; return; }
        var sv = item.pos.clone().project(camera);
        if (sv.z > 1 || sv.z < -1) { item.el.style.display = 'none'; return; }
        item.el.style.display = 'block';
        item.el.style.left = Math.round((sv.x * 0.5 + 0.5) * w) + 'px';
        item.el.style.top = Math.round((-sv.y * 0.5 + 0.5) * h) + 'px';
      });
    }

    function resize() {
      var w = container.clientWidth || 800;
      var h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    rebuildOrbits();
    var lastTime = performance.now();
    var active = true;
    var rafId = null;

    function animate(now) {
      if (!active) return;
      rafId = global.requestAnimationFrame(animate);
      var dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      if (simPlaying) simDaysOffset += dt * daysPerSec;

      var simDate = new Date(Date.now() + simDaysOffset * 86400000);
      var dNo = dateToDayNo(CHAKRA, simDate);
      updatePositions(dNo);
      updateChakraReadout(simDate, dNo);

      var dateEl = document.getElementById('orreryDateReadout');
      if (dateEl) dateEl.textContent = simDate.toISOString().slice(0, 10) + ' UTC | ' + (scaleMode === 'true' ? 'To-Scale AU' : 'Log View');

      yaw += (desiredYaw - yaw) * 0.12;
      pitch += (desiredPitch - pitch) * 0.12;
      dist += (desiredDist - dist) * 0.12;
      var cp = Math.cos(pitch);
      camera.position.set(dist * cp * Math.sin(yaw), dist * Math.sin(pitch), dist * cp * Math.cos(yaw));
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      updateLabels();
    }

    global.addEventListener('resize', resize);
    rafId = global.requestAnimationFrame(animate);

    return {
      setScaleMode: function(mode) {
        scaleMode = mode === 'log' ? 'log' : 'true';
        rebuildOrbits();
        desiredDist = scaleMode === 'true' ? 24 : 15;
      },
      setSkyLabelsVisible: function(vis) { showSkyLabels = Boolean(vis); },
      isSkyLabelsVisible: function() { return showSkyLabels; },
      setPlaying: function(play) { simPlaying = Boolean(play); },
      isPlaying: function() { return simPlaying; },
      setDaysOffset: function(days) { simDaysOffset = Number(days || 0); },
      resetEpoch: function() { simDaysOffset = 0; },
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
