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
    var modalRememberRow = document.getElementById('intentionRememberRow');
    var modalRemember = document.getElementById('intentionRememberChk');
    var pendingAction = null;
    var pendingIsLocal = false;
    var skipLocalForSession = false;

    function close() {
      if (!modalEl) return;
      modalEl.classList.remove('open');
      modalEl.setAttribute('aria-hidden', 'true');
      pendingAction = null;
      pendingIsLocal = false;
    }

    function ask(opts) {
      opts = opts || {};
      var isLocal = Boolean(opts.isLocal);
      if (isLocal && skipLocalForSession) {
        if (opts.onConfirm) opts.onConfirm();
        return;
      }
      if (!modalEl || !modalTitle || !modalBody || !modalConfirm) {
        if (opts.onConfirm) opts.onConfirm();
        return;
      }
      modalTitle.textContent = opts.title || 'Confirm action';
      modalBody.textContent = opts.body || 'Proceed with this action?';
      modalDisclaimer.textContent = opts.disclaimer || 'Disclaimer: Contains AI. Under adult supervision only.';
      modalConfirm.textContent = opts.confirmLabel || 'Confirm & Open';
      if (modalRememberRow) modalRememberRow.style.display = isLocal ? 'flex' : 'none';
      if (modalRemember) modalRemember.checked = false;
      pendingAction = opts.onConfirm || null;
      pendingIsLocal = isLocal;
      modalEl.classList.add('open');
      modalEl.setAttribute('aria-hidden', 'false');
    }

    if (modalCancel) modalCancel.addEventListener('click', close);
    if (modalConfirm) modalConfirm.addEventListener('click', function() {
      if (pendingIsLocal && modalRemember && modalRemember.checked) {
        skipLocalForSession = true;
      }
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
