/* Sample page widget: a post-bronchodilator spirometry reader (Airway Tree theme).
   The numbers follow the reversible-airflow rule used in Harrison's Chaps. 296 and 298:
   obstruction = FEV1/FVC < 0.70; response = FEV1 rise >= 12% AND >= 200 mL. */
Site.ready(() => {
  const root = document.querySelector('#w-spirometry .w-body');
  if (!root) return;

  root.innerHTML = `
    <div class="w-grid">
      <div>
        <div class="w-row">
          <label for="w-fev1">FEV1, % predicted</label>
          <output id="w-fev1-out" for="w-fev1">76%</output>
          <input id="w-fev1" type="range" min="20" max="130" step="1" value="76">
        </div>
        <div class="w-row">
          <label for="w-ratio">FEV1/FVC (%)</label>
          <output id="w-ratio-out" for="w-ratio">62%</output>
          <input id="w-ratio" type="range" min="40" max="100" step="1" value="62">
        </div>
        <p class="w-note" id="w-bd-label">Post-bronchodilator change in FEV1</p>
        <div class="w-choices" role="group" aria-labelledby="w-bd-label">
          <button type="button" data-bd="none" aria-pressed="true">No meaningful change</button>
          <button type="button" data-bd="full" aria-pressed="false">≥12% and ≥200 mL</button>
          <button type="button" data-bd="partial" aria-pressed="false">≥12% but &lt;200 mL</button>
        </div>
      </div>
      <div>
        <div class="w-out">
          <div class="w-big" id="w-pattern">Obstruction</div>
          <p class="w-note" id="w-severity">Moderate obstruction by FEV1 (50–79% predicted).</p>
          <div class="alveoli" id="w-alv" aria-hidden="true"><i class="on"></i><i class="on"></i><i></i><i></i></div>
        </div>
        <div class="breath-meter" id="w-meter" style="--v:58%"><i></i></div>
        <div class="breath-scale"><span>0</span><span>FEV1, % predicted</span><span>130</span></div>
        <div class="w-feedback" id="w-fb">No reversibility shown. Asthma is still possible between episodes — confirm variability another way.</div>
      </div>
    </div>`;

  const fev1 = root.querySelector('#w-fev1');
  const ratio = root.querySelector('#w-ratio');
  const fev1Out = root.querySelector('#w-fev1-out');
  const ratioOut = root.querySelector('#w-ratio-out');
  const pattern = root.querySelector('#w-pattern');
  const severity = root.querySelector('#w-severity');
  const meter = root.querySelector('#w-meter');
  const fb = root.querySelector('#w-fb');
  const alv = root.querySelectorAll('#w-alv i');
  const bdButtons = root.querySelectorAll('.w-choices button');
  if (!fev1 || !ratio || !pattern || !severity || !meter || !fb) return;

  let bd = 'none';
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  function paintAlveoli(n) {
    alv.forEach((dot, i) => dot.classList.toggle('on', i < n));
  }

  function update() {
    const f = clamp(Math.round(Number(fev1.value) || 0), 20, 130);
    const r = clamp(Math.round(Number(ratio.value) || 0), 40, 100) / 100;
    fev1Out.textContent = f + '%';
    ratioOut.textContent = Math.round(r * 100) + '%';
    meter.style.setProperty('--v', Math.round((f / 130) * 100) + '%');

    let sevLevel = 0;
    if (r < 0.70) {
      const grade = f >= 80 ? 'Mild' : f >= 50 ? 'Moderate' : f >= 30 ? 'Severe' : 'Very severe';
      sevLevel = f >= 80 ? 1 : f >= 50 ? 2 : f >= 30 ? 3 : 4;
      const range = f >= 80 ? '≥80% predicted' : f >= 50 ? '50–79% predicted' : f >= 30 ? '30–49% predicted' : '<30% predicted';
      pattern.textContent = 'Obstruction';
      severity.textContent = `${grade} obstruction by FEV1 (${range}).`;
    } else if (f < 80) {
      pattern.textContent = 'Possible restriction';
      severity.textContent = 'Low FEV1 with a preserved ratio — confirm with lung volumes.';
    } else {
      pattern.textContent = 'Normal spirometry';
      severity.textContent = 'FEV1 and the ratio are both in range.';
    }
    paintAlveoli(sevLevel);

    if (r < 0.70 && bd === 'full') {
      fb.className = 'w-feedback ok';
      fb.textContent = 'Significant reversibility supports asthma (or another reversible cause of obstruction).';
    } else if (r < 0.70 && bd === 'partial') {
      fb.className = 'w-feedback no';
      fb.textContent = 'The percentage criterion is met but the 200 mL volume criterion is not, so this is not significant reversibility.';
    } else if (r >= 0.70) {
      fb.className = 'w-feedback';
      fb.textContent = 'Reversibility is only interpretable when obstruction is present. Normal spirometry between episodes is common in asthma.';
    } else {
      fb.className = 'w-feedback';
      fb.textContent = 'No reversibility shown. Asthma is still possible between episodes — confirm variability with serial peak flows or a challenge.';
    }
  }

  bdButtons.forEach((b) => {
    b.addEventListener('click', () => {
      bd = b.dataset.bd || 'none';
      bdButtons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      update();
    });
  });
  fev1.addEventListener('input', update);
  ratio.addEventListener('input', update);
  update();
});
