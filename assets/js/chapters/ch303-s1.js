/* ch303-s1 widgets: emphysema pattern finder, pathway board, gas-exchange thresholds,
   pack-years calculator. Every number and rule comes from Harrison's 22e Chap. 303. */
Site.ready(() => {
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  /* ---------------------------------------------------------------- emphysema pattern */
  (() => {
    const root = document.querySelector('#w-emphysema .w-body');
    if (!root) return;
    const name = root.querySelector('#w-ep-name');
    const desc = root.querySelector('#w-ep-desc');
    const fb = root.querySelector('#w-ep-fb');
    const buttons = root.querySelectorAll('.w-choices button');
    if (!name || !desc || !fb || !buttons.length) return;

    const data = {
      centri: {
        name: 'Centrilobular emphysema',
        desc: 'Enlarged air spaces found (initially) in association with respiratory bronchioles; usually most prominent in the upper lobes and superior segments of the lower lobes.',
        fb: 'Most frequently associated with cigarette smoking.'
      },
      pan: {
        name: 'Panlobular emphysema',
        desc: 'Abnormally large air spaces evenly distributed within and across acinar units, with a predilection for the lower lobes.',
        fb: 'Commonly observed in patients with α1-antitrypsin (α1AT) deficiency.'
      },
      para: {
        name: 'Paraseptal emphysema',
        desc: 'Distributed along the pleural margins with relative sparing of the lung core or central regions.',
        fb: 'Except for α1AT deficiency, the mechanisms behind the different emphysema pathophenotypes are not well understood.'
      }
    };

    const show = (key) => {
      const d = data[key] || data.centri;
      name.textContent = d.name;
      desc.textContent = d.desc;
      fb.className = 'w-feedback';
      fb.textContent = d.fb;
    };

    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        show(b.dataset.pat);
      });
    });
    show('centri');
  })();

  /* ---------------------------------------------------------------- pathway board */
  (() => {
    const root = document.querySelector('#w-mechanism .w-body');
    if (!root) return;
    const name = root.querySelector('#w-mech-name');
    const mol = root.querySelector('#w-mech-mol');
    const fb = root.querySelector('#w-mech-fb');
    const buttons = root.querySelectorAll('.w-choices button');
    if (!name || !mol || !fb || !buttons.length) return;

    const data = {
      protease: {
        name: 'Protease–antiprotease imbalance',
        mol: 'Key molecules: neutrophil elastase, MMP12, SERPINA1 (α1AT), elastin.',
        fb: 'Result: extracellular matrix destruction. Elastin degradation and disordered repair are thought to be primary mechanisms of emphysema.'
      },
      oxidant: {
        name: 'Oxidant–antioxidant imbalance',
        mol: 'Key molecules: NRF2, SOD3, HDAC2, NF-κB.',
        fb: 'Result: chronic inflammation. Oxidative stress activates macrophages and epithelial cells, which release proteinases and chemokines; mitochondrial dysfunction may worsen it.'
      },
      death: {
        name: 'Apoptosis',
        mol: 'Key molecules: ceramide, Rtp801 (which inhibits mTOR).',
        fb: 'Result: cell death. Structural cell death also drives inflammation and proteolysis, and the senescence signature suggests emphysema resembles premature aging of the lung.'
      },
      repair: {
        name: 'Ineffective lung repair',
        mol: 'Key molecules: elastin, TGF-β.',
        fb: 'Result: ineffective repair. Disordered repair of elastin and other matrix components contributes to air space enlargement and emphysema.'
      }
    };

    const show = (key) => {
      const d = data[key] || data.protease;
      name.textContent = d.name;
      mol.textContent = d.mol;
      fb.className = 'w-feedback';
      fb.textContent = d.fb;
    };

    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        show(b.dataset.path);
      });
    });
    show('protease');
  })();

  /* ---------------------------------------------------------------- gas exchange */
  (() => {
    const root = document.querySelector('#w-gas .w-body');
    if (!root) return;
    const fev1 = root.querySelector('#w-fev1');
    const pao2 = root.querySelector('#w-pao2');
    const fev1Out = root.querySelector('#w-fev1-out');
    const pao2Out = root.querySelector('#w-pao2-out');
    const head = root.querySelector('#w-gas-head');
    const body = root.querySelector('#w-gas-body');
    const meter = root.querySelector('#w-gas-meter');
    const fb = root.querySelector('#w-gas-fb');
    if (!fev1 || !pao2 || !fev1Out || !pao2Out || !head || !body || !meter || !fb) return;

    const update = () => {
      const f = clamp(Math.round(Number(fev1.value) || 0), 10, 120);
      const p = clamp(Math.round(Number(pao2.value) || 0), 35, 100);
      fev1Out.textContent = f + '%';
      pao2Out.textContent = p + ' mmHg';
      meter.style.setProperty('--v', Math.round((f / 120) * 100) + '%');

      if (f >= 50) {
        head.textContent = p < 55 ? 'Low Pao2 despite moderate obstruction' : 'Obstruction without hypoxaemia';
        body.textContent = p < 55
          ? 'Pao2 is reduced below 55 mmHg. At this FEV1 the book expects Pao2 to be near normal unless another process is contributing.'
          : 'Pao2 usually remains near normal until FEV1 falls below 50% predicted, and even much lower values can coexist with a normal Pao2 at rest.';
        fb.className = 'w-feedback';
        fb.textContent = 'Carbon dioxide retention is not expected at this FEV1.';
      } else if (f >= 25) {
        head.textContent = 'Hypoxaemia becomes likely';
        body.textContent = 'With FEV1 below 50% predicted, Pao2 usually falls; a normal value is still possible at rest, and even much lower FEV1 values can coexist with a normal Pao2 at least at rest.';
        fb.className = p < 55 ? 'w-feedback no' : 'w-feedback';
        fb.textContent = p < 55
          ? 'Pao2 <55 mmHg with FEV1 <25% predicted would be the typical setting for cor pulmonale; at this FEV1 the risk is lower but hypoxaemia is present.'
          : 'Carbon dioxide retention is not expected until FEV1 is <25% predicted.';
      } else {
        head.textContent = 'Severe obstruction: the cor pulmonale zone';
        body.textContent = 'Paco2 elevation is not expected until FEV1 is <25% predicted — and even then may not occur. Shunting remains minimal; ventilation-perfusion mismatch explains the hypoxaemia.';
        fb.className = p < 55 ? 'w-feedback ok' : 'w-feedback';
        fb.textContent = p < 55
          ? 'Marked FEV1 reduction (<25% predicted) with chronic hypoxaemia (Pao2 <55 mmHg): the typical setting for cor pulmonale and right ventricular failure.'
          : 'Cor pulmonale typically requires chronic hypoxaemia (Pao2 <55 mmHg) as well as severe obstruction.';
      }
    };

    fev1.addEventListener('input', update);
    pao2.addEventListener('input', update);
    update();
  })();

  /* ---------------------------------------------------------------- pack-years */
  (() => {
    const root = document.querySelector('#w-packyears .w-body');
    if (!root) return;
    const ppd = root.querySelector('#w-ppd');
    const years = root.querySelector('#w-years');
    const ppdOut = root.querySelector('#w-ppd-out');
    const yearsOut = root.querySelector('#w-years-out');
    const out = root.querySelector('#w-py-out');
    const fb = root.querySelector('#w-py-fb');
    if (!ppd || !years || !ppdOut || !yearsOut || !out || !fb) return;

    const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

    const update = () => {
      const p = clamp(Number(ppd.value) || 0, 0, 5);
      const y = clamp(Math.round(Number(years.value) || 0), 0, 70);
      const py = Math.round(p * y * 10) / 10;
      ppdOut.textContent = fmt(p);
      yearsOut.textContent = String(y);
      out.textContent = fmt(py) + (py === 1 ? ' pack-year' : ' pack-years');
      fb.className = 'w-feedback';
      fb.textContent = 'Pack-years is the most highly significant predictor of FEV1 — but only 15% of the variability in FEV1 is explained by it.';
    };

    ppd.addEventListener('input', update);
    years.addEventListener('input', update);
    update();
  })();
});
