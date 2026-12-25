/* SPDX-License-Identifier: GPL-3.0-only */
/* Reusable Quantum Tumtum superposition & Praktan Express LCE wagon engine */
(function(global) {
  'use strict';

  global.ZistgahQuantumWaves = {
    init: function(options) {
      var STOPS = options.stops || [];
      var selectStop = options.selectStop || function() {};
      var getCurrentIdx = options.getCurrentIdx || function() { return 0; };

      var observedOrder = [];
      var isSuperposed = false;
      var trackEl = document.getElementById('tumtumTrainTrack');
      var metaEl = document.getElementById('tumtumMeta');
      var badgeEl = document.getElementById('tumtumStateBadge');
      var obsBtn = document.getElementById('tumtumObserveBtn');
      var supBtn = document.getElementById('tumtumSuperposeBtn');

      function renderTrain() {
        if (!trackEl || !metaEl || !badgeEl) return;
        trackEl.innerHTML = '';
        if (isSuperposed || observedOrder.length === 0) {
          badgeEl.textContent = 'Superposition: All Paths at Once';
          badgeEl.style.background = '#7c3aed';
          metaEl.textContent = 'Observed Wagons: 0 / ' + STOPS.length + ' | In Superposition: ' + STOPS.length + ' | ILM Central: Non-local (present wherever observed)';
          var waveChip = document.createElement('span');
          waveChip.style.cssText = 'background:linear-gradient(90deg,#4c1d95,#0369a1,#b45309);color:#f8fafc;padding:4px 9px;border-radius:999px;font-weight:700;';
          waveChip.textContent = 'Quantum Tumtum Wavefunction: All 35 stops and 76 ILM tongues entangled (no fixed lead, no fixed rear)';
          trackEl.appendChild(waveChip);
          return;
        }

        var leadIdx = observedOrder[0];
        var leadStop = STOPS[leadIdx] || STOPS[0];
        badgeEl.textContent = 'Lead Observed: Stop ' + leadStop.idx;
        badgeEl.style.background = '#059669';
        metaEl.textContent = 'Observed Wagons: ' + observedOrder.length + ' / ' + STOPS.length + ' | In Superposition: ' + (STOPS.length - observedOrder.length) + ' | ILM Central: Present at ' + leadStop.name;

        var maxShown = 6;
        observedOrder.slice(0, maxShown).forEach(function(stIdx, pos) {
          var st = STOPS[stIdx];
          if (!st) return;
          if (pos > 0) {
            var link = document.createElement('span');
            link.style.cssText = 'color:#38bdf8;font-weight:800;';
            link.textContent = '==';
            trackEl.appendChild(link);
          }
          var w = document.createElement('button');
          w.type = 'button';
          w.style.cssText = pos === 0
            ? 'background:#f59e0b;color:#111827;border:none;border-radius:6px;padding:3px 7px;font-weight:800;cursor:pointer;font-size:0.7rem;'
            : 'background:#1e293b;color:#e2e8f0;border:1px solid #38bdf8;border-radius:6px;padding:3px 7px;font-weight:600;cursor:pointer;font-size:0.7rem;';
          w.textContent = (pos === 0 ? 'LEAD: ' : 'Wagon ' + (pos + 1) + ': ') + st.name.split(',')[0];
          w.title = 'Click to observe ' + st.name + ' as Lead Wagon of the Praktan Express';
          w.addEventListener('click', function() {
            selectStop(stIdx, true);
            recordObservation(stIdx, true);
          });
          trackEl.appendChild(w);
        });

        if (observedOrder.length > maxShown) {
          var more = document.createElement('span');
          more.style.cssText = 'color:#94a3b8;font-weight:600;padding:0 4px;';
          more.textContent = '+' + (observedOrder.length - maxShown) + ' more wagons';
          trackEl.appendChild(more);
        }

        var guardLink = document.createElement('span');
        guardLink.style.cssText = 'color:#38bdf8;font-weight:800;';
        guardLink.textContent = '==';
        trackEl.appendChild(guardLink);

        var guard = document.createElement('span');
        guard.style.cssText = 'background:#7f1d1d;color:#fecaca;border:1px solid #f87171;border-radius:6px;padding:3px 7px;font-weight:700;font-size:0.69rem;';
        guard.textContent = 'Guard Wagon (Epistemic Brake) -> ILM Central';
        trackEl.appendChild(guard);
      }

      function recordObservation(stIdx, forceUncollapse) {
        if (isSuperposed && !forceUncollapse) return;
        isSuperposed = false;
        var pos = observedOrder.indexOf(stIdx);
        if (pos !== -1) observedOrder.splice(pos, 1);
        observedOrder.unshift(stIdx);
        renderTrain();
      }

      global.recordTumtumObservation = recordObservation;

      if (obsBtn) {
        obsBtn.addEventListener('click', function() {
          recordObservation(getCurrentIdx(), true);
        });
      }
      if (supBtn) {
        supBtn.addEventListener('click', function() {
          isSuperposed = true;
          observedOrder = [];
          renderTrain();
        });
      }

      recordObservation(getCurrentIdx() || 0, true);
      return { recordObservation: recordObservation };
    }
  };
})(window);
