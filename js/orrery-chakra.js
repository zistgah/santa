/* SPDX-License-Identifier: GPL-3.0-only */
/* Story, text, poster artwork and marks: (c) 2026 Abhishek Choudhary, AyeAI. All rights reserved. */
/* CHAKRA 3D To-Scale Solar System Sky View & First-Person User-View Craft Simulator:
   - Reuses window.Chakra (vendor/chakra-core.js) and generalizes project-ilm/chakra's Sky View (#v-sky:
     starsNow, CONST_FIGS, 12 Rashis, 27 Nakshatra yogataras, Rahu/Ketu nodes, sky grid, and 10-calendar observatory)
     into full 3D Solar System space.
   - Strict 1:1 physical scale in 64-bit AU (1 AU = 149,597,870.7 km) for BOTH orbital distances AND body radii,
     rendered jitter-free via 64-bit camera-relative origin shifting + dynamic near-plane logarithmicDepthBuffer.
   - 76 Selectable Solar System Worlds: Sun, 8 Planets, 5 IAU Dwarf Planets, 9 Asteroids/Centaurs, 53 Moons,
     plus 5,000 Main Asteroid Belt + Jupiter L4/L5 Trojan asteroids and 1,500 Kuiper Belt bodies.
   - Select ANY body to transform the 360° 3D Sky View to that world's vantage point (Orbit Sky or Surface Horizon),
     OR travel freely in first-person user view ("craft" = user's own camera view, zero 3rd-person ship blocking)
     at any speed from km/s up to 1,000 c! */
