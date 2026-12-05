/* Chapter 309 widgets — both use the book's own thresholds (Harrison's 22e, Chap. 309).
   1. Referral/listing decision by disease (BODE 5/7, FEV1 <25%, FVC <80% / DLCO <40%,
      FEV1 ~30% in CF, NYHA III/IV and cardiac index <2, PVOD early referral).
   2. Donor screen against Table 309-2 and the absolute contraindications to donation. */
Site.ready(() => {
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  /* ---------------- Widget 1: refer, list or keep watching? ---------------- */
  const refRoot = document.querySelector('#w-referral .w-body');
  if (refRoot) {
    refRoot.innerHTML = `
      <div class="w-grid">
        <div>
          <p class="w-note" id="w-dx-label">Choose the disease</p>
          <div class="w-choices" role="group" aria-labelledby="w-dx-label">
            <button type="button" data-dx="copd" aria-pressed="true">COPD</button>
            <button type="button" data-dx="ipf" aria-pressed="false">IPF / fibrosing ILD</button>
            <button type="button" data-dx="cf" aria-pressed="false">Cystic fibrosis</button>
            <button type="button" data-dx="pvd" aria-pressed="false">Pulmonary vascular disease</button>
          </div>
          <div id="w-inputs"></div>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-action">Refer for evaluation</div>
            <p class="w-note" id="w-why"></p>
          </div>
          <div class="breath-meter" id="w-meter" style="--v:60%"><i></i></div>
          <div class="breath-scale"><span id="w-min">0</span><span id="w-scale-label">BODE index</span><span id="w-max">10</span></div>
          <div class="w-feedback" id="w-fb"></div>
        </div>
      </div>`;

    const inputs = refRoot.querySelector('#w-inputs');
    const actionEl = refRoot.querySelector('#w-action');
    const whyEl = refRoot.querySelector('#w-why');
    const meter = refRoot.querySelector('#w-meter');
    const fb = refRoot.querySelector('#w-fb');
    const scaleLabel = refRoot.querySelector('#w-scale-label');
    const scaleMin = refRoot.querySelector('#w-min');
    const scaleMax = refRoot.querySelector('#w-max');
    const dxButtons = refRoot.querySelectorAll('.w-choices button');
    if (!inputs || !actionEl || !whyEl || !meter || !fb || !scaleLabel) return;

    let dx = 'copd';

    const forms = {
      copd: `
        <div class="w-row">
          <label for="w-bode">BODE index</label>
          <output id="w-bode-out" for="w-bode">6</output>
          <input id="w-bode" type="range" min="0" max="10" step="1" value="6">
        </div>
        <label class="w-check"><input type="checkbox" id="w-copd-red"><span>FEV<sub>1</sub> &lt;25% predicted, or frequent/severe exacerbations</span></label>`,
      ipf: `
        <label class="w-check"><input type="checkbox" id="w-ipf-dx" checked><span>Newly diagnosed IPF or progressive fibrosing ILD</span></label>
        <div class="w-row">
          <label for="w-fvc">FVC, % predicted</label>
          <output id="w-fvc-out" for="w-fvc">72%</output>
          <input id="w-fvc" type="range" min="30" max="120" step="1" value="72">
        </div>
        <label class="w-check"><input type="checkbox" id="w-ipf-dlco"><span>DLCO &lt;40% predicted, failure to respond, or decline on therapy</span></label>`,
      cf: `
        <div class="w-row">
          <label for="w-cf-fev1">FEV<sub>1</sub>, % predicted</label>
          <output id="w-cf-fev1-out" for="w-cf-fev1">30%</output>
          <input id="w-cf-fev1" type="range" min="10" max="100" step="1" value="30">
        </div>
        <label class="w-check"><input type="checkbox" id="w-cf-red"><span>Accelerating exacerbations, haemoptysis, worsening function/nutrition, or resistant colonisation</span></label>`,
      pvd: `
        <div class="w-row">
          <label for="w-ci">Cardiac index, L/min per m²</label>
          <output id="w-ci-out" for="w-ci">1.8</output>
          <input id="w-ci" type="range" min="1" max="4" step="0.1" value="1.8">
        </div>
        <label class="w-check"><input type="checkbox" id="w-pvd-nyha"><span>NYHA class III or IV limitation</span></label>
        <label class="w-check"><input type="checkbox" id="w-pvd-pvod"><span>Pulmonary veno-occlusive disease</span></label>`
    };

    function setOutput(sel, text) {
      const el = inputs.querySelector(sel);
      if (el) el.textContent = text;
    }

    function paint(action, why, pct, fbText, kind) {
      actionEl.textContent = action;
      whyEl.textContent = why;
      meter.style.setProperty('--v', clamp(Math.round(pct), 0, 100) + '%');
      fb.className = 'w-feedback' + (kind ? ' ' + kind : '');
      fb.textContent = fbText;
    }

    function update() {
      if (dx === 'copd') {
        const bodeEl = inputs.querySelector('#w-bode');
        const redEl = inputs.querySelector('#w-copd-red');
        if (!bodeEl || !redEl) return;
        const bode = clamp(Math.round(Number(bodeEl.value) || 0), 0, 10);
        setOutput('#w-bode-out', String(bode));
        scaleLabel.textContent = 'BODE index';
        scaleMin.textContent = '0';
        scaleMax.textContent = '10';
        const pct = (bode / 10) * 100;
        if (bode >= 7) {
          paint('List for transplantation',
            `BODE ${bode} meets the book’s listing threshold of 7.`,
            pct, 'A score of 7 is the listing threshold; 5 is the threshold for referral for evaluation.', 'ok');
        } else if (bode >= 5) {
          paint('Refer for evaluation',
            `BODE ${bode} meets the book’s referral threshold of 5; listing waits for 7.`,
            pct, 'Refer now. Listing follows once the index reaches 7 or another marker applies.');
        } else if (redEl.checked) {
          paint('Refer for evaluation',
            'BODE is below 5, but FEV1 <25% predicted or frequent/severe exacerbations are additional markers.',
            pct, 'The book counts PFT data and the frequency and severity of exacerbations alongside BODE.');
        } else {
          paint('Continue monitoring',
            'BODE is below 5 and no additional marker is selected.',
            pct, 'Reassess as the trajectory of decline evolves; a single value is not the whole picture.');
        }
      } else if (dx === 'ipf') {
        const fvcEl = inputs.querySelector('#w-fvc');
        const dxEl = inputs.querySelector('#w-ipf-dx');
        const dlcoEl = inputs.querySelector('#w-ipf-dlco');
        if (!fvcEl || !dxEl || !dlcoEl) return;
        const fvc = clamp(Math.round(Number(fvcEl.value) || 0), 30, 120);
        setOutput('#w-fvc-out', fvc + '%');
        scaleLabel.textContent = 'FVC, % predicted';
        scaleMin.textContent = '30';
        scaleMax.textContent = '120';
        const pct = (fvc / 120) * 100;
        if (dxEl.checked) {
          paint('Refer for evaluation',
            'Referral should still be considered at the time of diagnosis, because antifibrotics slow but do not reverse the disease.',
            pct, 'FVC <80% or DLCO <40% predicted, failure to respond, decline on therapy and functional decline are additional indications.', 'ok');
        } else if (fvc < 80 || dlcoEl.checked) {
          paint('Refer for evaluation',
            'FVC <80% predicted or DLCO <40% predicted (or failure/decline on therapy) is an additional indication.',
            pct, 'These markers support transplant consideration in restrictive lung disease.', 'ok');
        } else {
          paint('No referral trigger selected',
            'No diagnosis and no low FVC, low DLCO or decline on therapy is selected.',
            pct, 'Reassess if the disease progresses or therapy fails.');
        }
      } else if (dx === 'cf') {
        const fevEl = inputs.querySelector('#w-cf-fev1');
        const redEl = inputs.querySelector('#w-cf-red');
        if (!fevEl || !redEl) return;
        const fev = clamp(Math.round(Number(fevEl.value) || 0), 10, 100);
        setOutput('#w-cf-fev1-out', fev + '%');
        scaleLabel.textContent = 'FEV1, % predicted';
        scaleMin.textContent = '10';
        scaleMax.textContent = '100';
        const pct = (fev / 100) * 100;
        if (redEl.checked) {
          paint('Assess for transplantation',
            'Red flags justify assessment irrespective of pulmonary function results.',
            pct, 'Accelerating exacerbations, recurrent haemoptysis, worsening function/nutrition and resistant colonisation all count.', 'ok');
        } else if (fev <= 30) {
          paint('Refer for evaluation',
            'Historically, evaluation is considered when FEV1 reaches ~30% predicted.',
            pct, 'CFTR-directed therapy may improve function, so testing is completed now so the patient is ready to list if they fail to improve or worsen.');
        } else {
          paint('Continue monitoring',
            'FEV1 is above ~30% predicted and no red flag is selected.',
            pct, 'Referral and testing are still considered so the patient is prepared if therapy fails or disease worsens.');
        }
      } else {
        const ciEl = inputs.querySelector('#w-ci');
        const nyhaEl = inputs.querySelector('#w-pvd-nyha');
        const pvodEl = inputs.querySelector('#w-pvd-pvod');
        if (!ciEl || !nyhaEl || !pvodEl) return;
        const ci = clamp(Number(ciEl.value) || 1, 1, 4);
        const ciText = (Math.round(ci * 10) / 10).toFixed(1);
        setOutput('#w-ci-out', ciText);
        scaleLabel.textContent = 'Cardiac index, L/min per m²';
        scaleMin.textContent = '1.0';
        scaleMax.textContent = '4.0';
        const pct = (ci / 4) * 100;
        if (pvodEl.checked) {
          paint('Refer early for evaluation',
            'Pulmonary veno-occlusive disease responds poorly to therapy and should be referred early.',
            pct, 'Do not wait for refractory right heart failure before referral.', 'ok');
        } else if (ci < 2 || nyhaEl.checked) {
          paint('Consider evaluation and listing',
            'Cardiac index <2 L/min per m² or NYHA class III/IV limitation suggests consideration for evaluation and listing.',
            pct, 'Transplant remains important for patients who progress despite, or are refractory to, medical therapy.', 'ok');
        } else {
          paint('Continue medical therapy',
            'Neither a cardiac index <2 nor NYHA III/IV limitation is selected.',
            pct, 'Reassess if the patient progresses despite treatment.');
        }
      }
    }

    function render() {
      inputs.innerHTML = forms[dx];
      update();
    }

    dxButtons.forEach((b) => {
      b.addEventListener('click', () => {
        dx = b.dataset.dx || 'copd';
        dxButtons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        render();
      });
    });
    inputs.addEventListener('input', update);
    inputs.addEventListener('change', update);
    render();
  }

  /* ---------------- Widget 2: screen a donor lung ---------------- */
  const donorRoot = document.querySelector('#w-donor .w-body');
  if (donorRoot) {
    const absolutes = [
      'Radiographic chronic lung disease (emphysema, pulmonary fibrosis)',
      'Active malignancy',
      'Severe asthma requiring multiple hospitalisations',
      'Positive HIV status'
    ];
    const ideals = [
      'Donor age &lt;55 years',
      'ABO compatibility identical',
      'Chest radiograph clear',
      'Pao<sub>2</sub>:Fio<sub>2</sub> &gt;300 on PEEP 5 cmH<sub>2</sub>O',
      'Tobacco history &lt;20 pack-years',
      'Chest trauma absent',
      'Evidence of aspiration absent',
      'Prior thoracic surgery none',
      'Sputum Gram stain negative',
      'Bronchoscopy: no purulent secretions'
    ];
    donorRoot.innerHTML = `
      <div class="w-grid">
        <div>
          <div class="donor-block">
            <h5>Absolute contraindications to donation</h5>
            ${absolutes.map((t, i) => `<label class="w-check"><input type="checkbox" id="w-abs-${i}"><span>${t}</span></label>`).join('')}
          </div>
          <div class="donor-block">
            <h5>Table 309-2 ideal criteria</h5>
            ${ideals.map((t, i) => `<label class="w-check"><input type="checkbox" id="w-ideal-${i}" checked><span>${t}</span></label>`).join('')}
          </div>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-donor-verdict">Ideal donor</div>
            <p class="w-note" id="w-donor-count">10 of 10 ideal criteria met.</p>
          </div>
          <div class="alveoli" id="w-donor-alv" aria-hidden="true">${ideals.map(() => '<i class="on"></i>').join('')}</div>
          <div class="breath-meter" id="w-donor-meter" style="--v:100%"><i></i></div>
          <div class="breath-scale"><span>0</span><span>Ideal criteria met</span><span>10</span></div>
          <div class="w-feedback ok" id="w-donor-fb">Meets every criterion in Table 309-2.</div>
        </div>
      </div>`;

    const verdict = donorRoot.querySelector('#w-donor-verdict');
    const countEl = donorRoot.querySelector('#w-donor-count');
    const meter = donorRoot.querySelector('#w-donor-meter');
    const alv = donorRoot.querySelectorAll('#w-donor-alv i');
    const fb = donorRoot.querySelector('#w-donor-fb');
    if (!verdict || !countEl || !meter || !alv.length || !fb) return;

    function donorUpdate() {
      const absAny = absolutes.some((_, i) => {
        const el = donorRoot.querySelector('#w-abs-' + i);
        return el && el.checked;
      });
      let count = 0;
      ideals.forEach((_, i) => {
        const el = donorRoot.querySelector('#w-ideal-' + i);
        if (el && el.checked) count += 1;
      });
      alv.forEach((dot, i) => dot.classList.toggle('on', !absAny && i < count));
      alv.forEach((dot) => dot.classList.toggle('warn', absAny));
      meter.style.setProperty('--v', (absAny ? 0 : (count / 10) * 100) + '%');
      countEl.textContent = count + ' of 10 ideal criteria met.';

      if (absAny) {
        verdict.textContent = 'Not a lung donor';
        fb.className = 'w-feedback no';
        fb.textContent = 'An absolute contraindication to donation is present. Stop here, whatever the other criteria show.';
        return;
      }
      if (count === 10) {
        verdict.textContent = 'Ideal donor';
        fb.className = 'w-feedback ok';
        fb.textContent = 'Meets every criterion in Table 309-2.';
      } else {
        verdict.textContent = 'Outside ideal criteria';
        fb.className = 'w-feedback';
        fb.textContent = 'The vast majority of donor lungs used for transplant fall outside these ideal criteria. Exclude absolute contraindications, inspect the lungs on site, and consider EVLP for selected marginal or DCD lungs.';
      }
    }

    donorRoot.addEventListener('change', donorUpdate);
    donorUpdate();
  }
});
