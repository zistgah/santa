/* SPDX-License-Identifier: GPL-3.0-only */
/* Story, text, poster artwork and marks: (c) 2026 Abhishek Choudhary, AyeAI. All rights reserved. */
/* Reusable 3D Tri-World Globe (AZ / Mah / ZB) with zistgah/dome geodesic habitats (DOI 10.5281/zenodo.21449034) */
(function(global) {
  'use strict';

  var DEG = Math.PI / 180;

  /**
   * Convert geographic (lat, lng) degrees to Three.js sphere coordinates (matches Equirectangular UV).
   */
  function latLngToVec3(lat, lng, radius) {
    var phi = (90 - lat) * DEG;
    var theta = (lng + 180) * DEG;
    return new THREE.Vector3(
      -radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.sin(theta)
    );
  }

  /**
   * Reusable zistgah/dome miniature habitat mesh:
   * geodesic wireframe shell + amber base ring + oculus cap + warm oracle LED.
   */
  function createZistgahDome(opts) {
    opts = opts || {};
    var r = opts.radius || 0.032;
    var shellColor = opts.shellColor || 0x7dd3fc;
    var ringColor = opts.ringColor || 0xf59e0b;
    var ledColor = opts.ledColor || 0xfef08a;
    var opacity = typeof opts.opacity === 'number' ? opts.opacity : 0.92;

    var g = new THREE.Group();

    // Geodesic wireframe hemisphere
    var domeGeo = new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.52);
    var domeMat = new THREE.MeshBasicMaterial({
      color: shellColor,
      wireframe: true,
      transparent: true,
      opacity: opacity
    });
    var domeWire = new THREE.Mesh(domeGeo, domeMat);
    g.add(domeWire);

    // Translucent inner glaze
    var glazeMat = new THREE.MeshBasicMaterial({
      color: shellColor,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide
    });
    g.add(new THREE.Mesh(domeGeo, glazeMat));

    // Base foundation ring
    var baseGeo = new THREE.TorusGeometry(r * 1.02, r * 0.11, 6, 20);
    var baseMat = new THREE.MeshBasicMaterial({ color: ringColor });
    var baseRing = new THREE.Mesh(baseGeo, baseMat);
    baseRing.rotation.x = Math.PI / 2;
    g.add(baseRing);

    // Oculus opening ring at apex
    var oculusGeo = new THREE.TorusGeometry(r * 0.28, r * 0.055, 6, 14);
    var oculusMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    var oculus = new THREE.Mesh(oculusGeo, oculusMat);
    oculus.rotation.x = Math.PI / 2;
    oculus.position.y = r * 0.95;
    g.add(oculus);

    // Warm oracle LED ("no oracle, no glow")
    var ledGeo = new THREE.SphereGeometry(r * 0.18, 8, 8);
    var ledMat = new THREE.MeshBasicMaterial({ color: ledColor });
    var led = new THREE.Mesh(ledGeo, ledMat);
    led.position.y = r * 0.35;
    g.add(led);

    g.userData.domeWire = domeWire;
    g.userData.baseRing = baseRing;
    g.userData.led = led;
    return g;
  }

  /**
   * Place a dome group tangent to a sphere surface at (lat, lng).
   */
  function orientOnSphere(obj, lat, lng, radius) {
    var pos = latLngToVec3(lat, lng, radius);
    obj.position.copy(pos);
    var up = new THREE.Vector3(0, 1, 0);
    var normal = pos.clone().normalize();
    obj.quaternion.setFromUnitVectors(up, normal);
  }

  /**
   * Build procedural fallback texture for instant frame-0 Earth rendering while Esri tiles stream in.
   */
  function makeProceduralEarthTexture(mode) {
    var c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    var ctx = c.getContext('2d');
    var sea = mode === 'dark' ? '#040b1a' : (mode === 'street' ? '#0b4a7a' : '#0b2f59');
    var land = mode === 'dark' ? '#1e293b' : (mode === 'street' ? '#2e6b3f' : '#3a5f3b');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, c.width, c.height);
    // Subtle lat/lng graticule
    ctx.strokeStyle = 'rgba(148,163,184,0.16)';
    ctx.lineWidth = 1;
    for (var x = 0; x <= 1024; x += 1024 / 24) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
    }
    for (var y = 0; y <= 512; y += 512 / 12) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();
    }
    // Stylized offline landmass silhouettes
    ctx.fillStyle = land;
    var blobs = [
      [170, 125, 110, 58], [285, 295, 58, 92], [510, 122, 68, 42],
      [535, 255, 78, 95], [730, 145, 155, 75], [855, 345, 62, 42], [355, 68, 48, 30]
    ];
    blobs.forEach(function(b) {
      ctx.beginPath();
      ctx.ellipse(b[0], b[1], b[2], b[3], 0, 0, Math.PI * 2);
      ctx.fill();
    });
    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  /**
   * Fetch z=2 Esri World Imagery (or OSM/Carto) tiles and reproject Web Mercator -> Equirectangular
   * so every dome aligns accurately with its true continent on the 3D sphere.
   */
  function buildTileEquirectangularTexture(mode, onReady) {
    var z = 2;
    var n = 4; // 4x4 tiles at z=2
    var tileSize = 256;
    var outW = 1024;
    var outH = 512;

    var urlFor = function(tx, ty) {
      if (mode === 'street') {
        return 'https://a.basemaps.cartocdn.com/rastertiles/voyager/' + z + '/' + tx + '/' + ty + '.png';
      }
      if (mode === 'dark') {
        return 'https://a.basemaps.cartocdn.com/dark_all/' + z + '/' + tx + '/' + ty + '.png';
      }
      // Default: Esri World Imagery (Satellite Earth)
      return 'https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/tile/' + z + '/' + ty + '/' + tx;
    };

    var mercCanvas = document.createElement('canvas');
    mercCanvas.width = n * tileSize;
    mercCanvas.height = n * tileSize;
    var mCtx = mercCanvas.getContext('2d');

    var loaded = 0;
    var failed = 0;
    var total = n * n;

    function finalize() {
      if (failed >= total) return;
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
            var sx = x; // both width=1024
            var si = (sy * mercCanvas.width + sx) * 4;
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
        onReady(tex);
      } catch (e) {
        // Ignore CORS taint errors gracefully; fallback stays active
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
          img.src = urlFor(ix, iy);
        })(tx, ty);
      }
    }
  }

  /**
   * Procedural cratered surface texture for Mah (Moon) or iron-oxide texture for ZB (Mars).
   */
  function makePlanetTexture(kind) {
    var c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    var ctx = c.getContext('2d');
    if (kind === 'moon') {
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(0, 0, 512, 256);
      // Lunar maria & craters
      for (var i = 0; i < 65; i++) {
        var cx = (Math.sin(i * 12.9898) * 0.5 + 0.5) * 512;
        var cy = (Math.cos(i * 78.233) * 0.5 + 0.5) * 256;
        var cr = 4 + (i % 18);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(71,85,105,0.45)' : 'rgba(226,232,240,0.28)';
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle south-pole highlight (Shackleton)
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
      // Polar ice caps
      ctx.fillStyle = 'rgba(255,237,213,0.7)';
      ctx.fillRect(0, 0, 512, 12);
      ctx.fillRect(0, 244, 512, 12);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createGlobe(container, options) {
    if (!container || typeof global.THREE === 'undefined') return null;

    var stops = options.stops || [];
    var worlds = options.worlds || [];
    var onSelectStop = options.onSelectStop || function() {};
    var onSelectWorld = options.onSelectWorld || function() {};
    var defaultLayer = options.defaultLayer || 'satellite';

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) {
      return null;
    }

    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 500);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;cursor:grab;';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(42, (container.clientWidth || 800) / (container.clientHeight || 500), 0.05, 120);

    // Ambient + directional sunlight
    scene.add(new THREE.AmbientLight(0xcbd5e1, 0.88));
    var sun = new THREE.DirectionalLight(0xfffbeb, 0.95);
    sun.position.set(6, 3, 5);
    scene.add(sun);

    // Starfield
    var starGeo = new THREE.BufferGeometry();
    var starCount = 1200;
    var starPos = new Float32Array(starCount * 3);
    for (var s = 0; s < starCount; s++) {
      var sr = 18 + Math.random() * 40;
      var stheta = Math.random() * Math.PI * 2;
      var sphi = Math.acos(2 * Math.random() - 1);
      starPos[s * 3] = sr * Math.sin(sphi) * Math.cos(stheta);
      starPos[s * 3 + 1] = sr * Math.cos(sphi);
      starPos[s * 3 + 2] = sr * Math.sin(sphi) * Math.sin(stheta);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.08, transparent: true, opacity: 0.85 })));

    // --- EARTH (Asli Zistgah / AZ) ---
    var EARTH_R = 1.0;
    var earthGroup = new THREE.Group();
    scene.add(earthGroup);

    var earthMat = new THREE.MeshPhongMaterial({
      map: makeProceduralEarthTexture(defaultLayer),
      specular: new THREE.Color(0x1e3a8a),
      shininess: 14
    });
    var earthMesh = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R, 64, 48), earthMat);
    earthGroup.add(earthMesh);

    // Soft atmosphere shell
    var atmoMesh = new THREE.Mesh(
      new THREE.SphereGeometry(EARTH_R * 1.045, 48, 36),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14, side: THREE.BackSide })
    );
    earthGroup.add(atmoMesh);

    // Cache loaded textures per mode (external tiles ONLY fetched on explicit user intention)
    var texCache = {};
    var satelliteTilesEnabled = Boolean(options.autoLoadSatellite);
    var satellitesVisible = false;
    var satelliteGroup = new THREE.Group();
    earthGroup.add(satelliteGroup);
    var orbitingSats = [];

    function initOrbitalSatellites() {
      if (orbitingSats.length > 0) return;
      // Illustrative orbital shells (not real-time telemetry)
      var defs = [
        { name: 'ISS (LEO)', r: 1.14, inc: 0.90, speed: 0.72, color: 0xfef08a },
        { name: 'Weather / Met (LEO)', r: 1.19, inc: 1.48, speed: 0.56, color: 0x38bdf8 },
        { name: 'Earth-Obs (SSO)', r: 1.24, inc: 1.71, speed: 0.44, color: 0x34d399 },
        { name: 'GNSS / Nav (MEO)', r: 1.42, inc: 0.96, speed: 0.24, color: 0xfb923c }
      ];
      defs.forEach(function(d, idx) {
        var ringGeo = new THREE.TorusGeometry(d.r, 0.0035, 6, 72);
        var ringMat = new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: 0.35 });
        var ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2 - d.inc;
        ring.rotation.y = idx * 0.7;
        satelliteGroup.add(ring);

        var satPivot = new THREE.Group();
        satPivot.rotation.x = -d.inc;
        satPivot.rotation.y = idx * 0.7;
        var satMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.032, 0.016, 0.056),
          new THREE.MeshBasicMaterial({ color: d.color })
        );
        satMesh.position.set(d.r, 0, 0);
        satPivot.add(satMesh);
        satelliteGroup.add(satPivot);
        orbitingSats.push({ mesh: satMesh, r: d.r, speed: d.speed, angle: idx * 1.4, name: d.name });
      });
      satelliteGroup.visible = satellitesVisible;
    }

    function setLayer(mode, allowExternalFetch) {
      if (texCache[mode]) {
        earthMat.map = texCache[mode];
        earthMat.needsUpdate = true;
        return;
      }
      earthMat.map = makeProceduralEarthTexture(mode);
      earthMat.needsUpdate = true;
      if (allowExternalFetch || satelliteTilesEnabled) {
        buildTileEquirectangularTexture(mode, function(tex) {
          texCache[mode] = tex;
          earthMat.map = tex;
          earthMat.needsUpdate = true;
        });
      }
    }
    setLayer(defaultLayer, satelliteTilesEnabled);

    function enableSatelliteData() {
      satelliteTilesEnabled = true;
      satellitesVisible = true;
      initOrbitalSatellites();
      satelliteGroup.visible = true;
      setLayer('satellite', true);
    }

    function setSatellitesVisible(vis) {
      satellitesVisible = Boolean(vis);
      if (satellitesVisible) initOrbitalSatellites();
      satelliteGroup.visible = satellitesVisible;
    }

    // --- Flight Route Curve ---
    var routePts = [];
    for (var ri = 0; ri < stops.length; ri++) {
      routePts.push(latLngToVec3(stops[ri].lat, stops[ri].lng, EARTH_R * 1.018));
    }
    if (routePts.length > 1) {
      var routeGeo = new THREE.BufferGeometry().setFromPoints(routePts);
      earthGroup.add(new THREE.Line(routeGeo, new THREE.LineBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.65 })));
    }

    // --- Zistgah Domes at EVERY STOP (35 stops) + Open Toy Factory pins (197 cities) ---
    var stopDomes = [];
    var pickables = [];
    var factoryGeo = new THREE.SphereGeometry(0.011, 6, 6);
    var factoryMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    var factoryGroup = new THREE.Group();
    earthGroup.add(factoryGroup);

    stops.forEach(function(st, idx) {
      var dome = createZistgahDome({ radius: 0.036, shellColor: 0x7dd3fc, ringColor: 0xf59e0b, ledColor: 0xfef08a });
      orientOnSphere(dome, st.lat, st.lng, EARTH_R * 1.003);
      dome.userData.stopIdx = idx;
      earthGroup.add(dome);
      stopDomes.push(dome);

      // Invisible larger hit-sphere for easy clicking
      var hit = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.copy(dome.position);
      hit.userData = { kind: 'stop', stopIdx: idx };
      earthGroup.add(hit);
      pickables.push(hit);

      // Open Toy Factory nodes for every city on the meridian
      var places = st.places || [];
      places.forEach(function(pl) {
        var fm = new THREE.Mesh(factoryGeo, factoryMat);
        fm.position.copy(latLngToVec3(pl.lat, pl.lng, EARTH_R * 1.008));
        factoryGroup.add(fm);
      });
    });

    // Active Quantum Tumtum meridian arc + beacon
    var activeArcGroup = new THREE.Group();
    earthGroup.add(activeArcGroup);

    // --- Mah (Zistgah-e-Mahtab, Moon) & ZB (Zistgah-e-Bahram, Mars) ---
    var worldGroups = { earth: earthGroup };
    var worldMeta = {};
    var worldLabels = {};

    worlds.forEach(function(w) {
      worldMeta[w.id] = w;
      if (w.id === 'earth') return;

      var posArr = w.at || (w.id === 'moon' ? [2.25, 0.55, -0.45] : [-2.65, 0.25, -1.15]);
      var wr = w.r || (w.id === 'moon' ? 0.27 : 0.42);
      var wg = new THREE.Group();
      wg.position.set(posArr[0], posArr[1], posArr[2]);
      scene.add(wg);
      worldGroups[w.id] = wg;

      // Subtle orbital ring connecting world to AZ
      var dist = wg.position.length();
      var orbitRing = new THREE.Mesh(
        new THREE.TorusGeometry(dist, 0.004, 6, 96),
        new THREE.MeshBasicMaterial({ color: w.id === 'moon' ? 0x94a3b8 : 0xfb923c, transparent: true, opacity: 0.28 })
      );
      orbitRing.rotation.x = Math.PI / 2 + (w.id === 'moon' ? 0.22 : -0.09);
      scene.add(orbitRing);

      // Planet body
      var bodyMat = new THREE.MeshPhongMaterial({
        map: makePlanetTexture(w.id === 'moon' ? 'moon' : 'mars'),
        shininess: w.id === 'moon' ? 5 : 8
      });
      var body = new THREE.Mesh(new THREE.SphereGeometry(wr, 40, 28), bodyMat);
      wg.add(body);

      // Thin atmosphere halo
      var pAtmo = new THREE.Mesh(
        new THREE.SphereGeometry(wr * 1.08, 32, 24),
        new THREE.MeshBasicMaterial({ color: w.atmo || '#94a3b8', transparent: true, opacity: w.id === 'moon' ? 0.08 : 0.16, side: THREE.BackSide })
      );
      wg.add(pAtmo);

      // Zistgah Dome habitat on Mah / ZB
      var wDome = createZistgahDome({
        radius: wr * 0.24,
        shellColor: w.id === 'moon' ? 0xe0f2fe : 0xfed7aa,
        ringColor: w.id === 'moon' ? 0x38bdf8 : 0x10b981,
        ledColor: 0xfef08a
      });
      orientOnSphere(wDome, w.domeLat || 0, w.domeLng || 0, wr * 1.005);
      wg.add(wDome);

      // Click hit target
      var wHit = new THREE.Mesh(
        new THREE.SphereGeometry(wr * 1.25, 12, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      wHit.userData = { kind: 'world', worldId: w.id };
      wg.add(wHit);
      pickables.push(wHit);

      // Floating clickable HTML label
      var lbl = document.createElement('button');
      lbl.type = 'button';
      lbl.className = 'globe-world-pin pin-' + w.id;
      lbl.innerHTML = '<strong>' + w.short + '</strong><span>' + (w.pin || w.label) + ' · ' + w.gravity + 'g</span>';
      lbl.title = w.label + ' (' + w.embodiment + ', ' + w.gravity + ' g)';
      lbl.addEventListener('click', function(ev) {
        ev.stopPropagation();
        focusWorld(w.id);
        onSelectWorld(w);
      });
      container.appendChild(lbl);
      worldLabels[w.id] = lbl;
    });

    // --- Orbit Camera Controls (drag + wheel + touch pinch) ---
    var targetCenter = new THREE.Vector3(0, 0, 0);
    var desiredCenter = new THREE.Vector3(0, 0, 0);
    var camYaw = 1.25;
    var camPitch = 0.28;
    var camDist = 3.15;
    var desiredYaw = camYaw;
    var desiredPitch = camPitch;
    var desiredDist = camDist;
    var activeWorldId = 'earth';
    var activeStopIdx = 0;

    function updateCamera() {
      camYaw += (desiredYaw - camYaw) * 0.1;
      camPitch += (desiredPitch - camPitch) * 0.1;
      camDist += (desiredDist - camDist) * 0.1;
      targetCenter.lerp(desiredCenter, 0.1);

      var cp = Math.cos(camPitch);
      camera.position.set(
        targetCenter.x + camDist * cp * Math.sin(camYaw),
        targetCenter.y + camDist * Math.sin(camPitch),
        targetCenter.z + camDist * cp * Math.cos(camYaw)
      );
      camera.lookAt(targetCenter);
    }

    function focusStop(idx, shouldFly) {
      activeStopIdx = Math.max(0, Math.min(stops.length - 1, idx));
      var st = stops[activeStopIdx];
      if (!st) return;

      // Update active dome highlight
      stopDomes.forEach(function(d, i) {
        var isAct = i === activeStopIdx;
        d.scale.setScalar(isAct ? 1.55 : 1.0);
        if (d.userData.baseRing) d.userData.baseRing.material.color.setHex(isAct ? 0x38bdf8 : 0xf59e0b);
        if (d.userData.domeWire) d.userData.domeWire.material.color.setHex(isAct ? 0xfef08a : 0x7dd3fc);
      });

      // Rebuild active meridian north-south Quantum Tumtum arc
      while (activeArcGroup.children.length > 0) activeArcGroup.remove(activeArcGroup.children[0]);
      var mLng = typeof st.meridianLng === 'number' ? st.meridianLng : st.lng;
      var arcPts = [];
      for (var lat = -75; lat <= 75; lat += 5) {
        arcPts.push(latLngToVec3(lat, mLng, EARTH_R * 1.03));
      }
      activeArcGroup.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(arcPts),
        new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 })
      ));

      // Simultaneous Quantum Tumtum nodes along meridian
      var places = st.places || [];
      var qGeo = new THREE.SphereGeometry(0.022, 8, 8);
      var qMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      places.forEach(function(pl) {
        var qn = new THREE.Mesh(qGeo, qMat);
        qn.position.copy(latLngToVec3(pl.lat, pl.lng, EARTH_R * 1.028));
        activeArcGroup.add(qn);
      });

      if (shouldFly && activeWorldId === 'earth') {
        var vec = latLngToVec3(st.lat, st.lng, 1).normalize();
        desiredCenter.set(0, 0, 0);
        desiredYaw = Math.atan2(vec.x, vec.z);
        desiredPitch = Math.max(-1.1, Math.min(1.1, Math.asin(vec.y)));
      }
    }

    function focusWorld(worldId) {
      activeWorldId = worldId || 'earth';
      var wg = worldGroups[activeWorldId];
      if (!wg) return;
      desiredCenter.copy(wg.position);
      if (activeWorldId === 'earth') {
        desiredDist = 3.15;
      } else if (activeWorldId === 'moon') {
        desiredDist = 1.05;
      } else {
        desiredDist = 1.45;
      }
    }

    // Pointer interaction (orbit + click pick)
    var isDragging = false;
    var downX = 0, downY = 0, lastX = 0, lastY = 0;
    var raycaster = new THREE.Raycaster();
    var pointer = new THREE.Vector2();

    renderer.domElement.addEventListener('pointerdown', function(e) {
      isDragging = true;
      downX = lastX = e.clientX;
      downY = lastY = e.clientY;
      renderer.domElement.style.cursor = 'grabbing';
    });
    global.addEventListener('pointermove', function(e) {
      if (!isDragging) return;
      var dx = e.clientX - lastX;
      var dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      desiredYaw -= dx * 0.0065;
      desiredPitch = Math.max(-1.35, Math.min(1.35, desiredPitch + dy * 0.0065));
    });
    global.addEventListener('pointerup', function(e) {
      if (!isDragging) return;
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';
      var moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved < 6) {
        var rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        var hits = raycaster.intersectObjects(pickables, false);
        if (hits.length > 0) {
          var ud = hits[0].object.userData;
          if (ud.kind === 'stop') {
            focusWorld('earth');
            onSelectStop(ud.stopIdx);
          } else if (ud.kind === 'world') {
            focusWorld(ud.worldId);
            if (worldMeta[ud.worldId]) onSelectWorld(worldMeta[ud.worldId]);
          }
        }
      }
    });
    renderer.domElement.addEventListener('wheel', function(e) {
      e.preventDefault();
      var minD = activeWorldId === 'earth' ? 1.55 : 0.65;
      var maxD = 8.5;
      desiredDist = Math.max(minD, Math.min(maxD, desiredDist + e.deltaY * 0.0022));
    }, { passive: false });

    function updateWorldLabels() {
      var w = container.clientWidth || 800;
      var h = container.clientHeight || 500;
      Object.keys(worldLabels).forEach(function(id) {
        var lbl = worldLabels[id];
        var wg = worldGroups[id];
        if (!lbl || !wg) return;
        var p = wg.position.clone().project(camera);
        if (p.z > 1) {
          lbl.style.display = 'none';
          return;
        }
        var sx = (p.x * 0.5 + 0.5) * w;
        var sy = (-p.y * 0.5 + 0.5) * h;
        lbl.style.display = 'flex';
        lbl.style.left = Math.round(sx) + 'px';
        lbl.style.top = Math.round(sy - 28) + 'px';
      });
    }

    function resize() {
      var w = container.clientWidth || 800;
      var h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    var rafId = null;
    var active = true;
    function animate() {
      if (!active) return;
      rafId = global.requestAnimationFrame(animate);
      if (satellitesVisible && orbitingSats.length) {
        orbitingSats.forEach(function(s) {
          s.angle += s.speed * 0.012;
          s.mesh.position.set(s.r * Math.cos(s.angle), 0, s.r * Math.sin(s.angle));
        });
      }
      updateCamera();
      renderer.render(scene, camera);
      updateWorldLabels();
    }

    global.addEventListener('resize', resize);
    focusStop(0, true);
    animate();

    return {
      setLayer: function(mode) { setLayer(mode, satelliteTilesEnabled); },
      enableSatelliteData: enableSatelliteData,
      setSatellitesVisible: setSatellitesVisible,
      focusStop: focusStop,
      focusWorld: focusWorld,
      resize: resize,
      zoomBy: function(delta) {
        var minD = activeWorldId === 'earth' ? 1.55 : 0.65;
        desiredDist = Math.max(minD, Math.min(8.5, desiredDist + delta));
      },
      destroy: function() {
        active = false;
        if (rafId) global.cancelAnimationFrame(rafId);
        global.removeEventListener('resize', resize);
      }
    };
  }

  global.ZistgahWorldsGlobe = {
    create: createGlobe,
    createZistgahDome: createZistgahDome,
    latLngToVec3: latLngToVec3
  };
})(window);
