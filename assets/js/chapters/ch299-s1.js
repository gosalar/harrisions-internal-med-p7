/* ch299-s1 widgets — Airway Tree theme.
   Widget 1 counts the six predictors of the HP Study Group's clinical prediction rule
   (book: Chap. 299, "Clinical Prediction Rule").
   Widget 2 applies the book's prednisone regimen: 0.5–1 mg/kg ideal body weight per day,
   not to exceed 60 mg/d or alternative glucocorticoid equivalent. */
Site.ready(() => {
  /* ---- Six predictors of HP ---- */
  const predRoot = document.querySelector('#w-hp-predictors .w-body');
  if (predRoot) {
    const boxes = Array.from(predRoot.querySelectorAll('input[type="checkbox"]'));
    const countOut = predRoot.querySelector('#pred-count');
    const strongest = predRoot.querySelector('#pred-strongest');
    const fb = predRoot.querySelector('#pred-fb');
    const dots = Array.from(predRoot.querySelectorAll('#pred-alv i'));
    const exposure = predRoot.querySelector('#pred-exposure');

    const updatePred = () => {
      let n = 0;
      boxes.forEach((b) => { if (b.checked) n += 1; });
      if (countOut) countOut.textContent = n + ' of 6';
      dots.forEach((d, i) => d.classList.toggle('on', i < n));
      const hasExposure = !!(exposure && exposure.checked);
      if (strongest) {
        strongest.textContent = hasExposure
          ? 'Exposure present — the strongest single predictor.'
          : 'No exposure recorded — the strongest predictor is missing.';
      }
      if (!fb) return;
      if (n === 0) {
        fb.className = 'w-feedback no';
        fb.textContent = 'No predictors present. HP is unlikely on this rule, but the exposure history is still the key question.';
      } else if (!hasExposure) {
        fb.className = 'w-feedback no';
        fb.textContent = 'Exposure to a known antigen is the strongest predictor. Without it, this rule cannot support a diagnosis of HP.';
      } else if (n >= 4) {
        fb.className = 'w-feedback ok';
        fb.textContent = 'A high feature count with exposure supports the diagnosis. Pursue HRCT, PFTs, serum precipitins and BAL — the rule is not itself diagnostic.';
      } else {
        fb.className = 'w-feedback';
        fb.textContent = 'Some features are present. The rule supports HP but does not confirm it; build the diagnosis on the exposure history and the immunologic and physiologic workup.';
      }
    };

    boxes.forEach((b) => b.addEventListener('change', updatePred));
    updatePred();
  }

  /* ---- Prednisone dose ---- */
  const doseRoot = document.querySelector('#w-prednisone .w-body');
  if (doseRoot) {
    const ibw = doseRoot.querySelector('#w-ibw');
    const ibwOut = doseRoot.querySelector('#w-ibw-out');
    const doseOut = doseRoot.querySelector('#w-dose-out');
    const doseNote = doseRoot.querySelector('#w-dose-note');
    const meter = doseRoot.querySelector('#w-dose-meter');
    const fb = doseRoot.querySelector('#w-dose-fb');
    if (ibw && ibwOut && doseOut && meter) {
      const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
      const fmt = (n) => String(Math.round(n));
      const updateDose = () => {
        const kg = clamp(Math.round(Number(ibw.value) || 0), 30, 120);
        ibwOut.textContent = fmt(kg) + ' kg';
        const low = Math.min(0.5 * kg, 60);
        const high = Math.min(kg, 60);
        doseOut.textContent = fmt(low) === fmt(high)
          ? fmt(low) + ' mg/d'
          : fmt(low) + '–' + fmt(high) + ' mg/d';
        meter.style.setProperty('--v', Math.round((high / 60) * 100) + '%');
        if (doseNote) {
          doseNote.textContent = 'Prednisone, 0.5–1 mg/kg ideal body weight per day (ceiling 60 mg/d).';
        }
        if (fb) {
          if (kg > 60) {
            fb.className = 'w-feedback';
            fb.textContent = 'At ' + fmt(kg) + ' kg, 1 mg/kg would exceed 60 mg/d, so the dose is capped at 60 mg/d (or the equivalent of another glucocorticoid).';
          } else if (kg === 60) {
            fb.className = 'w-feedback';
            fb.textContent = 'At 60 kg, 1 mg/kg is exactly the 60 mg/d ceiling; the 0.5 mg/kg dose is 30 mg/d. Give for 1–2 weeks, then taper over 2–6 weeks.';
          } else {
            fb.className = 'w-feedback';
            fb.textContent = 'At ' + fmt(kg) + ' kg, 0.5–1 mg/kg gives ' + fmt(low) + '–' + fmt(high) + ' mg/d. Give for 1–2 weeks, then taper over 2–6 weeks.';
          }
        }
      };
      ibw.addEventListener('input', updateDose);
      updateDose();
    }
  }
});
