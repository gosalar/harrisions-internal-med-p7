/* ch303-s2 widgets: GOLD severity grader, GOLD A/B/E treatment selector,
   NIPPV decision aid. Every threshold and recommendation comes from
   Harrison's 22e Chap. 303 (Table 303-1, Figures 303-5 and 303-6, treatment text). */
Site.ready(() => {
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  /* ---------------------------------------------------------------- GOLD severity */
  (() => {
    const root = document.querySelector('#w-gold .w-body');
    if (!root) return;
    const fev = root.querySelector('#w-g-fev');
    const fevOut = root.querySelector('#w-g-fev-out');
    const head = root.querySelector('#w-g-head');
    const body = root.querySelector('#w-g-body');
    const meter = root.querySelector('#w-g-meter');
    const dots = root.querySelectorAll('#w-g-dots i');
    const fb = root.querySelector('#w-g-fb');
    const buttons = root.querySelectorAll('.w-choices button');
    if (!fev || !fevOut || !head || !body || !meter || !fb || !buttons.length) return;

    let obstructed = true;

    const setDots = (n) => {
      dots.forEach((d, i) => {
        d.classList.toggle('on', i < n);
      });
    };

    const update = () => {
      const f = clamp(Math.round(Number(fev.value) || 0), 15, 120);
      fevOut.textContent = f + '%';
      meter.style.setProperty('--v', Math.round((f / 120) * 100) + '%');

      if (!obstructed) {
        head.textContent = 'No airflow obstruction';
        body.textContent = 'FEV1/FVC ≥0.7: the GOLD criteria for airflow obstruction are not met, so a GOLD grade cannot be assigned.';
        fb.className = 'w-feedback';
        fb.textContent = 'GOLD grading applies only when the post-bronchodilator FEV1/FVC is below 0.7.';
        setDots(0);
        return;
      }

      let grade;
      if (f >= 80) {
        grade = 'GOLD 1 · Mild';
        body.textContent = 'FEV1/FVC <0.7 and FEV1 ≥80% predicted.';
      } else if (f >= 50) {
        grade = 'GOLD 2 · Moderate';
        body.textContent = 'FEV1/FVC <0.7 and FEV1 ≥50% but <80% predicted.';
      } else if (f >= 30) {
        grade = 'GOLD 3 · Severe';
        body.textContent = 'FEV1/FVC <0.7 and FEV1 ≥30% but <50% predicted.';
      } else {
        grade = 'GOLD 4 · Very severe';
        body.textContent = 'FEV1/FVC <0.7 and FEV1 <30% predicted.';
      }
      head.textContent = grade;
      setDots(grade === 'GOLD 1 · Mild' ? 1 : grade === 'GOLD 2 · Moderate' ? 2 : grade === 'GOLD 3 · Severe' ? 3 : 4);
      fb.className = 'w-feedback';
      fb.textContent = 'GOLD grades severity from FEV1 % predicted; the ATS/ERS alternative uses z-scores (Table 303-1).';
    };

    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        obstructed = b.dataset.obstructed === 'yes';
        update();
      });
    });
    fev.addEventListener('input', update);
    update();
  })();

  /* ---------------------------------------------------------------- GOLD A/B/E */
  (() => {
    const root = document.querySelector('#w-abe .w-body');
    if (!root) return;
    const sym = root.querySelector('#w-abe-sym');
    const exac = root.querySelector('#w-abe-exac');
    const eos = root.querySelector('#w-abe-eos');
    const eosOut = root.querySelector('#w-abe-eos-out');
    const head = root.querySelector('#w-abe-head');
    const therapy = root.querySelector('#w-abe-therapy');
    const fb = root.querySelector('#w-abe-fb');
    if (!sym || !exac || !eos || !eosOut || !head || !therapy || !fb) return;

    const update = () => {
      const e = clamp(Math.round(Number(eos.value) || 0), 0, 600);
      eosOut.textContent = String(e);
      const highRisk = exac.value === 'high';
      const highSymptoms = sym.value === 'high';

      if (highRisk) {
        head.textContent = 'Group E';
        therapy.textContent = e >= 300
          ? 'Initial therapy: LABA + LAMA, with ICS considered (LABA + LAMA + ICS) because blood eosinophils are ≥300 cells/µL.'
          : 'Initial therapy: LABA + LAMA; consider LABA + LAMA + ICS if blood eosinophils are ≥300 cells/µL.';
        fb.className = 'w-feedback ok';
        fb.textContent = 'High exacerbation risk: group E. Dual bronchodilation is first-line; ICS is guided by the eosinophil count.';
      } else if (highSymptoms) {
        head.textContent = 'Group B';
        therapy.textContent = 'Initial therapy: LABA + LAMA.';
        fb.className = 'w-feedback ok';
        fb.textContent = 'Low exacerbation risk but more symptoms (mMRC ≥2 or CAT ≥10): group B, treated with dual bronchodilation.';
      } else {
        head.textContent = 'Group A';
        therapy.textContent = 'Initial therapy: a bronchodilator.';
        fb.className = 'w-feedback ok';
        fb.textContent = 'Low symptoms and low exacerbation risk: group A, a bronchodilator is sufficient initial therapy.';
      }
    };

    sym.addEventListener('change', update);
    exac.addEventListener('change', update);
    eos.addEventListener('input', update);
    update();
  })();

  /* ---------------------------------------------------------------- NIPPV */
  (() => {
    const root = document.querySelector('#w-nippv .w-body');
    if (!root) return;
    const ph = root.querySelector('#w-n-ph');
    const paco2 = root.querySelector('#w-n-paco2');
    const phOut = root.querySelector('#w-n-ph-out');
    const paco2Out = root.querySelector('#w-n-paco2-out');
    const head = root.querySelector('#w-n-head');
    const body = root.querySelector('#w-n-body');
    const fb = root.querySelector('#w-n-fb');
    const checks = root.querySelectorAll('input[type="checkbox"]');
    if (!ph || !paco2 || !phOut || !paco2Out || !head || !body || !fb) return;

    const update = () => {
      const p = clamp(Number(ph.value) || 7, 7, 7.5);
      const c = clamp(Math.round(Number(paco2.value) || 0), 30, 90);
      phOut.textContent = p.toFixed(2);
      paco2Out.textContent = c + ' mmHg';

      let contraindication = false;
      checks.forEach((chk) => { if (chk.checked) contraindication = true; });

      const indicated = c > 45 && p <= 7.35;

      if (indicated && !contraindication) {
        head.textContent = 'Start NIPPV';
        body.textContent = 'Acute respiratory acidosis: Paco2 >45 mmHg and pH ≤7.35.';
        fb.className = 'w-feedback ok';
        fb.textContent = 'Criteria met with no contraindication: NIPPV reduces mortality, intubation, complications and length of stay.';
      } else if (indicated && contraindication) {
        head.textContent = 'NIPPV contraindicated';
        body.textContent = 'The blood gas meets NIPPV criteria, but a listed contraindication is present.';
        fb.className = 'w-feedback no';
        fb.textContent = 'Consider invasive mechanical ventilation and treat reversible causes. NIPPV contraindications include cardiovascular instability, impaired mental status, inability to cooperate, copious secretions and craniofacial problems precluding a mask.';
      } else {
        head.textContent = 'NIPPV criteria not met';
        body.textContent = 'NIPPV is indicated for acute respiratory acidosis with Paco2 >45 mmHg and pH ≤7.35.';
        fb.className = 'w-feedback';
        fb.textContent = 'Treat the exacerbation with bronchodilators, controlled oxygen and steroids, and reassess the blood gas if the patient deteriorates.';
      }
    };

    ph.addEventListener('input', update);
    paco2.addEventListener('input', update);
    checks.forEach((chk) => chk.addEventListener('change', update));
    update();
  })();
});