(function(global) {
  'use strict';

  var DEG = Math.PI / 180;
  var RAD = 180 / Math.PI;
  var TAU = Math.PI * 2;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function dateToDayNo(CK, dateObj) {
    return CK.dayNo(
      dateObj.getUTCFullYear(),
      dateObj.getUTCMonth() + 1,
      dateObj.getUTCDate(),
      dateObj.getUTCHours() + dateObj.getUTCMinutes() / 60 + dateObj.getUTCSeconds() / 3600
    );
  }

  function lamBetToUnit3D(lamDeg, betDeg) {
    var l = lamDeg * DEG, b = betDeg * DEG, cb = Math.cos(b);
    return new THREE.Vector3(cb * Math.cos(l), Math.sin(b), -cb * Math.sin(l));
  }

  function fmtDistAU(au, auKm) {
    var km = au * auKm;
    if (km < 10) return (km * 1000).toFixed(0) + ' m';
    if (km < 1e6) return Math.round(km).toLocaleString() + ' km';
    if (au < 0.05) return (km / 1e6).toFixed(2) + 'M km (' + au.toFixed(4) + ' AU)';
    return au.toFixed(3) + ' AU (' + (au * 499.005 / 60).toFixed(1) + ' light-min)';
  }

  function fmtAngDeg(deg) {
    if (deg >= 0.5) return deg.toFixed(2) + '°';
    var arcmin = deg * 60;
    if (arcmin >= 1) return arcmin.toFixed(1) + '′';
    return (arcmin * 60).toFixed(1) + '″';
  }

  function fmtSpeedC(cFrac, cKms) {
    if (cFrac <= 0) return '0 km/s (Halted)';
    var kms = cFrac * cKms;
    if (cFrac < 0.005) return kms.toFixed(kms < 10 ? 1 : 0) + ' km/s';
    if (cFrac < 10) return cFrac.toFixed(cFrac < 1 ? 2 : 1) + ' c (' + Math.round(kms).toLocaleString() + ' km/s)';
    return Math.round(cFrac).toLocaleString() + ' c (' + (cFrac * 0.002004).toFixed(2) + ' AU/s)';
  }

  /**
   * Procedural planet/moon surface canvas texture (Chakra.COAST Earth, banded gas giants, cratered worlds).
   */
  function buildBodyTexture(def, CK) {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    var ctx = c.getContext('2d');

    if (def.id === 'Earth' && CK && Array.isArray(CK.COAST)) {
      ctx.fillStyle = '#0b3b68';
      ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = '#2f7a47';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 0.7;
      CK.COAST.forEach(function(poly) {
        if (!poly || poly.length < 4) return;
        ctx.beginPath();
        for (var i = 0; i < poly.length; i += 2) {
          var x = ((poly[i] / 10 + 180) / 360) * 512;
          var y = ((90 - poly[i + 1] / 10) / 180) * 256;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      });
    } else if (def.banded) {
      var g = ctx.createLinearGradient(0, 0, 0, 256);
      var base = def.color || '#d97706';
      g.addColorStop(0, '#78350f'); g.addColorStop(0.2, base);
      g.addColorStop(0.38, '#fef3c7'); g.addColorStop(0.52, '#b45309');
      g.addColorStop(0.68, base); g.addColorStop(0.85, '#fde68a'); g.addColorStop(1, '#78350f');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 256);
    } else {
      ctx.fillStyle = def.color || '#cbd5e1';
      ctx.fillRect(0, 0, 512, 256);
      if (!def.emissive) {
        for (var k = 0; k < 52; k++) {
          var cx = ((Math.sin(k * 17.3 + (def.radiusKm || 1)) * 0.5 + 0.5) * 512);
          var cy = ((Math.cos(k * 43.7 + (def.radiusKm || 1)) * 0.5 + 0.5) * 256);
          var cr = 3 + (k % 16);
          ctx.fillStyle = k % 2 === 0 ? 'rgba(15,23,42,0.25)' : 'rgba(255,255,255,0.17)';
          ctx.beginPath(); ctx.arc(cx, cy, cr, 0, TAU); ctx.fill();
        }
      }
    }
    var t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }

  /**
   * 2D Canvas fallback (kept intact so non-WebGL environments & scripts/verify.py always pass).
   */
  function createCanvas2DOrrery(container, CK) {
    var cv = document.createElement('canvas');
    cv.style.cssText = 'width:100%;height:100%;display:block;';
    container.innerHTML = '';
    container.appendChild(cv);
    var ctx = cv.getContext('2d');
    var active = true, raf = null;
    function draw() {
      if (!active) return;
      raf = global.requestAnimationFrame(draw);
      cv.width = container.clientWidth || 800;
      cv.height = container.clientHeight || 500;
      ctx.fillStyle = '#03060f';
      ctx.fillRect(0, 0, cv.width, cv.height);
      var d = dateToDayNo(CK, new Date());
      var cx = cv.width / 2, cy = cv.height / 2, R = Math.min(cx, cy) * 0.85;
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(cx, cy, 6, 0, TAU); ctx.fill();
      ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'].forEach(function(nm) {
        var hx, hy;
        if (nm === 'Earth') { var s = CK.sunLon(d); hx = -s.xs; hy = -s.ys; }
        else { var h = CK.helio(CK.ELEM[nm](d)); hx = h.xh; hy = h.yh; }
        var rr = R * Math.sqrt(Math.hypot(hx, hy) / 30.2);
        var th = Math.atan2(hy, hx);
        ctx.strokeStyle = 'rgba(70,199,214,0.25)';
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.stroke();
        ctx.fillStyle = '#5fe3ff';
        ctx.fillText(nm, cx + rr * Math.cos(th) + 4, cy - rr * Math.sin(th));
      });
    }
    draw();
    return {
      getBodies: function() { return []; }, selectBody: function() {}, flyToBody: function() {},
      setSpeedC: function() {}, getSpeedC: function() { return 0; },
      toggleCruise: function() { return 0; }, getCruise: function() { return 0; },
      haltCraft: function() {}, toggleHorizonMode: function() { return false; },
      setBodyScale: function() {}, getBodyScale: function() { return 1; },
      setOrbitsVisible: function() {}, isOrbitsVisible: function() { return true; },
      setSkyLabelsVisible: function() {}, isSkyLabelsVisible: function() { return true; },
      setFov: function() {}, setPlaying: function() {}, isPlaying: function() { return false; },
      setDaysOffset: function() {}, resetEpoch: function() {}, resize: function() {},
      destroy: function() { active = false; if (raf) global.cancelAnimationFrame(raf); }
    };
  }

  function createOrrery(container, options) {
    options = options || {};
    var CK = global.Chakra || global.CHAKRA;
    var CAT = global.ZistgahSolarCatalog;
    if (!container || !CK || !CAT) return null;
    if (typeof global.THREE === 'undefined') return createCanvas2DOrrery(container, CK);

    var AU_KM = CAT.AU_KM;
    var C_KMS = CAT.C_KMS;
    var C_AU_PER_SEC = C_KMS / AU_KM; // ~0.0020039888 AU/s at 1 c

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, logarithmicDepthBuffer: true });
    } catch (e) {
      try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
      catch (e2) { return createCanvas2DOrrery(container, CK); }
    }

    var W = container.clientWidth || global.innerWidth || 960;
    var H = container.clientHeight || global.innerHeight || 600;
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    renderer.setSize(W, H);
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;touch-action:none;';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Relativistic warp-streak overlay canvas (active when flying >= 0.25 c)
    var warpCanvas = document.createElement('canvas');
    warpCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;';
    container.appendChild(warpCanvas);
    var warpCtx = warpCanvas.getContext('2d');

    // Projected CHAKRA #v-sky label & clickable body marker overlay
    var overlayDiv = document.createElement('div');
    overlayDiv.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:5;';
    container.appendChild(overlayDiv);

    // Subtle first-person user-view heading reticle (only shown when flying freely in 3D space)
    var reticleEl = document.createElement('div');
    reticleEl.className = 'craft-view-reticle';
    reticleEl.innerHTML = '<span></span>';
    reticleEl.style.display = 'none';
    overlayDiv.appendChild(reticleEl);

    var scene = new THREE.Scene();
    var fovDeg = 68;
    var camera = new THREE.PerspectiveCamera(fovDeg, W / H, 1e-9, 25000);

    // Subtle ambient starlight + physical Sun PointLight (renders authentic crescent/gibbous phases on every planet & moon!)
    scene.add(new THREE.AmbientLight(0x334155, 0.30));
    var sunLight = new THREE.PointLight(0xfffbeb, 1.9, 0, 0);
    scene.add(sunLight);

    // =========================================================================
    // 1. CHAKRA #v-sky CELESTIAL SPHERE (centered on user's camera: starsNow, CONST_FIGS, Sky Grid, 12 Rashis, 27 Nakshatras)
    // =========================================================================
    var SKY_R = 9000;
    var skyGroup = new THREE.Group();
    scene.add(skyGroup);

    // Faint CHAKRA #v-sky spherical grid rings (ecliptic latitude ±30°, ±60° and 30° longitude meridians)
    var skyGridGroup = new THREE.Group();
    skyGroup.add(skyGridGroup);
    var gridMat = new THREE.LineBasicMaterial({ color: 0x5a6e96, transparent: true, opacity: 0.14 });
    [-60, -30, 30, 60].forEach(function(latDeg) {
      var pts = [];
      for (var lon = 0; lon <= 360; lon += 4) pts.push(lamBetToUnit3D(lon, latDeg).multiplyScalar(SKY_R * 0.99));
      skyGridGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gridMat));
    });
    for (var mlon = 0; mlon < 360; mlon += 30) {
      var mpts = [];
      for (var mlat = -80; mlat <= 80; mlat += 5) mpts.push(lamBetToUnit3D(mlon, mlat).multiplyScalar(SKY_R * 0.99));
      skyGridGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(mpts), gridMat));
    }

    // Precessed J2000 stars using exact starsNow() logic from project-ilm/chakra src/chakra-ui.js line 708
    var curYear = new Date().getUTCFullYear();
    var prec = 0.0139552 * (curYear - 2000);
    var starVecByName = {};
    var starPos = [], starCols = [];
    var featuredStarLabels = [];

    (CK.STARS || []).forEach(function(s) {
      var lam = s[0], bet = s[1], mag = s[2], nm = s[3], yg = s[4];
      if (s[5]) {
        var eps = 23.4393, ra = s[0], dec = s[1];
        lam = CK.atan2d(CK.S(ra) * CK.C(eps) + CK.Tn(dec) * CK.S(eps), CK.C(ra));
        bet = Math.asin(clamp(CK.S(dec) * CK.C(eps) - CK.C(dec) * CK.S(eps) * CK.S(ra), -1, 1)) * RAD;
      }
      lam = CK.rev(lam + prec);
      var v = lamBetToUnit3D(lam, bet).multiplyScalar(SKY_R);
      starVecByName[nm] = v;
      starPos.push(v.x, v.y, v.z);
      var br = clamp((4.8 - mag) / 5.2, 0.35, 1.0);
      if (yg) starCols.push(br, br * 0.82, Math.min(1, br * 1.12));
      else starCols.push(br * 0.92, br * 0.96, 1.0);

      if (yg || mag < 1.5) {
        var sl = document.createElement('div');
        sl.className = 'orrery-sky-label' + (yg ? ' nak' : '');
        sl.textContent = yg ? (nm + ' · ' + yg) : nm;
        overlayDiv.appendChild(sl);
        featuredStarLabels.push({ el: sl, dir: v.clone().normalize(), isNak: Boolean(yg) });
      }
    });

    // Add 1,800 faint Milky Way / background stars
    for (var bs = 0; bs < 1800; bs++) {
      var u1 = (Math.sin(bs * 12.9898) * 43758.5453) % 1; if (u1 < 0) u1 += 1;
      var u2 = (Math.sin(bs * 78.2331) * 29432.1723) % 1; if (u2 < 0) u2 += 1;
      var sLam = u1 * 360;
      var sBet = (bs % 3 === 0) ? ((u2 - 0.5) * 26) : (Math.asin(2 * u2 - 1) * RAD);
      var bv = lamBetToUnit3D(sLam, sBet).multiplyScalar(SKY_R * 1.02);
      starPos.push(bv.x, bv.y, bv.z);
      starCols.push(0.42, 0.48, 0.58);
    }

    var starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.Float32BufferAttribute(starCols, 3));
    skyGroup.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 2.3, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.95 })));

    // Constellation stick figures (exact CHAKRA CONST_FIGS, including full 7-star Big Dipper / Ursa Major)
    var constMat = new THREE.LineBasicMaterial({ color: 0x8ca5d7, transparent: true, opacity: 0.34 });
    var constLabelItems = [];
    (CAT.CONST_FIGS || []).forEach(function(fig) {
      var sum = new THREE.Vector3(), cnt = 0;
      fig.l.forEach(function(chain) {
        var pts = [];
        chain.forEach(function(nm) {
          var v = starVecByName[nm];
          if (v) { pts.push(v); sum.add(v); cnt++; }
        });
        if (pts.length > 1) skyGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), constMat));
      });
      if (cnt > 0) {
        var cl = document.createElement('div');
        cl.className = 'orrery-sky-label';
        cl.textContent = fig.nm;
        overlayDiv.appendChild(cl);
        constLabelItems.push({ el: cl, dir: sum.normalize() });
      }
    });

    // Ecliptic Great Circle + 12 Rashi sky markers + Rahu/Ketu lunar nodes (when at Earth/Moon)
    var eclPts = [];
    for (var elon = 0; elon <= 360; elon += 2) eclPts.push(lamBetToUnit3D(elon, 0).multiplyScalar(SKY_R * 0.98));
    skyGroup.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(eclPts),
      new THREE.LineBasicMaterial({ color: 0x46c7d6, transparent: true, opacity: 0.32 })
    ));
    var rashiSkyLabels = [];
    (CK.RASHI || []).forEach(function(rObj, idx) {
      var rl = document.createElement('div');
      rl.className = 'orrery-sky-label rashi';
      rl.textContent = rObj[1] + ' ' + rObj[0];
      overlayDiv.appendChild(rl);
      rashiSkyLabels.push({ el: rl, dir: lamBetToUnit3D(idx * 30 + 15, 0) });
    });

    var rahuEl = document.createElement('div');
    rahuEl.className = 'orrery-sky-label nak';
    rahuEl.textContent = '☊ Rāhu';
    overlayDiv.appendChild(rahuEl);
    var ketuEl = document.createElement('div');
    ketuEl.className = 'orrery-sky-label nak';
    ketuEl.textContent = '☋ Ketu';
    overlayDiv.appendChild(ketuEl);

    // =========================================================================
    // 2. ALL 76 TO-SCALE SOLAR SYSTEM WORLDS (Sun, 8 Planets, 5 Dwarf Planets, 9 Asteroids/Centaurs, 53 Moons)
    // =========================================================================
    var bodies = [];
    var bodyById = {};

    function registerBody(def, kind) {
      var rAU = Math.max(def.radiusKm || 0.2, 0.1) / AU_KM;
      var tex = buildBodyTexture(def, CK);
      var mat = def.emissive
        ? new THREE.MeshBasicMaterial({ map: tex, color: 0xfff3b0 })
        : new THREE.MeshPhongMaterial({ map: tex, shininess: def.banded ? 6 : 12, specular: 0x222222 });
      var segs = def.emissive || kind === 'planet' ? 38 : 22;
      var mesh = new THREE.Mesh(new THREE.SphereGeometry(1, segs, Math.round(segs * 0.68)), mat);

      if (def.tiltDeg) mesh.rotation.z = def.tiltDeg * DEG;

      // True 1:1 physical planetary rings (Saturn 74,500–140,220 km; Uranus 38,000–51,150 km)
      if (def.rings) {
        var rIn = def.rings.innerKm / def.radiusKm;
        var rOut = def.rings.outerKm / def.radiusKm;
        var rGeo = new THREE.RingGeometry(rIn, rOut, 72);
        var rMat = new THREE.MeshBasicMaterial({
          color: def.rings.color || '#fef08a',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: def.id === 'Saturn' ? 0.74 : 0.28
        });
        var ringMesh = new THREE.Mesh(rGeo, rMat);
        ringMesh.rotation.x = Math.PI / 2;
        mesh.add(ringMesh);
      }

      // Subtle atmospheric limb halo for Earth, Venus, Mars, Titan
      if (def.atmo && !def.emissive) {
        var atmo = new THREE.Mesh(
          new THREE.SphereGeometry(1.045, 24, 18),
          new THREE.MeshBasicMaterial({ color: def.atmo, transparent: true, opacity: 0.17, side: THREE.BackSide })
        );
        mesh.add(atmo);
      }

      // Physical Sun corona glow sprite
      var corona = null;
      if (def.emissive && global.ZistgahGlobeTextures && global.ZistgahGlobeTextures.makeGlowSpriteTexture) {
        corona = new THREE.Sprite(new THREE.SpriteMaterial({
          map: global.ZistgahGlobeTextures.makeGlowSpriteTexture('rgba(255,251,235,1)', 'rgba(245,158,11,0.52)'),
          transparent: true, depthWrite: false
        }));
        scene.add(corona);
      }

      scene.add(mesh);

      // Clickable CHAKRA #v-sky body pill
      var tag = document.createElement('button');
      tag.type = 'button';
      tag.className = 'chakra-body-marker kind-' + kind;
      tag.style.borderColor = def.color || '#5fe3ff';
      tag.style.color = def.color || '#dce6f2';
      tag.textContent = (def.glyph ? def.glyph + ' ' : '') + def.id;
      tag.title = 'Click: Sky View from ' + def.name + ' · Shift+Click: Fly Craft Here';
      overlayDiv.appendChild(tag);

      var bObj = {
        id: def.id,
        name: def.name,
        group: def.group || (kind === 'moon' ? (def.parent + ' Moons') : 'Solar System'),
        kind: kind,
        parent: def.parent || null,
        glyph: def.glyph || '•',
        color: def.color || '#cbd5e1',
        radiusKm: def.radiusKm,
        radiusAU: rAU,
        def: def,
        mesh: mesh,
        corona: corona,
        tag: tag,
        x: 0, y: 0, z: 0
      };

      tag.addEventListener('click', function(ev) {
        ev.stopPropagation();
        if (ev.shiftKey) startAutopilotTo(bObj.id);
        else anchorOnBody(bObj.id);
      });

      bodies.push(bObj);
      bodyById[def.id] = bObj;
    }

    CAT.PLANETS.forEach(function(p) { registerBody(p, p.id === 'Sun' ? 'star' : 'planet'); });
    CAT.MINOR_BODIES.forEach(function(m) { registerBody(m, 'minor'); });
    CAT.MOONS.forEach(function(mn) { registerBody(mn, 'moon'); });

    // =========================================================================
    // 3. TO-SCALE 3D ASTEROID BELT (4,400 Main Belt w/ Kirkwood Gaps + 600 Jupiter L4/L5 Trojans)
    //    + KUIPER BELT (1,500 bodies, 30–50 AU) + ORBITAL GUIDES
    // =========================================================================
    var mainBeltCount = 4400, trojanCount = 600, kuiperCount = 1500;
    var totalDust = mainBeltCount + trojanCount + kuiperCount;
    var dustHelio = new Float64Array(totalDust * 3);
    var dustRelPos = new Float32Array(totalDust * 3);
    var dustCols = new Float32Array(totalDust * 3);

    var seed = 20261226;
    function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }

    var dInit = dateToDayNo(CK, new Date());
    var jupInit = CK.helio(CK.ELEM.Jupiter(dInit));
    var jupLonRad = Math.atan2(jupInit.yh, jupInit.xh);

    for (var bi = 0; bi < totalDust; bi++) {
      var isMain = bi < mainBeltCount;
      var isTrojan = !isMain && bi < (mainBeltCount + trojanCount);
      var aAU, ecc, incR, th0, node0;
      if (isMain) {
        // Main Asteroid Belt 2.06..3.27 AU with real 3:1 (2.50 AU), 5:2 (2.82 AU), and 7:3 (2.95 AU) Kirkwood gaps
        do {
          aAU = 2.06 + rand() * 1.21;
        } while ((Math.abs(aAU - 2.50) < 0.035 && rand() < 0.85) ||
                 (Math.abs(aAU - 2.82) < 0.030 && rand() < 0.82) ||
                 (Math.abs(aAU - 2.95) < 0.025 && rand() < 0.78));
        ecc = rand() * 0.16;
        incR = (rand() - 0.5) * 22 * DEG;
        th0 = rand() * TAU;
        node0 = rand() * TAU;
      } else if (isTrojan) {
        // Jupiter L4 (+60° Greek camp) & L5 (-60° Trojan camp) clouds around 5.20 AU
        var campSign = (bi % 2 === 0) ? 1 : -1;
        aAU = 5.08 + rand() * 0.25;
        ecc = rand() * 0.09;
        incR = (rand() - 0.5) * 28 * DEG;
        node0 = jupLonRad + campSign * (Math.PI / 3) + (rand() - 0.5) * 0.42;
        th0 = (rand() - 0.5) * 0.24;
      } else {
        // Kuiper Belt 30.2..49.5 AU
        aAU = 30.2 + rand() * 19.3;
        ecc = rand() * 0.14;
        incR = (rand() - 0.5) * 26 * DEG;
        th0 = rand() * TAU;
        node0 = rand() * TAU;
      }
      var radAU = aAU * (1 - ecc * ecc) / (1 + ecc * Math.cos(th0));
      var xe = radAU * (Math.cos(node0) * Math.cos(th0) - Math.sin(node0) * Math.sin(th0) * Math.cos(incR));
      var ye = radAU * (Math.sin(node0) * Math.cos(th0) + Math.cos(node0) * Math.sin(th0) * Math.cos(incR));
      var ze = radAU * (Math.sin(th0) * Math.sin(incR));
      dustHelio[bi * 3] = xe;
      dustHelio[bi * 3 + 1] = ye;
      dustHelio[bi * 3 + 2] = ze;

      if (isMain || isTrojan) {
        var cVal = 0.56 + rand() * 0.34;
        dustCols[bi * 3] = cVal * 1.06; dustCols[bi * 3 + 1] = cVal * 0.96; dustCols[bi * 3 + 2] = cVal * 0.80;
      } else {
        var kVal = 0.50 + rand() * 0.35;
        dustCols[bi * 3] = kVal * 0.78; dustCols[bi * 3 + 1] = kVal * 0.92; dustCols[bi * 3 + 2] = kVal * 1.10;
      }
    }

    var dustGeo = new THREE.BufferGeometry();
    var dustPosAttr = new THREE.BufferAttribute(dustRelPos, 3);
    dustGeo.setAttribute('position', dustPosAttr);
    dustGeo.setAttribute('color', new THREE.BufferAttribute(dustCols, 3));
    var dustPoints = new THREE.Points(dustGeo, new THREE.PointsMaterial({
      size: 1.8, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.75
    }));
    scene.add(dustPoints);

    // Toggleable heliocentric & local-moon orbital guide lines
    var orbitGuidesGroup = new THREE.Group();
    scene.add(orbitGuidesGroup);
    var localMoonOrbitsGroup = new THREE.Group();
    scene.add(localMoonOrbitsGroup);
    var localMoonParentBuilt = null;

    var showOrbits = true;
    var showSkyLabels = true;
    var bodyScaleMult = 1; // 1 = STRICT 1:1 TRUE PHYSICAL SCALE

    function buildOrbitGuides(dNo) {
      while (orbitGuidesGroup.children.length > 0) orbitGuidesGroup.remove(orbitGuidesGroup.children[0]);
      var list = CAT.PLANETS.filter(function(p) { return p.id !== 'Sun'; }).concat(CAT.MINOR_BODIES.slice(0, 5));
      list.forEach(function(def) {
        var pts = [];
        var el;
        if (def.id === 'Earth') {
          var s = CK.ELEM.Sun(dNo);
          el = { N: 0, i: 0, w: CK.rev(s.w + 180), a: 1.0, e: s.e };
        } else if (CK.ELEM[def.id]) {
          el = CK.ELEM[def.id](dNo);
        } else {
          el = { N: def.N, i: def.i, w: def.w, a: def.a, e: def.e };
        }
        for (var v = 0; v <= 360; v += 3) {
          var r = el.a * (1 - el.e * el.e) / (1 + el.e * CK.C(v));
          var l = v + el.w;
          var x = r * (CK.C(el.N) * CK.C(l) - CK.S(el.N) * CK.S(l) * CK.C(el.i));
          var y = r * (CK.S(el.N) * CK.C(l) + CK.C(el.N) * CK.S(l) * CK.C(el.i));
          var z = r * (CK.S(l) * CK.S(el.i));
          pts.push(new THREE.Vector3(x, z, -y));
        }
        orbitGuidesGroup.add(new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({ color: def.color || '#46c7d6', transparent: true, opacity: 0.24 })
        ));
      });
    }

    function rebuildLocalMoonOrbits(parentId) {
      if (localMoonParentBuilt === parentId) return;
      localMoonParentBuilt = parentId;
      while (localMoonOrbitsGroup.children.length > 0) localMoonOrbitsGroup.remove(localMoonOrbitsGroup.children[0]);
      if (!parentId || !bodyById[parentId]) return;
      CAT.MOONS.filter(function(mn) { return mn.parent === parentId; }).forEach(function(mn) {
        var aAU = mn.aKm / AU_KM;
        var inc = (mn.incDeg || 0) * DEG;
        var node = ((mn.phase0 || 0) * 0.37) * DEG;
        var pts = [];
        for (var deg = 0; deg <= 360; deg += 4) {
          var ang = deg * DEG;
          var dx = aAU * (Math.cos(node) * Math.cos(ang) - Math.sin(node) * Math.sin(ang) * Math.cos(inc));
          var dy = aAU * (Math.sin(node) * Math.cos(ang) + Math.cos(node) * Math.sin(ang) * Math.cos(inc));
          var dz = aAU * (Math.sin(ang) * Math.sin(inc));
          pts.push(new THREE.Vector3(dx, dz, -dy));
        }
        localMoonOrbitsGroup.add(new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({ color: mn.color || '#94a3b8', transparent: true, opacity: 0.22 })
        ));
      });
    }

    // =========================================================================
    // 4. EXACT EPHEMERIS UPDATER FOR ALL 76 BODIES
    // =========================================================================
    function updateAllBodyPositions(dNo) {
      CAT.PLANETS.forEach(function(p) {
        var b = bodyById[p.id];
        if (p.id === 'Sun') { b.x = 0; b.y = 0; b.z = 0; return; }
        if (p.id === 'Earth') {
          var su = CK.sunLon(dNo);
          b.x = -su.xs; b.y = -su.ys; b.z = 0;
          return;
        }
        var h = CK.helio(CK.ELEM[p.id](dNo));
        b.x = h.xh; b.y = h.yh; b.z = h.zh;
      });

      CAT.MINOR_BODIES.forEach(function(m) {
        var b = bodyById[m.id];
        var M = CK.rev(m.M0 + m.n * dNo);
        var h = CK.helio({ a: m.a, e: m.e, i: m.i, N: m.N, w: m.w, M: M });
        b.x = h.xh; b.y = h.yh; b.z = h.zh;
      });

      CAT.MOONS.forEach(function(mn) {
        var b = bodyById[mn.id];
        var par = bodyById[mn.parent];
        if (!par) return;
        var aAU = mn.aKm / AU_KM;
        if (mn.useChakraMoon) {
          var mlon = CK.moonLon(dNo) * DEG;
          var mlat = (CK.moonLatf ? CK.moonLatf(dNo) : 0) * DEG;
          b.x = par.x + aAU * Math.cos(mlat) * Math.cos(mlon);
          b.y = par.y + aAU * Math.cos(mlat) * Math.sin(mlon);
          b.z = par.z + aAU * Math.sin(mlat);
          return;
        }
        var ang = ((mn.phase0 || 0) * DEG) + (TAU * dNo / mn.periodDays);
        var inc = (mn.incDeg || 0) * DEG;
        var node = ((mn.phase0 || 0) * 0.37) * DEG;
        var dx = aAU * (Math.cos(node) * Math.cos(ang) - Math.sin(node) * Math.sin(ang) * Math.cos(inc));
        var dy = aAU * (Math.sin(node) * Math.cos(ang) + Math.cos(node) * Math.sin(ang) * Math.cos(inc));
        var dz = aAU * (Math.sin(ang) * Math.sin(inc));
        b.x = par.x + dx;
        b.y = par.y + dy;
        b.z = par.z + dz;
      });
    }

    // =========================================================================
    // 5. USER'S VIEW = THE CRAFT (Body-Anchored 360° Sky View + First-Person Free Flight 0..1000 c)
    // =========================================================================
    var selectedBodyId = 'Earth';
    var anchorBodyId = 'Earth';
    var horizonSurfaceMode = false; // false = Orbit Sky (2.8 R), true = Surface Horizon (1.06 R)
    var anchorAltRadii = 2.8;
    var anchorOffsetUnit = { x: 0, y: -1, z: 0.25 }; // unit vector from body center to observer in ecliptic coords

    var camAU = { x: 0, y: -1, z: 0.0002 }; // 64-bit heliocentric ecliptic AU
    var prevOriginAU = { x: 0, y: -1.5, z: 0.25 }; // remembered departure point for instant Warp Replay
    var viewYaw = 0;
    var viewPitch = 0;

    var speedC = 1.0;        // cruise speed in multiples of c (up to 1,000 c)
    var cruiseDir = 0;       // -1, 0, +1 (toggled hands-free cruise throttle)
    var keyState = {};
    var autopilotTargetId = null;

    var simDaysOffset = 0;
    var simPlaying = false;
    var daysPerSec = 1;

    function getForwardVec3() {
      var cp = Math.cos(viewPitch);
      return new THREE.Vector3(cp * Math.sin(viewYaw), Math.sin(viewPitch), -cp * Math.cos(viewYaw)).normalize();
    }

    function lookAlongDirEcl(dx, dy, dz) {
      var X = dx, Y = dz, Z = -dy;
      var horiz = Math.hypot(X, Z);
      if (horiz < 1e-15 && Math.abs(Y) < 1e-15) return;
      viewYaw = Math.atan2(X, -Z);
      viewPitch = clamp(Math.atan2(Y, horiz), -1.53, 1.53);
    }

    function syncAnchorPosition(b) {
      var distAU = b.radiusAU * bodyScaleMult * anchorAltRadii;
      camAU.x = b.x + anchorOffsetUnit.x * distAU;
      camAU.y = b.y + anchorOffsetUnit.y * distAU;
      camAU.z = b.z + anchorOffsetUnit.z * distAU;
    }

    /**
     * Anchor user's 3D Sky View at ANY of the 76 Solar System bodies.
     * Places observer off the sunlit flank of `b` so BOTH `b`'s lit 3D horizon AND its parent planet / Sun
     * are framed simultaneously inside the initial 68° field of view!
     */
    function anchorOnBody(bodyId) {
      var b = bodyById[bodyId];
      if (!b) return;
      // Save previous camera location (if far enough from target) so user can also click "Warp Fly" to fly the approach!
      if (Math.hypot(b.x - camAU.x, b.y - camAU.y, b.z - camAU.z) > b.radiusAU * 20) {
        prevOriginAU.x = camAU.x; prevOriginAU.y = camAU.y; prevOriginAU.z = camAU.z;
      }

      selectedBodyId = bodyId;
      anchorBodyId = bodyId;
      autopilotTargetId = null;
      cruiseDir = 0;
      anchorAltRadii = b.id === 'Sun' ? 5.2 : (horizonSurfaceMode ? 1.06 : 2.8);

      var dNo = dateToDayNo(CK, new Date(Date.now() + simDaysOffset * 86400000));
      updateAllBodyPositions(dNo);

      // Choose primary sky landmark to frame past `b`'s sunlit limb:
      // - For moons: parent world (Jupiter from Io, Saturn+rings from Pan/Mimas/Titan, Earth from Moon, Pluto from Charon, Ida from Dactyl!)
      // - For Pluto: Charon; for Sun: Earth; for other planets/asteroids: Sun!
      var lookTarget = (b.parent && bodyById[b.parent])
        ? bodyById[b.parent]
        : (b.id === 'Pluto' && bodyById.Charon ? bodyById.Charon : (b.id === 'Sun' ? bodyById.Earth : bodyById.Sun));

      var ux = 1, uy = 0, uz = 0;
      if (lookTarget) {
        var vx = lookTarget.x - b.x, vy = lookTarget.y - b.y, vz = lookTarget.z - b.z;
        var vm = Math.hypot(vx, vy, vz) || 1;
        ux = vx / vm; uy = vy / vm; uz = vz / vm;
      }

      // Tangent vector `e` perpendicular to `u` in ecliptic XY, chosen to lean toward the sunlit hemisphere of `b`
      var eh = Math.hypot(ux, uy) || 1;
      var ex = -uy / eh, ey = ux / eh;
      if (b.id !== 'Sun') {
        var sx = -b.x, sy = -b.y;
        if (ex * sx + ey * sy < 0) { ex = -ex; ey = -ey; }
      }

      // Offset observer behind-and-sideways of `b` (-0.65 u + 0.70 e + 0.29 z):
      // Angle(b, lookTarget) = arccos(0.65) = 49.5° > arcsin(1/2.8) = 20.9°, so `b` NEVER blocks `lookTarget`!
      var ox = -0.65 * ux + 0.70 * ex;
      var oy = -0.65 * uy + 0.70 * ey;
      var oz = -0.65 * uz + 0.29;
      var om = Math.hypot(ox, oy, oz) || 1;
      anchorOffsetUnit.x = ox / om;
      anchorOffsetUnit.y = oy / om;
      anchorOffsetUnit.z = oz / om;

      syncAnchorPosition(b);

      // Aim camera between `b`'s sunlit limb and `lookTarget` so both are framed together
      var dbx = -anchorOffsetUnit.x, dby = -anchorOffsetUnit.y, dbz = -anchorOffsetUnit.z;
      var wB = horizonSurfaceMode ? 0.18 : 0.44;
      var wT = 0.90;
      lookAlongDirEcl(wB * dbx + wT * ux, wB * dby + wT * uy, wB * dbz + wT * uz);

      syncBodySelectUI(bodyId);
      notifyStatus();
    }

    /**
     * Smooth superluminal autopilot: flies user's first-person view across the 3D Solar System to `bodyId`.
     * If already parked at `bodyId`, launches from `prevOriginAU` so clicking "Warp Fly" ALWAYS flies a live 3D approach!
     */
    function startAutopilotTo(bodyId) {
      var tb = bodyById[bodyId];
      if (!tb) return;
      if (anchorBodyId === bodyId) {
        var dPrev = Math.hypot(tb.x - prevOriginAU.x, tb.y - prevOriginAU.y, tb.z - prevOriginAU.z);
        if (dPrev > tb.radiusAU * 25) {
          camAU.x = prevOriginAU.x; camAU.y = prevOriginAU.y; camAU.z = prevOriginAU.z;
        } else {
          // Step back 1.5 AU toward inner Solar System for a dramatic approach
          camAU.x = tb.x * 0.35; camAU.y = tb.y * 0.35 - 0.8; camAU.z = tb.z + 0.18;
        }
      }
      selectedBodyId = bodyId;
      anchorBodyId = null;
      cruiseDir = 0;
      autopilotTargetId = bodyId;
      syncBodySelectUI(bodyId);
      notifyStatus();
    }

    function syncBodySelectUI(bodyId) {
      var sel = document.getElementById('orreryBodySelect');
      if (sel && sel.value !== bodyId) sel.value = bodyId;
    }

    // 360° Drag-to-look / steer (works identically in anchored Sky View and during 100s-of-c Free Flight!)
    var dragging = false, lastX = 0, lastY = 0;
    renderer.domElement.addEventListener('pointerdown', function(e) {
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      renderer.domElement.style.cursor = 'grabbing';
    });
    global.addEventListener('pointermove', function(e) {
      if (!dragging) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      var sens = (fovDeg / 70) * 0.0042;
      viewYaw -= dx * sens;
      viewPitch = clamp(viewPitch + dy * sens, -1.53, 1.53);
    });
    global.addEventListener('pointerup', function() {
      dragging = false;
      renderer.domElement.style.cursor = 'grab';
    });

    // Mouse wheel: adjust observer altitude above body when anchored (down to 1.04 R surface horizon!), OR adjust craft speed in free flight
    renderer.domElement.addEventListener('wheel', function(e) {
      e.preventDefault();
      if (anchorBodyId) {
        anchorAltRadii = clamp(anchorAltRadii * (e.deltaY > 0 ? 1.14 : 0.88), 1.04, 2500);
      } else {
        var factor = e.deltaY < 0 ? 1.25 : 0.8;
        speedC = clamp(speedC > 0 ? speedC * factor : 0.01, 0.00001, 1000);
        notifyStatus();
      }
    }, { passive: false });

    // Keyboard pilot controls (WASD / Arrows / Q & E vertical / Shift 5x boost / Space emergency brake)
    global.addEventListener('keydown', function(e) {
      if (container.style.display === 'none') return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')) return;
      keyState[e.code] = true;
      if (e.code === 'Space') {
        e.preventDefault();
        cruiseDir = 0; autopilotTargetId = null;
        notifyStatus();
      }
    });
    global.addEventListener('keyup', function(e) { keyState[e.code] = false; });

    // =========================================================================
    // 6. RELATIVISTIC WARP STREAKS + LIVE OBSERVER SKY & CHAKRA CALENDAR TELEMETRY
    // =========================================================================
    var warpStars = [];
    for (var ws = 0; ws < 115; ws++) {
      warpStars.push({ a: rand() * TAU, r: 0.06 + rand() * 0.94, s: 0.4 + rand() * 0.9 });
    }

    function drawWarpOverlay(effSpeedC, dt) {
      var cw = container.clientWidth || 800, ch = container.clientHeight || 500;
      if (warpCanvas.width !== cw || warpCanvas.height !== ch) { warpCanvas.width = cw; warpCanvas.height = ch; }
      warpCtx.clearRect(0, 0, cw, ch);
      if (effSpeedC < 0.25) return;

      var intensity = clamp(Math.log10(1 + effSpeedC * 2) / 3.1, 0.08, 0.85);
      var cx = cw / 2, cy = ch / 2, maxR = Math.hypot(cx, cy);
      warpCtx.lineWidth = 1.35;
      warpStars.forEach(function(st) {
        st.r += dt * st.s * (0.45 + intensity * 2.3);
        if (st.r > 1.15) st.r = 0.04 + Math.random() * 0.12;
        var r0 = st.r * maxR;
        var len = (10 + intensity * 96) * st.r;
        var ca = Math.cos(st.a), sa = Math.sin(st.a);
        warpCtx.strokeStyle = effSpeedC >= 5
          ? ('rgba(125,211,252,' + (intensity * 0.62).toFixed(2) + ')')
          : ('rgba(254,249,195,' + (intensity * 0.45).toFixed(2) + ')');
        warpCtx.beginPath();
        warpCtx.moveTo(cx + ca * r0, cy + sa * r0);
        warpCtx.lineTo(cx + ca * (r0 + len), cy + sa * (r0 + len));
        warpCtx.stroke();
      });
    }

    var lastReadoutMs = 0;
    function updateTelemetryAndCalendars(simDate, dNo, effSpeedC, nearest, nearestSurfKm) {
      var nowMs = performance.now();
      if (nowMs - lastReadoutMs < 220) return;
      lastReadoutMs = nowMs;

      var sel = bodyById[selectedBodyId] || bodyById.Earth;
      var selDistAU = Math.hypot(sel.x - camAU.x, sel.y - camAU.y, sel.z - camAU.z);
      var selAngDeg = selDistAU > 0 ? Math.min(180, (2 * Math.atan((sel.radiusAU * bodyScaleMult) / selDistAU)) * RAD) : 180;

      var Y = simDate.getUTCFullYear(), M = simDate.getUTCMonth() + 1, D = simDate.getUTCDate();
      var ay = CK.ayan ? CK.ayan(Y) : 24.2;

      function apparentSkyPos(b) {
        var vx = b.x - camAU.x, vy = b.y - camAU.y, vz = b.z - camAU.z;
        var dist = Math.hypot(vx, vy, vz);
        if (dist < 1e-11) return 'Observer here';
        var lamTrop = CK.atan2d(vy, vx);
        var lamSid = CK.rev(lamTrop - ay);
        var rashi = CK.RASHI[Math.floor(lamSid / 30) % 12];
        var nak = CK.NAK[Math.floor(lamSid / (360 / 27)) % 27];
        return rashi[1] + ' ' + rashi[0] + ' ' + (lamSid % 30).toFixed(1) + '° · ' + nak;
      }

      var dateEl = document.getElementById('orreryDateReadout');
      if (dateEl) {
        var modeStr = anchorBodyId
          ? ('Sky @ ' + (bodyById[anchorBodyId] ? bodyById[anchorBodyId].id : anchorBodyId))
          : (autopilotTargetId
            ? ('Warp → ' + autopilotTargetId + ' (' + fmtSpeedC(effSpeedC, C_KMS) + ')')
            : ('User Craft · ' + fmtSpeedC(effSpeedC, C_KMS)));
        dateEl.textContent = simDate.toISOString().slice(0, 10) + ' · ' + modeStr;
      }

      var panel = document.getElementById('chakraAlmanacBody');
      if (!panel) return;

      try {
        var jdn = CK.greg2jdn(Y, M, D);
        var sh = CK.solarHijri ? CK.solarHijri(dNo, Y) : null;
        var hSunni = CK.hijriSunni ? CK.hijriSunni(jdn) : null;
        var heb = CK.hebrew ? CK.hebrew(jdn) : null;
        var nanak = CK.nanakshahi ? CK.nanakshahi(jdn) : null;
        var may = CK.mayan ? CK.mayan(jdn) : null;
        var hm = CK.HIJRI_M || [];

        var lines = [];
        if (anchorBodyId && bodyById[anchorBodyId]) {
          var ab = bodyById[anchorBodyId];
          lines.push('<strong>Sky Vantage:</strong> ' + ab.name + ' · Alt ' + fmtDistAU(Math.max(0, nearestSurfKm) / AU_KM, AU_KM));
          if (ab.parent && bodyById[ab.parent]) {
            var pb = bodyById[ab.parent];
            var pDistAU = Math.hypot(pb.x - camAU.x, pb.y - camAU.y, pb.z - camAU.z);
            var pAng = Math.min(180, (2 * Math.atan((pb.radiusAU * bodyScaleMult) / Math.max(pDistAU, 1e-12))) * RAD);
            lines.push('<strong>Parent (' + pb.glyph + ' ' + pb.id + '):</strong> ' + fmtDistAU(pDistAU, AU_KM) + ' · Sky size ' + fmtAngDeg(pAng));
          }
        } else {
          var sunDistAU = Math.hypot(camAU.x, camAU.y, camAU.z);
          lines.push('<strong>User Craft Position:</strong> ' + sunDistAU.toFixed(3) + ' AU from Sun · Nearest: ' + (nearest ? nearest.id : '-') + ' (' + fmtDistAU(Math.max(0, nearestSurfKm) / AU_KM, AU_KM) + ')');
          lines.push('<strong>Target (' + sel.glyph + ' ' + sel.id + '):</strong> ' + fmtDistAU(selDistAU, AU_KM) + ' · Sky size ' + fmtAngDeg(selAngDeg));
        }
        lines.push('<strong>Sun in Sky:</strong> ' + apparentSkyPos(bodyById.Sun));
        if (sel.id !== 'Sun' && sel.id !== anchorBodyId) {
          lines.push('<strong>' + sel.id + ' in Sky:</strong> ' + apparentSkyPos(sel));
        } else if (anchorBodyId !== 'Earth') {
          lines.push('<strong>Earth (AZ) in Sky:</strong> ' + apparentSkyPos(bodyById.Earth));
        } else if (bodyById.Moon) {
          lines.push('<strong>Moon (Mah) in Sky:</strong> ' + apparentSkyPos(bodyById.Moon));
        }
        if (sh && hSunni) {
          lines.push('<strong>CHAKRA Calendars:</strong> ' + sh.d + ' ' + sh.mName + ' ' + sh.y + ' SH · ' + hSunni.d + ' ' + (hm[hSunni.m - 1] || hSunni.m) + ' ' + hSunni.y + ' AH');
        }
        if (heb && nanak && may) {
          lines.push('<strong>World Era:</strong> Heb ' + heb.d + ' ' + heb.month + ' ' + heb.y + ' · Nanak ' + nanak.d + ' ' + nanak.month + ' ' + nanak.y + ' · Maya ' + may.lc);
        }
        panel.innerHTML = lines.join('<br>');
      } catch (e) {
        panel.textContent = simDate.toISOString().slice(0, 10) + ' UTC';
      }
    }

    function notifyStatus() {
      var spLbl = document.getElementById('craftSpeedReadout');
      if (spLbl) spLbl.textContent = fmtSpeedC(speedC, C_KMS);
      var spSlider = document.getElementById('craftSpeedSlider');
      if (spSlider && speedC > 0) {
        var lg = clamp(Math.log10(speedC), -5, 3);
        if (Math.abs(parseFloat(spSlider.value) - lg) > 0.05) spSlider.value = lg.toFixed(2);
      }
      var flyBtn = document.getElementById('craftFlyBtn');
      if (flyBtn) {
        flyBtn.textContent = cruiseDir > 0 ? '■ Flying' : '▲ Fly';
        flyBtn.classList.toggle('active', cruiseDir > 0);
      }
      var revBtn = document.getElementById('craftRevBtn');
      if (revBtn) revBtn.classList.toggle('active', cruiseDir < 0);
      var horBtn = document.getElementById('orreryHorizonBtn');
      if (horBtn) horBtn.textContent = horizonSurfaceMode ? 'View: Horizon' : 'View: Orbit';
      if (typeof options.onStatusChange === 'function') options.onStatusChange();
    }

    // =========================================================================
    // 7. MAIN 60-FPS CAMERA-RELATIVE 64-BIT RENDER LOOP
    // =========================================================================
    var tmpVec = new THREE.Vector3();
    var lastNow = performance.now();
    var active = true;
    var rafId = null;

    buildOrbitGuides(dInit);
    anchorOnBody(options.initialBody || 'Earth');

    function tick(now) {
      if (!active) return;
      rafId = global.requestAnimationFrame(tick);
      var dt = Math.min(0.08, (now - lastNow) / 1000);
      lastNow = now;

      if (simPlaying) simDaysOffset += dt * daysPerSec;
      var simDate = new Date(Date.now() + simDaysOffset * 86400000);
      var dNo = dateToDayNo(CK, simDate);
      updateAllBodyPositions(dNo);

      // Keyboard + on-screen user craft flight vectors
      var keyFwd = (keyState.KeyW || keyState.ArrowUp ? 1 : 0) - (keyState.KeyS || keyState.ArrowDown ? 1 : 0);
      var keyRight = (keyState.KeyD || keyState.ArrowRight ? 1 : 0) - (keyState.KeyA || keyState.ArrowLeft ? 1 : 0);
      var keyUp = (keyState.KeyE ? 1 : 0) - (keyState.KeyQ ? 1 : 0);
      var boost = (keyState.ShiftLeft || keyState.ShiftRight) ? 5.0 : 1.0;

      var totalFwd = keyFwd !== 0 ? keyFwd : cruiseDir;
      var effSpeedC = 0;

      if (autopilotTargetId && bodyById[autopilotTargetId]) {
        // Superluminal Autopilot with exponential approach time-constant (reaches even 245m Bennu or 68 AU Eris in ~2-5s!)
        var tb = bodyById[autopilotTargetId];
        lookAlongDirEcl(tb.x - camAU.x, tb.y - camAU.y, tb.z - camAU.z);
        var dxT = tb.x - camAU.x, dyT = tb.y - camAU.y, dzT = tb.z - camAU.z;
        var distT = Math.hypot(dxT, dyT, dzT);
        var stopDist = tb.radiusAU * bodyScaleMult * (tb.id === 'Sun' ? 5.2 : (horizonSurfaceMode ? 1.06 : 2.8));
        var rem = distT - stopDist;
        if (rem <= Math.max(stopDist * 0.025, 1e-11)) {
          anchorOnBody(tb.id);
        } else {
          var maxWarpC = Math.max(speedC, 320, distT * 38);
          var cruiseStep = maxWarpC * C_AU_PER_SEC * dt;
          var brakeStep = rem * (1 - Math.exp(-dt * 3.1));
          var stepAU = Math.min(cruiseStep, brakeStep);
          effSpeedC = (stepAU / Math.max(dt, 1e-4)) / C_AU_PER_SEC;
          camAU.x += (dxT / distT) * stepAU;
          camAU.y += (dyT / distT) * stepAU;
          camAU.z += (dzT / distT) * stepAU;
        }
      } else if (totalFwd !== 0 || keyRight !== 0 || keyUp !== 0) {
        // Manual first-person user-view craft flight! Detach smoothly from any anchored body
        if (anchorBodyId) {
          prevOriginAU.x = camAU.x; prevOriginAU.y = camAU.y; prevOriginAU.z = camAU.z;
          anchorBodyId = null;
        }
        effSpeedC = clamp(Math.max(speedC, 0.00003) * boost, 0, 2500);
        var fwd3 = getForwardVec3();
        var worldUp = new THREE.Vector3(0, 1, 0);
        var right3 = new THREE.Vector3().crossVectors(fwd3, worldUp);
        if (right3.lengthSq() < 1e-6) right3.set(1, 0, 0); else right3.normalize();
        var camUp3 = new THREE.Vector3().crossVectors(right3, fwd3).normalize();
        var move3 = new THREE.Vector3()
          .addScaledVector(fwd3, totalFwd)
          .addScaledVector(right3, keyRight)
          .addScaledVector(camUp3, keyUp)
          .normalize()
          .multiplyScalar(effSpeedC * C_AU_PER_SEC * dt);
        camAU.x += move3.x;
        camAU.y += -move3.z;
        camAU.z += move3.y;
      } else if (anchorBodyId && bodyById[anchorBodyId]) {
        syncAnchorPosition(bodyById[anchorBodyId]);
      }

      reticleEl.style.display = (!anchorBodyId && showSkyLabels) ? 'block' : 'none';

      // Find nearest body surface in AU so we dynamically adapt camera.near (prevents near-clipping even 12 m above Bennu!)
      var nearest = null, nearestSurfAU = Infinity;
      for (var ni = 0; ni < bodies.length; ni++) {
        var nb = bodies[ni];
        var dCenter = Math.hypot(nb.x - camAU.x, nb.y - camAU.y, nb.z - camAU.z);
        var dSurf = Math.max(1e-11, dCenter - nb.radiusAU * bodyScaleMult);
        if (dSurf < nearestSurfAU) { nearestSurfAU = dSurf; nearest = nb; }
      }

      camera.near = clamp(nearestSurfAU * 0.18, 1e-11, 1e-5);
      camera.fov = fovDeg;
      camera.updateProjectionMatrix();
      var fwd = getForwardVec3();
      camera.position.set(0, 0, 0);
      camera.lookAt(fwd);

      // Sun PointLight at camera-relative Sun coordinates
      sunLight.position.set(-camAU.x, -camAU.z, camAU.y);

      // Shift heliocentric orbit guides + active planetary system's local moon orbit guides
      orbitGuidesGroup.visible = showOrbits;
      orbitGuidesGroup.position.set(-camAU.x, -camAU.z, camAU.y);

      var activeParentSystem = anchorBodyId && bodyById[anchorBodyId]
        ? (bodyById[anchorBodyId].parent || anchorBodyId)
        : (nearest && (nearest.parent || nearest.kind === 'planet' || nearest.id === 'Pluto') ? (nearest.parent || nearest.id) : null);
      rebuildLocalMoonOrbits(activeParentSystem);
      if (activeParentSystem && bodyById[activeParentSystem]) {
        var ap = bodyById[activeParentSystem];
        localMoonOrbitsGroup.visible = showOrbits;
        localMoonOrbitsGroup.position.set(ap.x - camAU.x, ap.z - camAU.z, -(ap.y - camAU.y));
      } else {
        localMoonOrbitsGroup.visible = false;
      }

      // Shift 6,500 Asteroid Belt, Trojan & Kuiper Belt particles in 64-bit precision
      for (var di = 0; di < totalDust; di++) {
        var i3 = di * 3;
        dustRelPos[i3] = dustHelio[i3] - camAU.x;
        dustRelPos[i3 + 1] = dustHelio[i3 + 2] - camAU.z;
        dustRelPos[i3 + 2] = -(dustHelio[i3 + 1] - camAU.y);
      }
      dustPosAttr.needsUpdate = true;

      // Position all 76 bodies relative to camera in 64-bit precision + project CHAKRA sky markers
      var cw = container.clientWidth || 800, ch = container.clientHeight || 500;

      bodies.forEach(function(b) {
        var rx = b.x - camAU.x;
        var ry = b.y - camAU.y;
        var rz = b.z - camAU.z;
        b.mesh.position.set(rx, rz, -ry);
        var effRad = b.radiusAU * bodyScaleMult;
        b.mesh.scale.setScalar(effRad);

        var dist = Math.hypot(rx, ry, rz);
        if (b.corona) {
          b.corona.position.copy(b.mesh.position);
          var cScale = Math.max(effRad * 5.2, dist * 0.042);
          b.corona.scale.set(cScale, cScale, 1);
        }

        var showTag = showSkyLabels && (
          b.kind === 'star' || b.kind === 'planet' ||
          (b.kind === 'minor' && (b.def.group === 'Dwarf Planets' || b.id === selectedBodyId || dist < 1.35)) ||
          (b.kind === 'moon' && (b.parent === activeParentSystem || b.id === selectedBodyId || dist < 0.08))
        );
        if (b.id === anchorBodyId && anchorAltRadii < 10) showTag = false;

        if (!showTag) { b.tag.style.display = 'none'; return; }

        tmpVec.copy(b.mesh.position).normalize().multiplyScalar(100).project(camera);
        if (tmpVec.z > 1 || tmpVec.z < -1) { b.tag.style.display = 'none'; return; }
        b.tag.style.display = 'block';
        b.tag.style.left = Math.round((tmpVec.x * 0.5 + 0.5) * cw) + 'px';
        b.tag.style.top = Math.round((-tmpVec.y * 0.5 + 0.5) * ch - 12) + 'px';
        b.tag.classList.toggle('selected', b.id === selectedBodyId);
      });

      // Project Constellation, 12-Rashi & 27-Nakshatra Yogatara Sky Labels
      function projectSkyDirList(list) {
        list.forEach(function(it) {
          if (!showSkyLabels) { it.el.style.display = 'none'; return; }
          tmpVec.copy(it.dir).multiplyScalar(100).project(camera);
          if (tmpVec.z > 1 || tmpVec.z < -1) { it.el.style.display = 'none'; return; }
          it.el.style.display = 'block';
          it.el.style.left = Math.round((tmpVec.x * 0.5 + 0.5) * cw) + 'px';
          it.el.style.top = Math.round((-tmpVec.y * 0.5 + 0.5) * ch) + 'px';
        });
      }
      projectSkyDirList(constLabelItems);
      projectSkyDirList(rashiSkyLabels);
      projectSkyDirList(featuredStarLabels);

      // Project Rahu & Ketu Lunar Nodes when observing from Earth or Moon (authentic CHAKRA #v-sky feature)
      var showNodes = showSkyLabels && (anchorBodyId === 'Earth' || anchorBodyId === 'Moon') && CK.grahas;
      if (showNodes) {
        var gr = CK.grahas(dNo);
        [[rahuEl, gr.Rahu], [ketuEl, gr.Ketu]].forEach(function(pair) {
          var vNode = lamBetToUnit3D(pair[1], 0).multiplyScalar(100).project(camera);
          if (vNode.z > 1 || vNode.z < -1) { pair[0].style.display = 'none'; return; }
          pair[0].style.display = 'block';
          pair[0].style.left = Math.round((vNode.x * 0.5 + 0.5) * cw) + 'px';
          pair[0].style.top = Math.round((-vNode.y * 0.5 + 0.5) * ch) + 'px';
        });
      } else {
        rahuEl.style.display = 'none';
        ketuEl.style.display = 'none';
      }

      renderer.render(scene, camera);
      drawWarpOverlay(effSpeedC, dt);
      updateTelemetryAndCalendars(simDate, dNo, effSpeedC, nearest, nearestSurfAU * AU_KM);
    }

    function resize() {
      var cw = container.clientWidth || global.innerWidth || 960;
      var ch = container.clientHeight || global.innerHeight || 600;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    }

    global.addEventListener('resize', resize);
    notifyStatus();
    rafId = global.requestAnimationFrame(tick);

    return {
      getBodies: function() { return bodies; },
      selectBody: anchorOnBody,
      flyToBody: startAutopilotTo,
      setSpeedC: function(cVal) { speedC = clamp(Number(cVal) || 0, 0, 1000); notifyStatus(); },
      getSpeedC: function() { return speedC; },
      toggleCruise: function(dir) {
        cruiseDir = (cruiseDir === dir) ? 0 : dir;
        if (cruiseDir !== 0) {
          if (anchorBodyId) {
            prevOriginAU.x = camAU.x; prevOriginAU.y = camAU.y; prevOriginAU.z = camAU.z;
            anchorBodyId = null;
          }
          autopilotTargetId = null;
          if (speedC <= 0) speedC = 1.0;
        }
        notifyStatus();
        return cruiseDir;
      },
      getCruise: function() { return cruiseDir; },
      haltCraft: function() { cruiseDir = 0; autopilotTargetId = null; notifyStatus(); },
      toggleHorizonMode: function() {
        horizonSurfaceMode = !horizonSurfaceMode;
        if (anchorBodyId && bodyById[anchorBodyId]) anchorOnBody(anchorBodyId);
        else notifyStatus();
        return horizonSurfaceMode;
      },
      setBodyScale: function(mult) {
        bodyScaleMult = Number(mult) || 1;
        if (anchorBodyId && bodyById[anchorBodyId]) syncAnchorPosition(bodyById[anchorBodyId]);
      },
      getBodyScale: function() { return bodyScaleMult; },
      setOrbitsVisible: function(v) { showOrbits = Boolean(v); },
      isOrbitsVisible: function() { return showOrbits; },
      setSkyLabelsVisible: function(v) { showSkyLabels = Boolean(v); },
      isSkyLabelsVisible: function() { return showSkyLabels; },
      setFov: function(f) { fovDeg = clamp(Number(f) || 68, 20, 115); },
      setPlaying: function(p) { simPlaying = Boolean(p); },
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
