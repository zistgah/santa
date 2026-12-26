/* SPDX-License-Identifier: GPL-3.0-only */
/* Story, text, poster artwork and marks: (c) 2026 Abhishek Choudhary, AyeAI. All rights reserved. */
/* Localized Zistgah Dome entry modal: enter dome in local script first, then launch mapped project-ilm language site */
(function(global) {
  'use strict';

  function openDomeForStop(stop, options) {
    options = options || {};
    var modal = document.getElementById('domeEntryModal');
    if (!modal || !stop) return;

    var sites = (global.ZistgahIlmSites && global.ZistgahIlmSites.sitesForStop(stop)) || [];
    var primary = sites[0] || { native: 'संस्कृतम्', name: 'Sanskrit', dir: 'ltr', siteUrl: 'https://project-ilm.github.io/ilm_sa/', id: 'ilm_sa' };

    var titleEl = document.getElementById('domeEntryTitle');
    var subEl = document.getElementById('domeEntrySub');
    var nativeEl = document.getElementById('domeEntryNative');
    var linksEl = document.getElementById('domeEntryLinks');
    var cardEl = modal.querySelector('.dome-entry-card');

    if (cardEl) cardEl.setAttribute('dir', primary.dir || 'ltr');
    if (titleEl) titleEl.textContent = 'Zistgah Dome #' + stop.idx + ' · ' + stop.name + ' (' + stop.utc + ')';
    if (nativeEl) {
      nativeEl.textContent = primary.native + ' — ' + primary.name + ' (' + primary.id + ')';
      nativeEl.setAttribute('dir', primary.dir || 'ltr');
    }
    if (subEl) {
      subEl.textContent = 'Mounted four habitat elements: Zamin (Ground) · AAB (Water) · Fiza (Air) · Chakra (Sky). Select a localized Project ILM language site to enter from this dome:';
    }
    if (linksEl) {
      linksEl.innerHTML = '';
      sites.forEach(function(s) {
        var a = document.createElement('a');
        a.href = s.siteUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.className = 'dome-lang-chip';
        a.setAttribute('dir', s.dir || 'ltr');
        a.innerHTML = '<strong>' + s.native + '</strong><span>' + s.name + ' · ' + s.id + '</span>';
        linksEl.appendChild(a);
      });
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeDome() {
    var modal = document.getElementById('domeEntryModal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function init() {
    var modal = document.getElementById('domeEntryModal');
    var closeBtn = document.getElementById('domeEntryCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeDome);
    if (modal) modal.addEventListener('click', function(e) { if (e.target === modal) closeDome(); });
  }

  global.ZistgahDomePortal = {
    init: init,
    openDomeForStop: openDomeForStop,
    closeDome: closeDome
  };
})(window);
