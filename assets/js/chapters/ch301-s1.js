/* ch301-s1 widgets (Airway Tree theme).
   1. w-pattern  — pattern of lung involvement -> likely etiology and next step, built from
      Harrison's Table 301-1 and the etiology text.
   2. w-consensus — the international consensus radiologic + clinical definition of
      bronchiectasis: >=1 radiologic criterion AND >=2 clinical criteria. */
Site.ready(() => {
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  /* ------------------------------------------------------------------ widget 1 */
  const patternRoot = document.querySelector('#w-pattern .w-body');
  if (patternRoot) {
    patternRoot.innerHTML = `
      <div class="w-grid">
        <div>
          <p class="w-note" id="w-pat-label">Where is the bronchiectasis?</p>
          <div class="w-choices" role="group" aria-labelledby="w-pat-label">
            <button type="button" data-p="focal" aria-pressed="true">Focal</button>
            <button type="button" data-p="upper" aria-pressed="false">Upper lobes</button>
            <button type="button" data-p="mid" aria-pressed="false">Midlung</button>
            <button type="button" data-p="lower" aria-pressed="false">Lower lobes</button>
            <button type="button" data-p="central" aria-pressed="false">Central airways</button>
          </div>
          <p class="w-note">Patterns and workup come from Harrison’s Table 301-1 and the etiology text.</p>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-pat-name">Focal</div>
            <p class="w-note" id="w-pat-cause">Obstruction of the airway.</p>
          </div>
          <div class="w-feedback" id="w-pat-step" role="status">Chest imaging and bronchoscopy.</div>
        </div>
      </div>`;

    const data = {
      focal: {
        name: 'Focal',
        cause: 'Obstruction — extrinsic (compression by adjacent lymphadenopathy or a parenchymal tumor mass) or intrinsic (airway tumor, aspirated foreign body, scarred/stenotic airway, or bronchial atresia).',
        step: 'Chest imaging (x-ray and/or CT) and bronchoscopy to exclude a mass or foreign body.'
      },
      upper: {
        name: 'Upper lobes',
        cause: 'Cystic fibrosis (the most common cause of upper-lobe disease) and postradiation fibrosis, limited to the lung region inside the radiation port.',
        step: 'Exclude CF first — measure chloride levels in sweat and α1 antitrypsin levels.'
      },
      mid: {
        name: 'Midlung',
        cause: 'Nontuberculous mycobacteria, most commonly the Mycobacterium avium-intracellulare complex (MAC); congenital dyskinetic/immotile cilia syndrome.',
        step: 'Sputum stains and cultures for acid-fast bacilli and fungi; nasal or respiratory-tract brush/biopsy for ciliary dyskinesia.'
      },
      lower: {
        name: 'Lower lobes',
        cause: 'Chronic recurrent aspiration (e.g., esophageal motility disorder in scleroderma), end-stage fibrotic lung disease (traction bronchiectasis from IPF), or recurrent immunodeficiency-associated infection (e.g., hypogammaglobulinemia).',
        step: 'Test swallowing and neuromuscular strength; measure immunoglobulins and test for HIV; image for fibrosis.'
      },
      central: {
        name: 'Central airways',
        cause: 'ABPA, an immune-mediated reaction to Aspergillus; cartilage deficiency — tracheobronchomegaly (Mounier-Kuhn syndrome) and Williams-Campbell syndrome.',
        step: 'Work up ABPA (Aspergillus skin test/precipitins, serum IgE, eosinophils), especially with refractory asthma; consider immunodeficiency and genetic testing.'
      }
    };

    const name = patternRoot.querySelector('#w-pat-name');
    const cause = patternRoot.querySelector('#w-pat-cause');
    const step = patternRoot.querySelector('#w-pat-step');
    const buttons = patternRoot.querySelectorAll('.w-choices button');

    function paintPattern(key) {
      const d = data[key] || data.focal;
      name.textContent = d.name;
      cause.textContent = d.cause;
      step.className = 'w-feedback';
      step.textContent = 'Next step: ' + d.step;
    }

    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        paintPattern(b.dataset.p);
      });
    });
    paintPattern('focal');
  }

  /* ------------------------------------------------------------------ widget 2 */
  const dxRoot = document.querySelector('#w-consensus .w-body');
  if (dxRoot) {
    dxRoot.innerHTML = `
      <div class="w-grid">
        <div>
          <p class="w-note"><b>Radiologic criteria</b> — at least 1 of 4 on chest CT</p>
          <label class="w-check"><input type="checkbox" data-r> Inner-airway–artery diameter ratio ≥1.5</label>
          <label class="w-check"><input type="checkbox" data-r> Outer-airway–artery diameter ratio ≥1.5</label>
          <label class="w-check"><input type="checkbox" data-r> Lack of airway tapering</label>
          <label class="w-check"><input type="checkbox" data-r> Airways visible in the periphery</label>
          <p class="w-note"><b>Clinical syndrome</b> — at least 2 of 3</p>
          <label class="w-check"><input type="checkbox" data-c> Cough most days of the week</label>
          <label class="w-check"><input type="checkbox" data-c> Sputum production most days of the week</label>
          <label class="w-check"><input type="checkbox" data-c> History of exacerbations</label>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-dx-verdict">Not yet</div>
            <p class="w-note" id="w-dx-count">Radiologic 0 of 4 · clinical 0 of 3</p>
          </div>
          <div class="breath-meter" id="w-dx-meter" style="--v:0%"><i></i></div>
          <div class="breath-scale"><span>0</span><span>Clinical criteria met</span><span>3</span></div>
          <div class="w-feedback" id="w-dx-fb" role="status">Select the criteria present.</div>
        </div>
      </div>`;

    const rs = dxRoot.querySelectorAll('input[data-r]');
    const cs = dxRoot.querySelectorAll('input[data-c]');
    const verdict = dxRoot.querySelector('#w-dx-verdict');
    const count = dxRoot.querySelector('#w-dx-count');
    const meter = dxRoot.querySelector('#w-dx-meter');
    const fb = dxRoot.querySelector('#w-dx-fb');
    if (!verdict || !count || !meter || !fb) return;

    let touched = false;

    function updateDx() {
      let r = 0;
      let c = 0;
      rs.forEach((x) => { if (x.checked) r += 1; });
      cs.forEach((x) => { if (x.checked) c += 1; });
      count.textContent = `Radiologic ${r} of 4 · clinical ${c} of 3`;
      meter.style.setProperty('--v', Math.round((clamp(c, 0, 3) / 3) * 100) + '%');

      if (!touched) {
        verdict.textContent = 'Not yet';
        fb.className = 'w-feedback';
        fb.textContent = 'Select the criteria present.';
        return;
      }

      if (r >= 1 && c >= 2) {
        verdict.textContent = 'Meets criteria';
        fb.className = 'w-feedback ok';
        fb.textContent = 'At least 1 radiologic criterion and at least 2 clinical criteria are present — the consensus definition of bronchiectasis is met.';
      } else {
        verdict.textContent = 'Not met';
        fb.className = 'w-feedback no';
        const need = [];
        if (r < 1) need.push('at least 1 radiologic criterion');
        if (c < 2) need.push(`at least ${2 - c} more clinical ${2 - c === 1 ? 'criterion' : 'criteria'}`);
        fb.textContent = `Not yet: this patient needs ${need.join(' and ')}.`;
      }
    }

    [...rs, ...cs].forEach((x) => {
      x.addEventListener('change', () => { touched = true; updateDx(); });
    });
    updateDx();
  }
});
