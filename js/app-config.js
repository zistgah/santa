/* SPDX-License-Identifier: GPL-3.0-only */
/* Story, text, poster artwork and marks: (c) 2026 Abhishek Choudhary, AyeAI. All rights reserved. */
/* Reusable Zistgah config loader and shared utilities */
(function(global) {
  'use strict';

  var CANONICAL_SITE = 'https://zistgah.org/santa/index.html';
  var CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  var PALETTE = ['#ffffff', '#0f172a', '#e11d48', '#0284c7', '#16a34a', '#f59e0b'];

  function showToast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    global.clearTimeout(el._t);
    el._t = global.setTimeout(function() { el.classList.remove('show'); }, 2400);
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Copied to clipboard');
    } catch (e) {
      showToast('Select and copy manually');
    }
    document.body.removeChild(ta);
  }

  function copySafe(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function() { showToast('Copied to clipboard'); },
        function() { fallbackCopy(text); }
      );
    } else {
      fallbackCopy(text);
    }
  }

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getEffectiveNowMs() {
    try {
      var params = new URLSearchParams(global.location.search);
      var demo = params.get('demoUtc');
      if (demo) {
        var parsed = Date.parse(demo);
        if (!isNaN(parsed)) return parsed;
      }
    } catch (e) {}
    return Date.now();
  }

  function readEmbeddedConfig() {
    var el = document.getElementById('zistgah-config');
    if (!el) return {};
    try { return JSON.parse(el.textContent); } catch (e) { return {}; }
  }

  function loadConfig(url) {
    var fallback = readEmbeddedConfig();
    if (!url || typeof global.fetch !== 'function') {
      return Promise.resolve(fallback);
    }
    return global.fetch(url, { cache: 'no-cache' })
      .then(function(res) {
        if (!res.ok) throw new Error('Config HTTP ' + res.status);
        return res.json();
      })
      .then(function(remote) {
        return Object.assign({}, fallback, remote);
      })
      .catch(function() {
        return fallback;
      });
  }

  global.ZSANTA_NOW_MS = getEffectiveNowMs;
  global.ZistgahUtils = {
    CANONICAL_SITE: CANONICAL_SITE,
    CROCKFORD: CROCKFORD,
    PALETTE: PALETTE,
    showToast: showToast,
    copySafe: copySafe,
    escHtml: escHtml,
    getEffectiveNowMs: getEffectiveNowMs,
    loadConfig: loadConfig
  };
})(window);
