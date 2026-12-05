/* ch296-s1 widgets — Airway Tree theme.
   1. Alveolar gas equation calculator: PAO2 = FIO2 x (Pbar - 47) - PaCO2/R
      (Harrison's 22e, Chap. 296; PH2O = 47 mmHg at 37 C).
   2. Pulmonary function pattern classifier using the values of Figure 296-6. */
Site.ready(() => {

  /* ------------------------------------------------------------------ widget 1 */
  const aRoot = document.querySelector('#w-alveolar .w-body');
  if (aRoot) {
    aRoot.innerHTML = `
      <div class="w-grid">
        <div>
          <div class="w-row">
            <label for="w-fio2">FIO<sub>2</sub></label>
            <output id="w-fio2-out" for="w-fio2">0.21</output>
            <input id="w-fio2" type="range" min="21" max="100" step="1" value="21">
          </div>
          <div class="w-row">
            <label for="w-pbar">Barometric pressure, mmHg</label>
            <output id="w-pbar-out" for="w-pbar">760</output>
            <input id="w-pbar" type="range" min="450" max="770" step="1" value="760">
          </div>
          <div class="w-row">
            <label for="w-paco2">PaCO<sub>2</sub>, mmHg</label>
            <output id="w-paco2-out" for="w-paco2">40</output>
            <input id="w-paco2" type="range" min="20" max="80" step="1" value="40">
          </div>
          <div class="w-row">
            <label for="w-rq">Respiratory quotient R</label>
            <output id="w-rq-out" for="w-rq">0.85</output>
            <input id="w-rq" type="range" min="70" max="100" step="1" value="85">
          </div>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-pao2">102.7 mmHg</div>
            <p class="w-note" id="w-pao2-sub">Alveolar oxygen tension (PAO<sub>2</sub>).</p>
          </div>
          <div class="breath-meter" id="w-pao2-meter" style="--v:68%"><i></i></div>
          <div class="breath-scale"><span>0</span><span>PAO<sub>2</sub>, mmHg</span><span>150</span></div>
          <div class="w-feedback" id="w-pao2-fb" aria-live="polite">Normal alveolar ventilation at this barometric pressure.</div>
        </div>
      </div>`;

    const fio2 = aRoot.querySelector('#w-fio2');
    const pbar = aRoot.querySelector('#w-pbar');
    const paco2 = aRoot.querySelector('#w-paco2');
    const rq = aRoot.querySelector('#w-rq');
    const fio2Out = aRoot.querySelector('#w-fio2-out');
    const pbarOut = aRoot.querySelector('#w-pbar-out');
    const paco2Out = aRoot.querySelector('#w-paco2-out');
    const rqOut = aRoot.querySelector('#w-rq-out');
    const pao2El = aRoot.querySelector('#w-pao2');
    const sub = aRoot.querySelector('#w-pao2-sub');
    const meter = aRoot.querySelector('#w-pao2-meter');
    const fb = aRoot.querySelector('#w-pao2-fb');

    const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

    function update() {
      const f = clamp(Number(fio2.value) || 21, 21, 100) / 100;
      const pb = clamp(Number(pbar.value) || 760, 450, 770);
      const pc = clamp(Number(paco2.value) || 40, 20, 80);
      const r = clamp(Number(rq.value) || 85, 70, 100) / 100;

      const pao2 = f * (pb - 47) - pc / r;
      const shown = Math.max(0, pao2);

      fio2Out.textContent = f.toFixed(2);
      pbarOut.textContent = String(Math.round(pb));
      paco2Out.textContent = String(Math.round(pc));
      rqOut.textContent = r.toFixed(2);
      pao2El.textContent = shown.toFixed(1) + ' mmHg';
      sub.textContent = 'Alveolar oxygen tension (PAO₂) at ' + Math.round(pb) + ' mmHg.';
      meter.style.setProperty('--v', clamp(Math.round((shown / 150) * 100), 0, 100) + '%');

      let cls = 'w-feedback';
      let msg;
      if (pc > 40) {
        cls = 'w-feedback no';
        msg = 'Alveolar hypoventilation (PaCO₂ above 40 mmHg) lowers PAO₂. At sea level on room air this alone rarely causes severe hypoxaemia; it matters much more as barometric pressure falls.';
      } else if (pc < 40) {
        cls = 'w-feedback ok';
        msg = 'Alveolar hyperventilation (PaCO₂ below 40 mmHg) raises PAO₂ for a given FIO₂ and barometric pressure.';
      } else if (pb < 550) {
        cls = 'w-feedback';
        msg = 'Normal alveolar ventilation, but the low barometric pressure of altitude has cut the inspired oxygen term. Hypoventilation now causes hypoxaemia far more readily.';
      } else {
        msg = 'Normal alveolar ventilation at this barometric pressure.';
      }
      fb.className = cls;
      fb.textContent = msg;
    }

    [fio2, pbar, paco2, rq].forEach((el) => el.addEventListener('input', update));
    update();
  }

  /* ------------------------------------------------------------------ widget 2 */
  const pRoot = document.querySelector('#w-pft .w-body');
  if (pRoot) {
    const cases = [
      {
        name: 'Idiopathic pulmonary fibrosis',
        key: 'recoil',
        values: [
          ['TLC', 60, '60%'], ['FRC', 60, '60%'], ['RV', 60, '60%'],
          ['FVC', 60, '60%'], ['FEV1', 75, '75%'], ['Raw', 1.0, '1.0'],
          ['DlCO', 60, '60%']
        ],
        why: 'Every volume is reduced in proportion, flows are high for the lung volume, Raw is normal and DlCO is low — restriction from increased elastic recoil.'
      },
      {
        name: 'Moderate obesity',
        key: 'chest',
        values: [
          ['TLC', 95, '95%'], ['FRC', 65, '65%'], ['RV', 100, '100%'],
          ['FVC', 92, '92%'], ['FEV1', 92, '92%'], ['Raw', 1.0, '1.0'],
          ['DlCO', 95, '95%']
        ],
        why: 'FRC falls while TLC and RV stay near normal, with normal flows and normal Raw — restriction from a chest wall abnormality.'
      },
      {
        name: 'Myasthenia gravis',
        key: 'muscle',
        values: [
          ['TLC', 75, '75%'], ['FRC', 100, '100%'], ['RV', 120, '120%'],
          ['FVC', 60, '60%'], ['FEV1', 60, '60%'], ['Raw', 1.0, '1.0'],
          ['DlCO', 80, '80%']
        ],
        why: 'FRC is normal, TLC low and RV high; FVC and FEV1 are reduced as bystanders while Raw and DlCO are normal — restriction from respiratory muscle weakness.'
      },
      {
        name: 'Acute asthma',
        key: 'airway',
        values: [
          ['TLC', 100, '100%'], ['FRC', 104, '104%'], ['RV', 120, '120%'],
          ['FVC', 90, '90%'], ['FEV1', 75, '35% pre / 75% post'], ['Raw', 2.5, '2.5'],
          ['DlCO', 120, '120%']
        ],
        why: 'Normal TLC with a dynamically elevated FRC, raised RV, elevated Raw and normal-or-high DlCO — obstruction from decreased airway diameter.'
      },
      {
        name: 'Severe emphysema',
        key: 'emphysema',
        values: [
          ['TLC', 130, '130%'], ['FRC', 220, '220%'], ['RV', 310, '310%'],
          ['FVC', 60, '60%'], ['FEV1', 38, '35% pre / 38% post'], ['Raw', 1.5, '1.5'],
          ['DlCO', 40, '40%']
        ],
        why: 'TLC, FRC and RV are all elevated, FEV1 is markedly reduced, Raw is normal-to-low and DlCO is low — obstruction from decreased elastic recoil.'
      }
    ];

    const options = [
      ['recoil', 'Restriction — increased elastic recoil'],
      ['chest', 'Restriction — chest wall abnormality'],
      ['muscle', 'Restriction — respiratory muscle weakness'],
      ['airway', 'Obstruction — decreased airway diameter'],
      ['emphysema', 'Obstruction — decreased elastic recoil']
    ];

    pRoot.innerHTML = `
      <div class="w-grid">
        <div>
          <p class="w-note" id="w-pft-count">Case 1 of 5. Values are percent predicted except Raw (cmH<sub>2</sub>O/L/s).</p>
          <div class="hbars" id="w-pft-bars"></div>
          <div class="w-choices" id="w-pft-choices" role="group" aria-label="Which pattern do these values represent?">
            ${options.map(([key, label]) => `<button type="button" data-p="${key}" aria-pressed="false">${label}</button>`).join('')}
          </div>
          <button type="button" class="btn" id="w-pft-next">Next case</button>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-pft-out">Which pattern?</div>
            <p class="w-note">Start at the volumes, then look at Raw and DlCO.</p>
          </div>
          <div class="w-feedback" id="w-pft-fb" aria-live="polite">Choose the pattern that best fits the seven values.</div>
        </div>
      </div>`;

    const bars = pRoot.querySelector('#w-pft-bars');
    const choices = pRoot.querySelector('#w-pft-choices');
    const nextBtn = pRoot.querySelector('#w-pft-next');
    const out = pRoot.querySelector('#w-pft-out');
    const fb = pRoot.querySelector('#w-pft-fb');
    const count = pRoot.querySelector('#w-pft-count');
    const buttons = choices ? choices.querySelectorAll('button') : [];
    let current = 0;
    let answered = false;

    const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

    function drawBars(c) {
      bars.innerHTML = c.values.map(([label, num, text]) => {
        let pct;
        if (label === 'Raw') pct = clamp((num / 3) * 100, 0, 100);
        else pct = clamp(num, 0, 100);
        return `<div class="hbar"><span class="lab">${label}</span><span class="track">` +
          `<span class="fill" style="--v:${Math.round(pct)}%"></span>` +
          `<span class="val">${text}</span></span></div>`;
      }).join('');
    }

    function loadCase(i) {
      current = ((i % cases.length) + cases.length) % cases.length;
      answered = false;
      drawBars(cases[current]);
      if (count) count.innerHTML = 'Case ' + (current + 1) + ' of ' + cases.length +
        '. Values are percent predicted except Raw (cmH<sub>2</sub>O/L/s).';
      if (out) out.textContent = 'Which pattern?';
      fb.className = 'w-feedback';
      fb.textContent = 'Choose the pattern that best fits the seven values.';
      buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
    }

    function choose(b) {
      if (answered) return;
      answered = true;
      const pick = b.dataset.p;
      const correct = cases[current].key;
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      if (pick === correct) {
        out.textContent = 'Correct';
        fb.className = 'w-feedback ok';
        fb.textContent = 'Yes — ' + cases[current].name + '. ' + cases[current].why;
      } else {
        out.textContent = 'Not this pattern';
        fb.className = 'w-feedback no';
        fb.textContent = 'These values fit ' + cases[current].name + '. ' + cases[current].why +
          ' Use the volumes first: TLC is low in restriction and high in emphysema.';
      }
    }

    buttons.forEach((b) => b.addEventListener('click', () => choose(b)));
    if (nextBtn) nextBtn.addEventListener('click', () => loadCase(current + 1));
    loadCase(0);
  }

  /* ------------------------------------------------------------------ widget 3 */
  const vRoot = document.querySelector('#w-vent .w-body');
  if (vRoot) {
    vRoot.innerHTML = `
      <div class="w-grid">
        <div>
          <div class="w-row">
            <label for="w-vt">Tidal volume VT, mL</label>
            <output id="w-vt-out" for="w-vt">500</output>
            <input id="w-vt" type="range" min="150" max="1000" step="10" value="500">
          </div>
          <div class="w-row">
            <label for="w-rr">Respiratory rate RR, breaths/min</label>
            <output id="w-rr-out" for="w-rr">12</output>
            <input id="w-rr" type="range" min="6" max="40" step="1" value="12">
          </div>
          <div class="w-row">
            <label for="w-vd">Dead-space volume VD, mL</label>
            <output id="w-vd-out" for="w-vd">150</output>
            <input id="w-vd" type="range" min="50" max="300" step="10" value="150">
          </div>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-va">4.2 L/min</div>
            <p class="w-note">Alveolar ventilation (V̇<sub>A</sub>)</p>
          </div>
          <div class="breath-meter" id="w-va-meter" style="--v:70%"><i></i></div>
          <div class="breath-scale"><span>0</span><span>V̇<sub>A</sub> as share of V̇<sub>E</sub></span><span>100%</span></div>
          <p class="w-note" id="w-vent-sub">V̇<sub>E</sub> 6.0 and V̇<sub>D</sub> 1.8 L/min</p>
          <div class="w-feedback" id="w-vent-fb" aria-live="polite"></div>
        </div>
      </div>`;

    const vt = vRoot.querySelector('#w-vt');
    const rr = vRoot.querySelector('#w-rr');
    const vd = vRoot.querySelector('#w-vd');
    const vtOut = vRoot.querySelector('#w-vt-out');
    const rrOut = vRoot.querySelector('#w-rr-out');
    const vdOut = vRoot.querySelector('#w-vd-out');
    const vaEl = vRoot.querySelector('#w-va');
    const sub = vRoot.querySelector('#w-vent-sub');
    const meter = vRoot.querySelector('#w-va-meter');
    const fb = vRoot.querySelector('#w-vent-fb');

    const clampN = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

    function updateVent() {
      const tidal = clampN(Number(vt.value) || 500, 150, 1000);
      const rate = clampN(Number(rr.value) || 12, 6, 40);
      const dead = clampN(Number(vd.value) || 150, 50, 300);

      const minute = (tidal * rate) / 1000;
      const deadMin = (dead * rate) / 1000;
      const alveolar = Math.max(0, ((tidal - dead) * rate) / 1000);
      const share = minute > 0 ? clampN(Math.round((alveolar / minute) * 100), 0, 100) : 0;

      vtOut.textContent = String(Math.round(tidal));
      rrOut.textContent = String(Math.round(rate));
      vdOut.textContent = String(Math.round(dead));
      vaEl.textContent = alveolar.toFixed(1) + ' L/min';
      sub.innerHTML = 'V̇<sub>E</sub> ' + minute.toFixed(1) + ' and V̇<sub>D</sub> ' +
        deadMin.toFixed(1) + ' L/min';
      meter.style.setProperty('--v', share + '%');

      if (tidal <= dead) {
        fb.className = 'w-feedback no';
        fb.textContent = 'Tidal volume is at or below dead space, so no fresh gas reaches the alveoli — the book’s point about quiet breathing with VT smaller than VD.';
      } else if (share < 50) {
        fb.className = 'w-feedback';
        fb.textContent = 'Dead-space ventilation is taking more than half of each breath. Only the part of VT above VD freshens alveolar gas.';
      } else {
        fb.className = 'w-feedback ok';
        fb.textContent = 'Alveolar ventilation is minute ventilation minus dead-space ventilation: the part of each tidal breath above VD.';
      }
    }

    [vt, rr, vd].forEach((el) => el.addEventListener('input', updateVent));
    updateVent();
  }
});
