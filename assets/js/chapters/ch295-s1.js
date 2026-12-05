/* Chapter 295 page widgets (Airway Tree theme).
   1. Disease classifier: every disease is taken from Table 295-1 and its category is the
      table's row.
   2. Pulmonary function pattern sorter: obstruction = FEV1/FVC <70%; restriction = total
      lung capacity <80% predicted; restriction with a low DLCO = parenchymal disease;
      normal spirometry and volumes with a low DLCO = pulmonary vascular disease. */
Site.ready(() => {
  /* ---------------------------------------------------------------- classifier */
  const cRoot = document.querySelector('#w-classify .w-body');
  if (cRoot) {
    const CATS = [
      { id: 'obstructive', label: 'Obstructive — airway disease' },
      { id: 'parenchymal', label: 'Restrictive — parenchymal' },
      { id: 'neuromuscular', label: 'Restrictive — neuromuscular' },
      { id: 'chestwall', label: 'Restrictive — chest wall/pleural' },
      { id: 'vascular', label: 'Pulmonary vascular' },
      { id: 'malignancy', label: 'Malignancy' },
      { id: 'infectious', label: 'Infectious' }
    ];
    const FULL = {
      obstructive: 'Obstructive pathophysiology—airway disease',
      parenchymal: 'Restrictive pathophysiology—parenchymal disease',
      neuromuscular: 'Restrictive pathophysiology—neuromuscular weakness',
      chestwall: 'Restrictive pathophysiology—chest wall/pleural disease',
      vascular: 'Pulmonary vascular disease',
      malignancy: 'Malignancy',
      infectious: 'Infectious diseases'
    };
    const ITEMS = [
      { name: 'Asthma', cat: 'obstructive', why: 'Asthma is an airway disease producing obstructive pathophysiology.' },
      { name: 'Idiopathic pulmonary fibrosis (IPF)', cat: 'parenchymal', why: 'IPF is a parenchymal lung disease causing restriction.' },
      { name: 'Amyotrophic lateral sclerosis (ALS)', cat: 'neuromuscular', why: 'ALS causes restrictive pathophysiology through neuromuscular weakness.' },
      { name: 'Kyphoscoliosis', cat: 'chestwall', why: 'Kyphoscoliosis restricts ventilation through chest wall disease.' },
      { name: 'Pulmonary embolism', cat: 'vascular', why: 'Pulmonary embolism is a pulmonary vascular disease.' },
      { name: 'Bronchogenic carcinoma', cat: 'malignancy', why: 'Bronchogenic carcinoma (non-small-cell and small-cell lung cancer) is a malignancy.' },
      { name: 'Pneumonia', cat: 'infectious', why: 'Pneumonia is an infectious disease of the respiratory system.' },
      { name: 'Bronchiectasis', cat: 'obstructive', why: 'Bronchiectasis is an airway disease producing obstructive pathophysiology.' },
      { name: 'Myasthenia gravis', cat: 'neuromuscular', why: 'Myasthenia gravis causes restrictive pathophysiology through neuromuscular weakness.' },
      { name: 'Asbestosis', cat: 'parenchymal', why: 'Asbestosis is a parenchymal lung disease causing restriction.' }
    ];

    cRoot.innerHTML = `
      <div class="w-grid">
        <div>
          <p class="w-note">Disease <span id="w-class-count">1 of 10</span></p>
          <div class="w-out"><div class="w-big" id="w-class-name">Asthma</div></div>
          <div class="w-choices" id="w-class-choices" role="group" aria-label="Category"></div>
          <p><button class="btn primary" type="button" id="w-class-next" disabled>Next disease</button></p>
        </div>
        <div>
          <div class="alveoli" id="w-class-score" aria-label="Progress through 10 diseases"></div>
          <p class="w-note" id="w-class-score-text">0 of 10 correct</p>
          <div class="w-feedback" id="w-class-fb">Read the disease, then choose the table row it belongs to.</div>
        </div>
      </div>`;

    const nameEl = cRoot.querySelector('#w-class-name');
    const countEl = cRoot.querySelector('#w-class-count');
    const choicesEl = cRoot.querySelector('#w-class-choices');
    const nextBtn = cRoot.querySelector('#w-class-next');
    const fb = cRoot.querySelector('#w-class-fb');
    const scoreEl = cRoot.querySelector('#w-class-score');
    const scoreText = cRoot.querySelector('#w-class-score-text');
    if (!nameEl || !choicesEl || !nextBtn || !fb || !scoreEl || !scoreText) return;

    const results = [];
    let idx = 0;
    let answered = false;
    let finished = false;

    CATS.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = c.label;
      b.dataset.cat = c.id;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => choose(c.id));
      choicesEl.append(b);
    });

    function paintScore() {
      scoreEl.innerHTML = '';
      for (let i = 0; i < ITEMS.length; i += 1) {
        const dot = document.createElement('i');
        if (results[i] === true) dot.className = 'on';
        else if (results[i] === false) dot.className = 'warn';
        scoreEl.append(dot);
      }
      const right = results.filter((r) => r === true).length;
      scoreText.textContent = `${right} of ${ITEMS.length} correct`;
      scoreEl.setAttribute('aria-label', `${right} of ${ITEMS.length} correct`);
    }

    function render() {
      const item = ITEMS[idx];
      answered = false;
      finished = false;
      nameEl.textContent = item.name;
      countEl.textContent = `${idx + 1} of ${ITEMS.length}`;
      choicesEl.querySelectorAll('button').forEach((b) => {
        b.disabled = false;
        b.setAttribute('aria-pressed', 'false');
      });
      fb.className = 'w-feedback';
      fb.textContent = 'Read the disease, then choose the table row it belongs to.';
      nextBtn.disabled = true;
      nextBtn.textContent = 'Next disease';
      paintScore();
    }

    function choose(cat) {
      if (answered) return;
      answered = true;
      const item = ITEMS[idx];
      const right = cat === item.cat;
      results[idx] = right;
      choicesEl.querySelectorAll('button').forEach((b) => {
        b.disabled = true;
        b.setAttribute('aria-pressed', String(b.dataset.cat === cat));
      });
      if (right) {
        fb.className = 'w-feedback ok';
        fb.textContent = `Correct. ${item.name} belongs under “${FULL[item.cat]}”. ${item.why}`;
      } else {
        fb.className = 'w-feedback no';
        fb.textContent = `Not quite. ${item.name} belongs under “${FULL[item.cat]}”. ${item.why}`;
      }
      paintScore();
      nextBtn.disabled = false;
      nextBtn.textContent = idx === ITEMS.length - 1 ? 'See score' : 'Next disease';
    }

    nextBtn.addEventListener('click', () => {
      if (finished) {
        idx = 0;
        results.length = 0;
        render();
        return;
      }
      if (!answered) return;
      if (idx < ITEMS.length - 1) {
        idx += 1;
        render();
        return;
      }
      const right = results.filter((r) => r === true).length;
      finished = true;
      fb.className = right === ITEMS.length ? 'w-feedback ok' : 'w-feedback';
      fb.textContent = right === ITEMS.length
        ? `All ${ITEMS.length} placed correctly. The three categories are obstructive, restrictive and vascular; infective and neoplastic diseases cut across them.`
        : `You placed ${right} of ${ITEMS.length} correctly. Re-read Table 295-1 and try again — the row named for the pathophysiology is the answer.`;
      nextBtn.textContent = 'Start again';
      nextBtn.disabled = false;
    });

    render();
  }

  /* ---------------------------------------------------------------- PFT sorter */
  const pRoot = document.querySelector('#w-pft .w-body');
  if (pRoot) {
    pRoot.innerHTML = `
      <div class="w-grid">
        <div>
          <p class="w-note">FEV<sub>1</sub>/FVC</p>
          <div class="w-choices" role="group" aria-label="FEV1/FVC ratio">
            <button type="button" data-key="ratio" data-val="low" aria-pressed="true">Below 70%</button>
            <button type="button" data-key="ratio" data-val="normal" aria-pressed="false">70% or above</button>
          </div>
          <p class="w-note">Total lung capacity</p>
          <div class="w-choices" role="group" aria-label="Total lung capacity">
            <button type="button" data-key="tlc" data-val="low" aria-pressed="false">Below 80% predicted</button>
            <button type="button" data-key="tlc" data-val="normal" aria-pressed="true">80% predicted or above</button>
          </div>
          <p class="w-note">DL<sub>CO</sub></p>
          <div class="w-choices" role="group" aria-label="Diffusing capacity">
            <button type="button" data-key="dlco" data-val="low" aria-pressed="true">Low</button>
            <button type="button" data-key="dlco" data-val="normal" aria-pressed="false">Normal</button>
          </div>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-pft-pattern">Obstructive pattern</div>
            <p class="w-note" id="w-pft-note">Asthma, COPD or bronchiectasis — the initial spirometry is effort-dependent, so also examine the flow-volume loop.</p>
          </div>
          <div class="w-feedback ok" id="w-pft-fb">A reduced FEV1/FVC is diagnostic of airflow obstruction.</div>
          <p class="w-note">This sorts the pattern from the book’s thresholds; it does not replace a full interpretation.</p>
        </div>
      </div>`;

    const state = { ratio: 'low', tlc: 'normal', dlco: 'low' };
    const patternEl = pRoot.querySelector('#w-pft-pattern');
    const noteEl = pRoot.querySelector('#w-pft-note');
    const fb = pRoot.querySelector('#w-pft-fb');
    if (!patternEl || !noteEl || !fb) return;

    const buttons = pRoot.querySelectorAll('.w-choices button');

    function update() {
      let pattern = 'Normal pattern';
      let note = 'Normal spirometry, normal lung volumes and a normal DLCO.';
      let cls = 'w-feedback';

      if (state.ratio === 'low') {
        pattern = 'Obstructive pattern';
        note = 'Asthma, COPD or bronchiectasis — the initial spirometry is effort-dependent, so also examine the flow-volume loop.';
        cls = 'w-feedback ok';
      } else if (state.tlc === 'low' && state.dlco === 'low') {
        pattern = 'Restrictive pattern with impaired gas exchange';
        note = 'Restriction with a decreased DLCO suggests parenchymal lung disease.';
        cls = 'w-feedback ok';
      } else if (state.tlc === 'low') {
        pattern = 'Restrictive pattern with preserved gas exchange';
        note = 'Consider neuromuscular weakness (confirm with maximal inspiratory and expiratory pressures) or chest wall/pleural disease.';
        cls = 'w-feedback ok';
      } else if (state.dlco === 'low') {
        pattern = 'Normal spirometry and volumes, low DLCO';
        note = 'This should prompt further evaluation for pulmonary vascular disease.';
        cls = 'w-feedback ok';
      }

      patternEl.textContent = pattern;
      noteEl.textContent = note;
      fb.className = cls;
      fb.textContent = state.ratio === 'low'
        ? 'A reduced FEV1/FVC is diagnostic of airflow obstruction.'
        : state.tlc === 'low'
          ? 'A total lung capacity below 80% of predicted defines restriction.'
          : state.dlco === 'low'
            ? 'Normal spirometry and lung volumes with a low DLCO point away from the airways and parenchyma.'
            : 'All three measures are in range.';
    }

    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        const key = b.dataset.key;
        const val = b.dataset.val;
        if (!key || !val) return;
        state[key] = val;
        pRoot.querySelectorAll(`.w-choices button[data-key="${key}"]`).forEach((x) => {
          x.setAttribute('aria-pressed', String(x === b));
        });
        update();
      });
    });

    update();
  }
});
