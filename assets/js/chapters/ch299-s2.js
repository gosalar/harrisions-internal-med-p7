/* ch299-s2 widgets — Pulmonary infiltrates with eosinophilia (Airway Tree theme).
   Numbers and logic come from Harrison's 22e, Chap. 299, section "Pulmonary Infiltrates
   with Eosinophilia": Table 299-3 criteria, and the syndrome descriptions on this page. */
Site.ready(() => {
  /* ------------------------------------------------------------------ widget 1
     Acute eosinophilic pneumonia: the eight diagnostic criteria of Table 299-3. */
  const aep = document.querySelector('#w-aep-criteria .w-body');
  if (aep) {
    const criteria = [
      'Acute febrile illness with respiratory manifestations of &lt;1 month in duration',
      'Hypoxemic respiratory failure',
      'Diffuse pulmonary infiltrates on chest x-ray',
      'Bronchoalveolar lavage eosinophilia >25%',
      'Absence of parasitic, fungal, or other infection',
      'Absence of drugs known to cause pulmonary eosinophilia',
      'Quick clinical response to corticosteroids',
      'Failure to relapse after discontinuation of corticosteroids'
    ];

    aep.innerHTML = `
      <div class="w-grid">
        <div>
          <p class="w-note">Tick each feature present in the patient (Table 299-3).</p>
          ${criteria.map((c, i) => `
            <label class="w-check"><input type="checkbox" id="w-aep-${i}"> <span>${c}</span></label>`).join('')}
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-aep-count">0 of 8</div>
            <p class="w-note">criteria met</p>
            <div class="alveoli" id="w-aep-alv" aria-hidden="true">${'<i></i>'.repeat(8)}</div>
          </div>
          <div class="breath-meter" id="w-aep-meter" style="--v:0%"><i></i></div>
          <div class="breath-scale"><span>0</span><span>criteria met</span><span>8</span></div>
          <div class="w-feedback" id="w-aep-fb">No criteria selected. The key finding is BAL eosinophils >25%.</div>
        </div>
      </div>`;

    const boxes = criteria.map((_, i) => aep.querySelector('#w-aep-' + i));
    const countOut = aep.querySelector('#w-aep-count');
    const alveoli = aep.querySelectorAll('#w-aep-alv i');
    const meter = aep.querySelector('#w-aep-meter');
    const fb = aep.querySelector('#w-aep-fb');
    if (boxes.some((b) => !b) || !countOut || !alveoli.length || !meter || !fb) return;

    const update = () => {
      const n = boxes.filter((b) => b.checked).length;
      countOut.textContent = n + ' of 8';
      alveoli.forEach((dot, i) => dot.classList.toggle('on', i < n));
      meter.style.setProperty('--v', Math.round((n / 8) * 100) + '%');
      if (n === 8) {
        fb.className = 'w-feedback ok';
        fb.textContent = 'All eight criteria are met — the complete Table 299-3 pattern of acute eosinophilic pneumonia.';
      } else if (n >= 6) {
        fb.className = 'w-feedback';
        fb.textContent = n + ' of 8 criteria met. Check the missing features, especially that BAL eosinophils exceed 25% and that infection and drugs have been excluded.';
      } else {
        fb.className = 'w-feedback no';
        fb.textContent = n + ' of 8 criteria met. An unmet criterion — an alternative infection or drug, BAL eosinophils of 25% or less, or no steroid response — argues against acute eosinophilic pneumonia.';
      }
    };
    boxes.forEach((b) => b.addEventListener('change', update));
    update();
  }

  /* ------------------------------------------------------------------ widget 2
     Name the eosinophilic syndrome from four book-based cases. */
  const cls = document.querySelector('#w-classify .w-body');
  if (cls) {
    const labels = ['Acute eosinophilic pneumonia', 'Chronic eosinophilic pneumonia', 'EGPA', 'Hypereosinophilic syndrome'];
    const cases = [
      {
        text: 'A 28-year-old man, previously healthy, began vaping three weeks ago. He is febrile with diffuse infiltrates and hypoxemic respiratory failure; BAL shows 40% eosinophils, while the blood eosinophil count is normal.',
        answer: 0,
        why: 'Acute febrile illness, diffuse infiltrates, hypoxemic respiratory failure and BAL eosinophils >25% define acute eosinophilic pneumonia. Peripheral eosinophilia is often absent at presentation (it appears between 7 and 30 days). Chronic eosinophilic pneumonia is indolent in middle-aged women; EGPA needs asthma and vasculitis; HES needs blood eosinophils >1500/µL with organ damage.'
      },
      {
        text: 'A 45-year-old female nonsmoker with asthma has weeks of cough, night sweats and weight loss. The chest x-ray shows bilateral peripheral opacities; BAL eosinophils are ~60%.',
        answer: 1,
        why: 'The subacute course over weeks to months, female nonsmoker with asthma, peripheral/pleural-based opacities and mean BAL eosinophils of ~60% fit chronic eosinophilic pneumonia. It is not acute (no acute respiratory failure), not EGPA (no vasculitis or multi-organ disease) and not HES (eosinophilia is not >1500/µL with organ damage).'
      },
      {
        text: 'A 48-year-old with late-onset asthma develops mononeuritis multiplex (foot drop) and a purpuric rash. Blood eosinophils are 1200/µL and p-ANCA is positive.',
        answer: 2,
        why: 'Asthma plus peripheral eosinophilia >1000/µL plus neuropathy and palpable purpura is EGPA; the perinuclear ANCA pattern supports it. Acute and chronic eosinophilic pneumonia lack vasculitis, and HES is not defined by asthma and vasculitis, though it shares multi-organ involvement.'
      },
      {
        text: 'A 35-year-old man has persistent blood eosinophils of 2200/µL, myocarditis with a restrictive cardiomyopathy, and no secondary cause.',
        answer: 3,
        why: 'Persistent eosinophils >1500/µL with end-organ damage (myocarditis, restrictive cardiomyopathy) and no secondary cause define a hypereosinophilic syndrome. The eosinophilic pneumonias have pulmonary infiltrates rather than this systemic threshold, and EGPA requires asthma and vasculitis.'
      }
    ];

    cls.innerHTML = `
      <div class="w-row">
        <label for="w-cls-case">Case</label>
        <select id="w-cls-case" class="w-select">
          ${cases.map((c, i) => `<option value="${i}">Case ${i + 1}</option>`).join('')}
        </select>
      </div>
      <p class="w-note" id="w-cls-text">${cases[0].text}</p>
      <p class="w-note" id="w-cls-label">Which syndrome fits best?</p>
      <div class="w-choices" role="group" aria-labelledby="w-cls-label">
        ${labels.map((l, i) => `<button type="button" data-ans="${i}" aria-pressed="false">${l}</button>`).join('')}
      </div>
      <div class="w-feedback" id="w-cls-fb">Choose a diagnosis to see the reasoning.</div>`;

    const select = cls.querySelector('#w-cls-case');
    const text = cls.querySelector('#w-cls-text');
    const buttons = cls.querySelectorAll('.w-choices button');
    const fb = cls.querySelector('#w-cls-fb');
    if (!select || !text || !buttons.length || !fb) return;

    let chosen = null;
    const reset = () => {
      chosen = null;
      buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      fb.className = 'w-feedback';
      fb.textContent = 'Choose a diagnosis to see the reasoning.';
    };
    const showCase = () => {
      const i = Math.min(cases.length - 1, Math.max(0, parseInt(select.value, 10) || 0));
      text.textContent = cases[i].text;
      reset();
    };

    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        const i = Math.min(cases.length - 1, Math.max(0, parseInt(select.value, 10) || 0));
        const ans = parseInt(b.dataset.ans, 10);
        chosen = ans;
        buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        if (ans === cases[i].answer) {
          fb.className = 'w-feedback ok';
          fb.textContent = 'Correct. ' + cases[i].why;
        } else {
          fb.className = 'w-feedback no';
          fb.textContent = 'Not this one. The best answer is ' + labels[cases[i].answer] + '. ' + cases[i].why;
        }
      });
    });
    select.addEventListener('change', showCase);
    showCase();
  }
});
