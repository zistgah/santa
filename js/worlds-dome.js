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

  function createGlobe(container, options) {
    if (!container || typeof global.THREE === 'undefined' || !global.ZistgahGlobeTextures) return null;
    var TEX = global.ZistgahGlobeTextures;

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
      map: TEX.makeOfflineEarthTexture(defaultLayer, stops),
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
    var realSatGroup = new THREE.Group();
    earthGroup.add(realSatGroup);
    var realFlightGroup = new THREE.Group();
    earthGroup.add(realFlightGroup);
    var cloudMesh = null;

    function setWeatherCloudTexture(tex) {
      if (!tex) {
        if (cloudMesh) cloudMesh.visible = false;
        return;
      }
      if (!cloudMesh) {
        cloudMesh = new THREE.Mesh(
          new THREE.SphereGeometry(EARTH_R * 1.016, 48, 36),
          new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.78, depthWrite: false })
        );
        earthGroup.add(cloudMesh);
      } else {
        cloudMesh.material.map = tex;
        cloudMesh.material.needsUpdate = true;
        cloudMesh.visible = true;
      }
    }

    function setRealSatellites(sats) {
      while (realSatGroup.children.length > 0) realSatGroup.remove(realSatGroup.children[0]);
      if (!Array.isArray(sats) || !sats.length) return;
      sats.forEach(function(sat) {
        // Scale altitude visually: LEO (~400-900km) -> 1.12..1.18, GEO (~35786km, e.g. INSAT-3D) -> 1.48
        var altR = sat.altKm > 20000 ? 1.48 : (1.12 + Math.min(0.14, (sat.altKm || 420) / 8000));
        var isISS = sat.kind === 'station';
        var isInsat = String(sat.name || '').toUpperCase().indexOf('INSAT') !== -1;
        var col = isISS ? 0xfef08a : (isInsat ? 0x34d399 : (sat.kind === 'geo-weather' ? 0x38bdf8 : 0xfb923c));
        var mesh = new THREE.Mesh(
          new THREE.BoxGeometry(isISS ? 0.044 : 0.026, isISS ? 0.022 : 0.016, isISS ? 0.068 : 0.036),
          new THREE.MeshBasicMaterial({ color: col })
        );
        mesh.position.copy(latLngToVec3(sat.lat, sat.lng, EARTH_R * altR));
        mesh.lookAt(0, 0, 0);
        realSatGroup.add(mesh);

        // Nadir tether line down to Earth surface for INSAT & ISS so users immediately spot them
        if (isISS || isInsat) {
          var surf = latLngToVec3(sat.lat, sat.lng, EARTH_R * 1.005);
          var lineGeo = new THREE.BufferGeometry().setFromPoints([surf, mesh.position.clone()]);
          realSatGroup.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.55 })));
        }
      });
    }

    function setRealFlights(flights) {
      while (realFlightGroup.children.length > 0) realFlightGroup.remove(realFlightGroup.children[0]);
      if (!Array.isArray(flights) || !flights.length) return;
      var fGeo = new THREE.ConeGeometry(0.012, 0.032, 4);
      var fMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
      flights.forEach(function(fl) {
        var fm = new THREE.Mesh(fGeo, fMat);
        fm.position.copy(latLngToVec3(fl.lat, fl.lng, EARTH_R * 1.024));
        fm.lookAt(0, 0, 0);
        realFlightGroup.add(fm);
      });
    }

    function setLayer(mode, allowExternalFetch) {
      // Offline Globe ('street') and Night Globe ('dark') are 100% offline from Chakra.COAST (zero API keys, zero network!)
      if (mode === 'street' || mode === 'dark') {
        if (!texCache[mode]) texCache[mode] = TEX.makeOfflineEarthTexture(mode, stops);
        earthMat.map = texCache[mode];
        earthMat.needsUpdate = true;
        return;
      }
      // Satellite mode: only fetch Esri World Imagery after user confirms Satellite Data
      if (texCache.satellite) {
        earthMat.map = texCache.satellite;
        earthMat.needsUpdate = true;
        return;
      }
      earthMat.map = TEX.makeOfflineEarthTexture('satellite', stops);
      earthMat.needsUpdate = true;
      if (allowExternalFetch || satelliteTilesEnabled) {
        TEX.loadEsriSatelliteTexture(function(tex) {
          texCache.satellite = tex;
          earthMat.map = tex;
          earthMat.needsUpdate = true;
        });
      }
    }
    setLayer(defaultLayer, satelliteTilesEnabled);

    function enableSatelliteData() {
      satelliteTilesEnabled = true;
      setLayer('satellite', true);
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

    // Active Quantum Tumtum meridian arc + pulsing beacon glow
    var activeArcGroup = new THREE.Group();
    earthGroup.add(activeArcGroup);

    var pulseSpriteMat = new THREE.SpriteMaterial({
      map: TEX.makeGlowSpriteTexture('rgba(254,240,138,0.95)', 'rgba(56,189,248,0.45)'),
      transparent: true,
      depthWrite: false
    });
    var pulseBeacon = new THREE.Sprite(pulseSpriteMat);
    pulseBeacon.scale.set(0.24, 0.24, 1);
    earthGroup.add(pulseBeacon);

    // Subtle meteor streaks in deep space (nodding to zistgah/dome meteors)
    var meteorMat = new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.75 });
    var meteorGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.9, -0.35, 0)]);
    var meteorLine = new THREE.Line(meteorGeo, meteorMat);
    meteorLine.position.set(-14, 7, -18);
    scene.add(meteorLine);
    var meteorT = 0;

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
        map: TEX.makePlanetTexture(w.id === 'moon' ? 'moon' : 'mars'),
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

      // Position glowing Quantum Tumtum beacon at lead stop
      pulseBeacon.position.copy(latLngToVec3(st.lat, st.lng, EARTH_R * 1.045));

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
    var userInteracted = false;
    var clockT = 0;

    renderer.domElement.addEventListener('pointerdown', function() { userInteracted = true; });

    function animate() {
      if (!active) return;
      rafId = global.requestAnimationFrame(animate);
      clockT += 0.016;

      // Gentle living drift until user grabs the globe
      if (!userInteracted && activeWorldId === 'earth' && !isDragging) {
        desiredYaw += 0.00075;
      }

      // Breathing pulse on active Quantum Tumtum beacon
      var pulseScale = 0.20 + Math.sin(clockT * 3.6) * 0.055;
      pulseBeacon.scale.set(pulseScale, pulseScale, 1);

      // Subtle periodic shooting star across background sky
      meteorT += 0.012;
      if (meteorT > 4.5) {
        meteorT = 0;
        meteorLine.position.set(-12 + Math.random() * 14, 4 + Math.random() * 8, -16 - Math.random() * 10);
      }
      if (meteorT < 0.75) {
        meteorLine.visible = true;
        meteorLine.position.x += 0.24;
        meteorLine.position.y -= 0.095;
        meteorMat.opacity = Math.sin((meteorT / 0.75) * Math.PI) * 0.8;
      } else {
        meteorLine.visible = false;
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
      setWeatherCloudTexture: setWeatherCloudTexture,
      setRealSatellites: setRealSatellites,
      setRealFlights: setRealFlights,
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
