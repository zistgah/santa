/* SPDX-License-Identifier: GPL-3.0-only */
/* Reusable Intention Gate modal controller (confirms user intent + disclaimer before opening bars or pulling external data) */
(function(global) {
  'use strict';

  function createGate() {
    var modalEl = document.getElementById('intentionModal');
    var modalTitle = document.getElementById('intentionTitle');
    var modalBody = document.getElementById('intentionBody');
    var modalDisclaimer = document.getElementById('intentionDisclaimer');
    var modalConfirm = document.getElementById('intentionConfirmBtn');
    var modalCancel = document.getElementById('intentionCancelBtn');
    var pendingAction = null;

    function close() {
      if (!modalEl) return;
      modalEl.classList.remove('open');
      modalEl.setAttribute('aria-hidden', 'true');
      pendingAction = null;
    }

    function ask(opts) {
      if (!modalEl || !modalTitle || !modalBody || !modalConfirm) {
        if (opts && opts.onConfirm) opts.onConfirm();
        return;
      }
      modalTitle.textContent = opts.title || 'Confirm action';
      modalBody.textContent = opts.body || 'Proceed with this action?';
      modalDisclaimer.textContent = opts.disclaimer || 'Disclaimer: Contains AI. Under adult supervision only.';
      modalConfirm.textContent = opts.confirmLabel || 'Confirm & Open';
      pendingAction = opts.onConfirm || null;
      modalEl.classList.add('open');
      modalEl.setAttribute('aria-hidden', 'false');
    }

    if (modalCancel) modalCancel.addEventListener('click', close);
    if (modalConfirm) modalConfirm.addEventListener('click', function() {
      var fn = pendingAction;
      close();
      if (fn) fn();
    });
    if (modalEl) modalEl.addEventListener('click', function(e) {
      if (e.target === modalEl) close();
    });

    return { ask: ask, close: close };
  }

  global.ZistgahIntentionGate = { create: createGate };
})(window);
