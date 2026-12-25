/* SPDX-License-Identifier: GPL-3.0-only */
/* Story, text, poster artwork and marks: (c) 2026 Abhishek Choudhary, AyeAI. All rights reserved. */
/* Reusable deep-link + Web Share + offline 1200x630 PNG postcard generator (zero-PII) */
(function(global) {
  'use strict';

  function buildDeepLink(state) {
    var base = (global.location && global.location.origin && global.location.origin !== 'null')
      ? (global.location.origin + global.location.pathname)
      : 'https://zistgah.org/santa/';
    var params = new URLSearchParams();
    if (state.view && state.view !== 'globe') params.set('view', state.view);
    if (state.world && state.world !== 'earth') params.set('world', state.world);
    if (typeof state.stopIdx === 'number' && state.stopIdx > 0) params.set('stop', String(state.stopIdx + 1));
    var q = params.toString();
    return q ? (base + '?' + q) : base;
  }

  function parseDeepLink() {
    var out = { view: null, world: null, stopIdx: null };
    try {
      var p = new URLSearchParams(global.location.search);
      var v = p.get('view');
      if (v === 'globe' || v === 'map2d' || v === 'orrery') out.view = v;
      var w = p.get('world');
      if (w === 'earth' || w === 'moon' || w === 'mars') out.world = w;
      var s = parseInt(p.get('stop'), 10);
      if (!isNaN(s) && s >= 1) out.stopIdx = s - 1;
    } catch (e) {}
    return out;
  }

  function downloadPostcard(state) {
    var c = document.createElement('canvas');
    c.width = 1200;
    c.height = 630;
    var ctx = c.getContext('2d');

    // Deep cosmos gradient
    var bg = ctx.createLinearGradient(0, 0, 1200, 630);
    bg.addColorStop(0, '#020617');
    bg.addColorStop(0.55, '#0f172a');
    bg.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 630);

    // Starfield
    for (var i = 0; i < 120; i++) {
      var sx = (Math.sin(i * 19.3) * 0.5 + 0.5) * 1200;
      var sy = (Math.cos(i * 47.1) * 0.5 + 0.5) * 630;
      var sr = (i % 5 === 0) ? 2.2 : 1.1;
      ctx.fillStyle = 'rgba(226,232,240,' + (0.35 + (i % 5) * 0.12) + ')';
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    }

    // Stylized glowing globe & geodesic dome arc on the right
    var gx = 910, gy = 320, gr = 195;
    var halo = ctx.createRadialGradient(gx, gy, gr * 0.7, gx, gy, gr * 1.35);
    halo.addColorStop(0, 'rgba(56,189,248,0.38)');
    halo.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(gx, gy, gr * 1.35, 0, Math.PI * 2); ctx.fill();

    var globeGrad = ctx.createRadialGradient(gx - 55, gy - 55, 25, gx, gy, gr);
    globeGrad.addColorStop(0, '#1d4ed8');
    globeGrad.addColorStop(0.6, '#0c3b66');
    globeGrad.addColorStop(1, '#020617');
    ctx.fillStyle = globeGrad;
    ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill();

    // Geodesic dome ring + meridian arc
    ctx.strokeStyle = 'rgba(250,204,21,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(gx, gy, 48, gr, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(125,211,252,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(gx, gy, gr * 1.12, -0.7, 0.9); ctx.stroke();

    // Left-side typography
    ctx.fillStyle = '#f59e0b';
    ctx.font = '700 20px system-ui,sans-serif';
    ctx.fillText('PRAKTAN EXPRESS  |  PROJECT ILM 76  |  ZISTGAH', 64, 96);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 50px system-ui,sans-serif';
    ctx.fillText('Zistgah Santa Tracker', 64, 168);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '700 30px system-ui,sans-serif';
    ctx.fillText('& Open Toy Factory (AZ · Mah · ZB)', 64, 214);

    // Current stop / wave highlight box
    ctx.fillStyle = 'rgba(15,23,42,0.85)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(64, 254, 590, 148, 16) : ctx.rect(64, 254, 590, 148);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.font = '800 26px system-ui,sans-serif';
    ctx.fillText(state.headline || 'Apparition Wave #1 · 197 Open Toy Factories', 90, 304);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 20px system-ui,sans-serif';
    ctx.fillText(state.subline || '35 Zistgah Domes · To-Scale Chakra Orrery', 90, 344);

    ctx.fillStyle = '#6ee7b7';
    ctx.font = '600 18px system-ui,sans-serif';
    ctx.fillText('Zero PII · Offline-First · 1.5 V Safe DIY Toys', 90, 380);

    // Guiding quote & URL
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'italic 18px system-ui,sans-serif';
    ctx.fillText('"Use the Christmas holidays to build toys for your kids, with them, in front of you."', 64, 466);

    ctx.fillStyle = '#f59e0b';
    ctx.font = '800 24px system-ui,sans-serif';
    ctx.fillText('zistgah.org/santa', 64, 530);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 14px system-ui,sans-serif';
    ctx.fillText('GPL-3.0-only · (c) 2026 Abhishek Choudhary, AyeAI · Disclaimer: Contains AI. Under adult supervision only', 64, 586);

    var a = document.createElement('a');
    a.download = 'zistgah-santa-postcard.png';
    a.href = c.toDataURL('image/png');
    a.click();
  }

  function shareCurrent(state, utils) {
    var url = buildDeepLink(state);
    var text = 'Zistgah Santa Tracker & Open Toy Factory (' + (state.headline || '197 Open Toy Factories') + ') - zero-PII, 76 languages, 3D Globe & Chakra Orrery:';
    if (navigator.share) {
      navigator.share({ title: 'Zistgah Santa Tracker Globe', text: text, url: url }).catch(function() {
        if (utils && utils.copySafe) utils.copySafe(url);
      });
    } else if (utils && utils.copySafe) {
      utils.copySafe(url);
    }
  }

  global.ZistgahShare = {
    buildDeepLink: buildDeepLink,
    parseDeepLink: parseDeepLink,
    downloadPostcard: downloadPostcard,
    shareCurrent: shareCurrent
  };
})(window);
