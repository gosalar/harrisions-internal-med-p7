/* ch297-s2 widgets (Part 7, Airway Tree theme).
   1) FeNO evidence check — every claim and every feedback line comes from Ch. 297's
      exhaled breath condensate section.
   2) Sweat chloride classifier — thresholds from Harrison's Ch. 297 plus the CFF update:
      >=60 mmol/L diagnostic range; 30–59 mmol/L intermediate; below 30 mmol/L low likelihood. */
Site.ready(() => {
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  /* ---------------------------------------------------------------- FeNO widget */
  const fenoRoot = document.querySelector('#w-feno .w-body');
  if (fenoRoot) {
    const claims = [
      {
        q: 'FeNO is found in higher concentration in the exhaled breath condensate of people with asthma than in healthy people.',
        answer: 'yes',
        why: 'The book states this as demonstrated: exhaled nitric oxide is the most highly validated of the biomarkers identified in exhaled breath condensate.'
      },
      {
        q: 'A high FeNO in a patient with asthma means the inhaled corticosteroid dose should be increased.',
        answer: 'no',
        why: 'Some studies correlate FeNO with sputum and blood eosinophils and with response to inhaled corticosteroids, but the data are conflicting. FeNO-guided tailoring of therapy was not beneficial in improving outcomes, and the book notes it is not formally approved for clinical use.'
      },
      {
        q: 'Tailoring asthma treatment to sputum eosinophil levels reduces exacerbations.',
        answer: 'yes',
        why: 'The evidence suggests that tailoring of asthma therapy based on sputum eosinophil levels was effective in decreasing asthma exacerbations, whereas tailoring based on FeNO was not.'
      },
      {
        q: 'FeNO helps differentiate asthma/chronic obstructive pulmonary disease overlap syndrome.',
        answer: 'yes',
        why: 'A systematic review and meta-analysis showed FeNO helps differentiate asthma/chronic obstructive pulmonary disease overlap syndrome.'
      },
      {
        q: 'FeNO reference standards are established for every ethnic group.',
        answer: 'no',
        why: 'FeNO is influenced by ethnicity, and appropriate reference standards for different ethnic groups have yet to be established.'
      },
      {
        q: 'In a systematic review of FeNO in adult asthma, FeNO assessment reduced overall exacerbations.',
        answer: 'no',
        why: 'It was helpful in the management of severe exacerbations, but had no significant impact on overall exacerbations or inhaled corticosteroid use.'
      }
    ];

    fenoRoot.innerHTML =
      '<p class="w-note">Read each claim and decide whether the evidence on this page supports it. Every answer is explained from the book.</p>' +
      claims.map((c, i) => (
        '<div class="w-claim" data-i="' + i + '">' +
          '<p class="w-claim-q">' + (i + 1) + '. ' + c.q + '</p>' +
          '<div class="w-choices" role="group" aria-label="Claim ' + (i + 1) + '">' +
            '<button type="button" data-v="yes" aria-pressed="false">Supported</button>' +
            '<button type="button" data-v="no" aria-pressed="false">Not supported</button>' +
          '</div>' +
          '<div class="w-feedback" hidden></div>' +
        '</div>'
      )).join('') +
      '<p class="w-note w-score" role="status" aria-live="polite">Answered 0 of ' + claims.length + ' · correct 0.</p>';

    const score = fenoRoot.querySelector('.w-score');
    const answered = new Set();

    fenoRoot.querySelectorAll('.w-claim').forEach((card) => {
      const i = Number(card.dataset.i);
      const claim = claims[i];
      const buttons = card.querySelectorAll('.w-choices button');
      const fb = card.querySelector('.w-feedback');
      if (!claim || !buttons.length || !fb) return;

      buttons.forEach((b) => {
        b.addEventListener('click', () => {
          const picked = b.dataset.v;
          const right = picked === claim.answer;
          buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          fb.hidden = false;
          fb.className = 'w-feedback ' + (right ? 'ok' : 'no');
          fb.textContent = (right ? 'Correct. ' : 'Not quite. ') +
            (claim.answer === 'yes'
              ? 'The evidence supports this: '
              : 'The evidence does not support this: ') + claim.why;

          answered.add(i);
          let correct = 0;
          answered.forEach((k) => {
            const cardK = fenoRoot.querySelector('.w-claim[data-i="' + k + '"]');
            const pressed = cardK && cardK.querySelector('.w-choices button[aria-pressed="true"]');
            if (pressed && pressed.dataset.v === claims[k].answer) correct += 1;
          });
          if (score) {
            score.textContent = 'Answered ' + answered.size + ' of ' + claims.length + ' · correct ' + correct + '.';
          }
        });
      });
    });
  }

  /* -------------------------------------------------------------- Sweat widget */
  const sweatRoot = document.querySelector('#w-sweat .w-body');
  if (sweatRoot) {
    sweatRoot.innerHTML = `
      <div class="w-grid">
        <div>
          <div class="w-row">
            <label for="w-sweat-val">Sweat chloride, mmol/L</label>
            <output id="w-sweat-out" for="w-sweat-val">45</output>
            <input id="w-sweat-val" type="range" min="5" max="120" step="1" value="45">
          </div>
          <p class="w-note">Measured by pilocarpine iontophoresis. The book's original indeterminate range was 40–59 mmol/L; the Cystic Fibrosis Foundation's updated intermediate range is 30–59 mmol/L (see the correction above).</p>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-sweat-cat">Intermediate</div>
            <p class="w-note" id="w-sweat-desc">30–59 mmol/L: could be consistent with CF in the appropriate genetic and clinical context.</p>
          </div>
          <div class="breath-meter" id="w-sweat-meter" style="--v:35%"><i></i></div>
          <div class="breath-scale"><span>5</span><span>Chloride, mmol/L</span><span>120</span></div>
          <div class="w-feedback" id="w-sweat-fb">This result is not normal and not diagnostic: correlate with genetic testing and the clinical picture.</div>
        </div>
      </div>`;

    const val = sweatRoot.querySelector('#w-sweat-val');
    const out = sweatRoot.querySelector('#w-sweat-out');
    const cat = sweatRoot.querySelector('#w-sweat-cat');
    const desc = sweatRoot.querySelector('#w-sweat-desc');
    const meter = sweatRoot.querySelector('#w-sweat-meter');
    const fb = sweatRoot.querySelector('#w-sweat-fb');
    if (val && out && cat && desc && meter && fb) {
      function update() {
        const v = clamp(Math.round(Number(val.value) || 0), 5, 120);
        out.textContent = String(v);
        meter.style.setProperty('--v', Math.round(((v - 5) / 115) * 100) + '%');

        if (v >= 60) {
          cat.textContent = 'Diagnostic range';
          desc.textContent = '≥60 mmol/L discriminates CF from healthy individuals.';
          fb.className = 'w-feedback ok';
          fb.textContent = 'Supports a diagnosis of CF. Confirm with the clinical features and genetic testing.';
        } else if (v >= 30) {
          cat.textContent = 'Intermediate';
          desc.textContent = '30–59 mmol/L: could be consistent with CF in the appropriate genetic and clinical context.';
          fb.className = 'w-feedback';
          fb.textContent = 'This result is not normal and not diagnostic: correlate with genetic testing and the clinical picture.';
        } else {
          cat.textContent = 'Below the intermediate range';
          desc.textContent = 'Below 30 mmol/L: outside the updated intermediate range; the book notes the likelihood of CF is low below 40 mmol/L.';
          fb.className = 'w-feedback ok';
          fb.textContent = 'CF is unlikely at this concentration, but interpret in the clinical context.';
        }
      }
      val.addEventListener('input', update);
      update();
    }
  }
});
