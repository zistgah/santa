/* SPDX-License-Identifier: GPL-3.0-only */
/* Reusable rotating ecosystem messages & contribution invitation ticker */
(function(global) {
  'use strict';

  global.ZistgahEcosystemTicker = {
    init: function(options) {
      var msgs = Array.isArray(options.messages) ? options.messages : [];
      var onJumpTab = typeof options.onJumpTab === 'function' ? options.onJumpTab : function() {};
      var intervalMs = options.intervalMs || 7500;

      var tagEl = document.getElementById('ecoTag');
      var textEl = document.getElementById('ecoText');
      var ctaEl = document.getElementById('ecoCtaBtn');
      var prevEl = document.getElementById('ecoPrevBtn');
      var nextEl = document.getElementById('ecoNextBtn');
      var pauseEl = document.getElementById('ecoPauseBtn');

      var ecoIdx = 0;
      var ecoPaused = false;
      var ecoTimer = null;

      document.querySelectorAll('[data-jump-tab]').forEach(function(btn) {
        btn.addEventListener('click', function() {
          onJumpTab(btn.getAttribute('data-jump-tab'));
        });
      });

      if (!msgs.length || !tagEl || !textEl || !ctaEl) return null;

      function render() {
        var m = msgs[ecoIdx % msgs.length];
        tagEl.textContent = m.tag || 'Ecosystem';
        tagEl.classList.toggle('invite', m.kind === 'invite');
        textEl.textContent = m.text || '';
        ctaEl.textContent = m.cta || 'Open Workshop';
        ctaEl.onclick = function() { onJumpTab(m.tab || 'submit'); };
      }

      function schedule() {
        if (ecoTimer) global.clearInterval(ecoTimer);
        ecoTimer = global.setInterval(function() {
          if (!ecoPaused) {
            ecoIdx = (ecoIdx + 1) % msgs.length;
            render();
          }
        }, intervalMs);
      }

      if (prevEl) {
        prevEl.addEventListener('click', function() {
          ecoIdx = (ecoIdx - 1 + msgs.length) % msgs.length;
          render();
          schedule();
        });
      }
      if (nextEl) {
        nextEl.addEventListener('click', function() {
          ecoIdx = (ecoIdx + 1) % msgs.length;
          render();
          schedule();
        });
      }
      if (pauseEl) {
        pauseEl.addEventListener('click', function() {
          ecoPaused = !ecoPaused;
          pauseEl.textContent = ecoPaused ? 'Play' : 'Pause';
        });
      }

      render();
      schedule();
      return { render: render, pause: function() { ecoPaused = true; }, resume: function() { ecoPaused = false; } };
    }
  };
})(window);
