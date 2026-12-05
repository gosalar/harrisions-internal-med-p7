/* ch307-s1 widgets: alveolar ventilation model, the Figure 307-2
   diagnostic walk-through and a blood-gas / bicarbonate interpreter.
   Every cut-off and formula is taken from Harrison's 22e Chap. 307. */
Site.ready(() => {
  /* ------------------------------------------------ alveolar ventilation */
  (() => {
    const root = document.querySelector('#w-ventilation .w-body');
    if (!root) return;

    root.innerHTML = `
      <div class="w-grid">
        <div>
          <div class="w-row">
            <label for="w-rr">Respiratory rate, breaths/min</label>
            <output id="w-rr-out" for="w-rr">12</output>
            <input id="w-rr" type="range" min="8" max="30" step="1" value="12">
          </div>
          <div class="w-row">
            <label for="w-vt">Tidal volume, mL</label>
            <output id="w-vt-out" for="w-vt">500</output>
            <input id="w-vt" type="range" min="300" max="800" step="10" value="500">
          </div>
          <div class="w-row">
            <label for="w-vd">Dead space fraction, %</label>
            <output id="w-vd-out" for="w-vd">30</output>
            <input id="w-vd" type="range" min="20" max="70" step="1" value="30">
          </div>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-va-out">4.2 L/min</div>
            <p class="w-note" id="w-mv-out">Minute ventilation: 6.0 L/min</p>
            <p class="w-note" id="w-co2-out">Estimated Paco₂: 40 mmHg</p>
          </div>
          <div class="breath-meter" id="w-breath" style="--v:53%"><i></i></div>
          <div class="breath-scale"><span>0</span><span>Alveolar ventilation, L/min</span><span>8</span></div>
          <div class="w-feedback ok" id="w-vent-fb">Alveolar ventilation is in the range that keeps Paco₂ between 37 and 43 mmHg.</div>
          <p class="w-note">Model of the book’s equation Paco₂ = (k)(V̇CO₂)/V̇A, with CO₂ production held constant. It is calibrated so that 4.2 L/min of alveolar ventilation corresponds to Paco₂ 40 mmHg; the absolute estimate is illustrative, the direction of change is the lesson.</p>
        </div>
      </div>`;

    const rr = root.querySelector('#w-rr');
    const vt = root.querySelector('#w-vt');
    const vd = root.querySelector('#w-vd');
    const rrOut = root.querySelector('#w-rr-out');
    const vtOut = root.querySelector('#w-vt-out');
    const vdOut = root.querySelector('#w-vd-out');
    const vaOut = root.querySelector('#w-va-out');
    const mvOut = root.querySelector('#w-mv-out');
    const co2Out = root.querySelector('#w-co2-out');
    const meter = root.querySelector('#w-breath');
    const fb = root.querySelector('#w-vent-fb');
    if (!rr || !vt || !vd || !vaOut || !meter || !fb) return;

    const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

    const update = () => {
      const rate = clamp(Number(rr.value) || 12, 8, 30);
      const tidal = clamp(Number(vt.value) || 500, 300, 800);
      const dead = clamp(Number(vd.value) || 30, 20, 70) / 100;
      const mv = (rate * tidal) / 1000;
      const va = Math.max(0.5, mv * (1 - dead));
      const pco2 = 168 / va;

      rrOut.value = String(Math.round(rate));
      vtOut.value = String(Math.round(tidal));
      vdOut.value = String(Math.round(dead * 100));
      vaOut.textContent = va.toFixed(1) + ' L/min';
      mvOut.textContent = 'Minute ventilation: ' + mv.toFixed(1) + ' L/min; dead space accounts for ' +
        (mv - va).toFixed(1) + ' L/min.';
      co2Out.textContent = 'Estimated Paco₂: ' + Math.round(pco2) + ' mmHg';
      meter.style.setProperty('--v', clamp((va / 8) * 100, 0, 100).toFixed(0) + '%');

      if (pco2 > 43) {
        fb.className = 'w-feedback no';
        fb.textContent = 'Estimated Paco₂ is above the normal 37–43 mmHg range: alveolar hypoventilation. If minute ventilation looks adequate, the excess dead space is the reason.';
      } else if (pco2 < 37) {
        fb.className = 'w-feedback';
        fb.textContent = 'Estimated Paco₂ is below the normal range: alveolar hyperventilation.';
      } else {
        fb.className = 'w-feedback ok';
        fb.textContent = 'Alveolar ventilation is in the range that keeps Paco₂ between 37 and 43 mmHg.';
      }
    };

    [rr, vt, vd].forEach((el) => el.addEventListener('input', update));
    update();
  })();

  /* ------------------------------------------------------ diagnostic walk */
  (() => {
    const root = document.querySelector('#w-diagnosis .w-body');
    if (!root) return;

    root.innerHTML = `
      <div class="w-grid">
        <div>
          <label class="w-note" for="w-scn">Choose a patient scenario</label>
          <select id="w-scn" class="w-select">
            <option value="obstructive">Hypercapnia with a low FEV₁/FVC in a smoker</option>
            <option value="restrictive">Hypercapnia with kyphoscoliosis and a restrictive pattern</option>
            <option value="sedative">Hypercapnia on chronic narcotics and sedatives, normal lungs</option>
            <option value="neuromuscular">Hypercapnia with limb weakness and reduced MIP</option>
            <option value="ohs">BMI 34 kg/m², snoring, AHI 45 events per h</option>
            <option value="cns">Normal lungs and muscles, brainstem stroke on MRI</option>
            <option value="primary">Normal lungs, normal MIP/MEP, normal A–a gradient, no cause found</option>
          </select>
          <p class="w-note">The algorithm asks its questions in order: history and examination, lung function and imaging, seated/supine pressures, BMI and polysomnography, then CNS imaging.</p>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-dx-out">Lung disease — obstructive</div>
            <p class="w-note" id="w-step-out">Step 2: pulmonary function testing, chest imaging</p>
          </div>
          <div class="w-feedback" id="w-dx-fb">Spirometry and imaging identify most lung and chest wall causes before the pump is investigated.</div>
        </div>
      </div>`;

    const select = root.querySelector('#w-scn');
    const dxOut = root.querySelector('#w-dx-out');
    const stepOut = root.querySelector('#w-step-out');
    const fb = root.querySelector('#w-dx-fb');
    if (!select || !dxOut || !stepOut || !fb) return;

    const data = {
      obstructive: {
        dx: 'Lung disease — obstructive',
        step: 'Step 2: pulmonary function testing, chest imaging',
        detail: 'A low FEV₁/FVC with hypercapnia points to obstructive lung disease such as COPD. Step 2 identifies it before the respiratory pump is investigated.'
      },
      restrictive: {
        dx: 'Chest wall disorder or restrictive lung disease',
        step: 'Step 2: pulmonary function testing, chest imaging',
        detail: 'Kyphoscoliosis raises the elastic load on the respiratory system. Spirometry and chest imaging place the problem in the chest wall or lung rather than the pump.'
      },
      sedative: {
        dx: 'Medication-related depressed respiratory drive',
        step: 'Step 1: detailed history, physical examination, including detailed medication history',
        detail: 'Sedating medications and chronic narcotic use are secondary causes of a blunted respiratory drive. They are found at Step 1, which is why the medication history comes first.'
      },
      neuromuscular: {
        dx: 'Neuromuscular disease',
        step: 'Step 3: pulmonary function testing (seated/supine) with MIP and MEP',
        detail: 'Weak limbs with reduced maximal inspiratory pressure point to the respiratory muscles or their nerve supply. Seated and supine pressures and vital capacity assess the pump.'
      },
      ohs: {
        dx: 'Obesity hypoventilation syndrome',
        step: 'Step 4: BMI ≥30 kg/m² in the absence of an alternative explanation; PSG to rule out OSA',
        detail: 'Obesity plus daytime hypoventilation meets the definition of OHS once other causes are excluded. Polysomnography identifies the OSA that accompanies almost 90% of cases.'
      },
      cns: {
        dx: 'CNS lesion',
        step: 'Step 5: CNS imaging',
        detail: 'Normal lungs and normal respiratory muscle strength with a structural brainstem lesion indicate a central drive disorder. Imaging of the pons and medulla looks for stroke, tumour or other structural disease.'
      },
      primary: {
        dx: 'Primary hypoventilation syndrome',
        step: 'After Step 5: diagnosis of exclusion',
        detail: 'Normal respiratory muscle strength, normal pulmonary function and a normal alveolar–arterial oxygen difference, with no secondary cause, support a primary respiratory drive disorder — a diagnosis of exclusion.'
      }
    };

    const update = () => {
      const item = data[select.value] || data.obstructive;
      dxOut.textContent = item.dx;
      stepOut.textContent = item.step;
      fb.className = 'w-feedback';
      fb.textContent = item.detail;
    };

    select.addEventListener('change', update);
    update();
  })();

  /* -------------------------------------------------- blood gas interpreter */
  (() => {
    const root = document.querySelector('#w-abg .w-body');
    if (!root) return;

    root.innerHTML = `
      <div class="w-grid">
        <div>
          <div class="w-row">
            <label for="w-pco2">Arterial Paco₂, mmHg</label>
            <output id="w-pco2-out" for="w-pco2">48</output>
            <input id="w-pco2" type="range" min="30" max="80" step="1" value="48">
          </div>
          <div class="w-row">
            <label for="w-hco3">Serum bicarbonate, mmol/L</label>
            <output id="w-hco3-out" for="w-hco3">32</output>
            <input id="w-hco3" type="range" min="12" max="45" step="1" value="32">
          </div>
          <p class="w-note" id="w-ph-label">pH on the arterial blood gas</p>
          <div class="w-choices" role="group" aria-labelledby="w-ph-label">
            <button type="button" data-ph="normal" aria-pressed="true">Normal pH</button>
            <button type="button" data-ph="low" aria-pressed="false">Low pH (acidemia)</button>
          </div>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-abg-out">Chronic alveolar hypoventilation</div>
            <p class="w-note" id="w-abg-detail">Paco₂ ≥45 mmHg with a normal pH and bicarbonate ≥27 mmol/L indicates chronic hypoventilation.</p>
          </div>
          <div class="w-feedback ok" id="w-abg-fb">Bicarbonate ≥27 mmol/L: measure Paco₂ to confirm the diagnosis.</div>
        </div>
      </div>`;

    const pco2 = root.querySelector('#w-pco2');
    const hco3 = root.querySelector('#w-hco3');
    const pco2Out = root.querySelector('#w-pco2-out');
    const hco3Out = root.querySelector('#w-hco3-out');
    const out = root.querySelector('#w-abg-out');
    const detail = root.querySelector('#w-abg-detail');
    const fb = root.querySelector('#w-abg-fb');
    const buttons = root.querySelectorAll('.w-choices button');
    if (!pco2 || !hco3 || !out || !detail || !fb || !buttons.length) return;

    const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
    let ph = 'normal';

    const update = () => {
      const p = clamp(Number(pco2.value) || 48, 30, 80);
      const b = clamp(Number(hco3.value) || 32, 12, 45);

      pco2Out.value = String(Math.round(p));
      hco3Out.value = String(Math.round(b));

      const highP = p >= 45;
      const highB = b >= 27;

      if (!highP) {
        out.textContent = 'Does not meet the hypoventilation threshold';
        detail.textContent = 'Paco₂ is below 45 mmHg, so the arterial blood gas does not meet the diagnostic threshold for hypoventilation.';
        fb.className = 'w-feedback no';
        fb.textContent = 'Hypoventilation requires a Paco₂ of 45 mmHg or more. A bicarbonate of 27 mmol/L or more is the screening clue that should prompt an arterial blood gas.';
      } else if (ph === 'low') {
        out.textContent = 'Respiratory acidosis with acidemia';
        detail.textContent = 'Paco₂ ≥45 mmHg with a low pH means metabolic compensation is incomplete: an acute rise in Paco₂, or an acute rise superimposed on chronic hypercapnia. The bicarbonate separates the two.';
        fb.className = 'w-feedback';
        fb.textContent = 'Acidemia does not exclude chronic hypoventilation — it means the bicarbonate has not fully compensated, as in an acute-on-chronic episode.';
      } else if (highB) {
        out.textContent = 'Chronic alveolar hypoventilation';
        detail.textContent = 'Paco₂ ≥45 mmHg with a normal pH and bicarbonate ≥27 mmol/L indicates chronic alveolar hypoventilation with metabolic compensation.';
        fb.className = 'w-feedback ok';
        fb.textContent = 'Bicarbonate ≥27 mmol/L with a high Paco₂ and normal pH: chronic hypoventilation with compensation.';
      } else {
        out.textContent = 'Hypoventilation with bicarbonate below 27 mmol/L';
        detail.textContent = 'Paco₂ ≥45 mmHg meets the threshold, but a bicarbonate below 27 mmol/L is discordant with established chronic hypoventilation when renal function is normal — the rise in Paco₂ is probably acute, or the sample timing is off.';
        fb.className = 'w-feedback no';
        fb.textContent = 'A bicarbonate <27 mmol/L with normal renal function makes established chronic hypoventilation unlikely; recheck the gas and the renal function.';
      }
    };

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        ph = btn.dataset.ph === 'low' ? 'low' : 'normal';
        buttons.forEach((other) => other.setAttribute('aria-pressed', other === btn ? 'true' : 'false'));
        update();
      });
    });
    [pco2, hco3].forEach((el) => el.addEventListener('input', update));
    update();
  })();

  /* ------------------------------------------------ ventilator mode match */
  (() => {
    const root = document.querySelector('#w-nippv .w-body');
    if (!root) return;

    root.innerHTML = `
      <div class="w-grid">
        <div>
          <label class="w-note" for="w-nippv-scn">Choose a patient</label>
          <select id="w-nippv-scn" class="w-select">
            <option value="persist">OHS + severe OSA; hypercapnia persists on CPAP</option>
            <option value="intolerant">OHS; CPAP not tolerated or obstruction at 20 cmH₂O</option>
            <option value="noosa">OHS without significant OSA, or acute decompensation</option>
            <option value="copd">Stable hypercapnic COPD; Paco₂ &gt;52, normal pH</option>
          </select>
          <p class="w-note">Choose the mode the book recommends next.</p>
          <div class="w-choices" role="group" aria-label="Ventilator mode">
            <button type="button" data-mode="cpap" aria-pressed="false">CPAP</button>
            <button type="button" data-mode="spont" aria-pressed="false">BiPAP without a backup rate</button>
            <button type="button" data-mode="st" aria-pressed="false">BiPAP ST or volume-assured</button>
            <button type="button" data-mode="hi" aria-pressed="false">High-intensity BiPAP with backup</button>
          </div>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-nippv-out">Choose a mode</div>
            <p class="w-note" id="w-nippv-target">The scenario sets the target.</p>
          </div>
          <div class="w-feedback" id="w-nippv-fb">Read the scenario, then pick one of the four modes.</div>
        </div>
      </div>`;

    const select = root.querySelector('#w-nippv-scn');
    const out = root.querySelector('#w-nippv-out');
    const target = root.querySelector('#w-nippv-target');
    const fb = root.querySelector('#w-nippv-fb');
    const buttons = root.querySelectorAll('.w-choices button');
    if (!select || !out || !target || !fb || !buttons.length) return;

    const labels = {
      cpap: 'CPAP', spont: 'BiPAP without a backup rate',
      st: 'BiPAP ST or volume-assured pressure support', hi: 'high-intensity BiPAP with a backup rate'
    };

    const data = {
      persist: {
        target: 'Hypercapnia persists on CPAP with objectively proven adherence',
        correct: 'st',
        ok: 'Hypercapnia that persists after several weeks of CPAP with objectively proven adherence is the trigger for NIPPV as BiPAP ST or volume-assured pressure support. CPAP and NIPPV both improve symptoms, Paco₂ and mortality in OHS with severe OSA, but persistent hypercapnia on CPAP decides the escalation.',
        wrong: {
          cpap: 'CPAP is the first-line pressure therapy in OHS with OSA, but this patient has already been adherent to it and remains hypercapnic.',
          spont: 'BiPAP without a backup rate is reserved for CPAP intolerance or obstructive events persisting at 20 cmH₂O; this patient needs the escalation used when hypercapnia persists.',
          hi: 'IPAP 24–28 cmH₂O with a backup rate is the high-intensity regimen for chronic hypercapnic COPD, not the OHS step described in the book.'
        }
      },
      intolerant: {
        target: 'CPAP not tolerated, or obstructive events at the maximum 20 cmH₂O',
        correct: 'spont',
        ok: 'BiPAP without a backup rate (spontaneous mode) should be reserved for patients who cannot tolerate high levels of CPAP support, or in whom obstructive respiratory events persist despite reaching the maximum CPAP pressure of 20 cmH₂O.',
        wrong: {
          cpap: 'The patient has already failed CPAP — either it is not tolerated or obstructive events persist at the maximum pressure of 20 cmH₂O.',
          st: 'BiPAP ST or volume-assured support is the step when hypercapnia persists after CPAP; the book reserves spontaneous BiPAP for the patient who cannot tolerate or is not controlled by CPAP.',
          hi: 'High-intensity BiPAP with IPAP 24–28 cmH₂O is the COPD regimen; it is not the mode the book specifies for CPAP intolerance in OHS.'
        }
      },
      noosa: {
        target: 'No significant OSA to treat, or acute decompensation',
        correct: 'st',
        ok: 'Patients with OHS who have no evidence of significant OSA are typically started on BiPAP ST or volume-assured pressure support, as are patients presenting with acute decompensated OHS.',
        wrong: {
          cpap: 'CPAP treats obstructive events. With no significant OSA to treat — or in acute decompensated OHS — the book starts BiPAP ST or volume-assured support instead.',
          spont: 'Spontaneous BiPAP has no backup rate. The book’s choice for OHS without significant OSA, and for acute decompensated OHS, is BiPAP ST or volume-assured support.',
          hi: 'IPAP 24–28 cmH₂O with a backup rate is the high-intensity regimen for chronic hypercapnic COPD, not the initial mode for OHS without OSA.'
        }
      },
      copd: {
        target: 'Stable, Paco₂ >52 mmHg, normal pH',
        correct: 'hi',
        ok: 'High-intensity BiPAP with a backup rate, inspiratory positive airway pressure 24–28 cmH₂O, aims to reduce Paco₂ below 48 mmHg or by more than 20% from baseline. Compared with standard of care (home oxygen) it was associated with improved 1-year mortality and improved physiologic and quality-of-life parameters.',
        wrong: {
          cpap: 'CPAP is not the home treatment described for chronic hypercapnic COPD; the trial regimen was high-intensity BiPAP with a backup rate against home oxygen.',
          spont: 'BiPAP without a backup rate does not provide the high-intensity, backup-rate regimen the book specifies for stable chronic hypercapnic COPD.',
          st: 'BiPAP ST or volume-assured support is the OHS escalation. For stable chronic hypercapnic COPD the book specifies high-intensity BiPAP, IPAP 24–28 cmH₂O, with a backup rate.'
        }
      }
    };

    const reset = () => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      out.textContent = 'Choose a mode';
      target.textContent = data[select.value].target;
      fb.className = 'w-feedback';
      fb.textContent = 'Read the scenario, then pick one of the four modes.';
    };

    const choose = (btn) => {
      const item = data[select.value] || data.persist;
      const mode = btn.dataset.mode;
      buttons.forEach((other) => other.setAttribute('aria-pressed', other === btn ? 'true' : 'false'));
      target.textContent = item.target;
      if (mode === item.correct) {
        out.textContent = 'Correct: ' + labels[mode];
        fb.className = 'w-feedback ok';
        fb.textContent = item.ok;
      } else {
        out.textContent = 'Not the book’s step here';
        fb.className = 'w-feedback no';
        fb.textContent = item.wrong[mode] || item.ok;
      }
    };

    buttons.forEach((btn) => btn.addEventListener('click', () => choose(btn)));
    select.addEventListener('change', reset);
    reset();
  })();
});
