/* Page widget: a CTD-ILD pattern matcher (Airway Tree theme).
   Every case, every finding and every explanation comes from Harrison's Chap. 304
   (pages on ILD associated with connective tissue disease, granulomatous ILDs). */
Site.ready(() => {
  const root = document.querySelector('#w-classify .w-body');
  if (!root) return;

  const LABELS = {
    ssc: 'Systemic sclerosis (SSc)',
    ra: 'Rheumatoid arthritis (RA)',
    myo: 'Anti-synthetase syndrome (dermatomyositis/polymyositis)',
    gpa: 'Granulomatosis with polyangiitis (GPA)',
    eg: 'Eosinophilic GPA (Churg-Strauss syndrome)',
    hp: 'Hypersensitivity pneumonitis (HP)',
    fpf: 'Familial pulmonary fibrosis (MUC5B variant)'
  };

  const CASES = [
    {
      id: 'ssc',
      text: 'A 54-year-old woman with diffuse cutaneous systemic sclerosis has exertional breathlessness and reflux. HRCT shows a NSIP-like pattern, a dilated esophagus and an enlarged pulmonary artery.',
      ans: 'ssc',
      why: 'ILD is the most common pulmonary manifestation of SSc and occurs in ~50% of patients with diffuse disease. A dilated esophagus and pulmonary artery enlargement are additional HRCT findings, and the COP/DAD patterns can reflect aspiration from esophageal dysmotility.'
    },
    {
      id: 'ra',
      text: 'A 66-year-old man with seropositive rheumatoid arthritis, a 40-pack-year smoking history and only mild joint disease has a UIP pattern on HRCT.',
      ans: 'ra',
      why: 'RA-ILD is more frequent in males and in patients with tobacco exposure, and UIP is the most common imaging pattern. Clinically evident disease is ~10% of the RA population, but 40–50% have radiologic abnormalities — and a UIP pattern is associated with reduced survival.'
    },
    {
      id: 'myo',
      text: 'A 47-year-old woman has proximal muscle weakness, mechanic’s hands, Raynaud’s phenomenon, fever and arthritis, with anti-Jo-1 antibodies and a NSIP pattern on HRCT.',
      ans: 'myo',
      why: 'The anti-synthetase syndrome is defined by positive anti-synthetase antibodies, myositis, fever, Raynaud’s phenomenon, mechanic’s hands, arthritis and progressive ILD. ILD is present in up to 45% of patients with positive anti-synthetase antibodies, and NSIP is a common pattern.'
    },
    {
      id: 'gpa',
      text: 'A 55-year-old man has haemoptysis, nasal crusting, sinusitis and a rising creatinine. HRCT shows nodules, patchy ground-glass opacities and hilar lymphadenopathy.',
      ans: 'gpa',
      why: 'GPA is a granulomatous vasculitis that commonly affects the lung (small to medium-sized vessels), ears, nose, throat and kidney (glomerulonephritis). Haemoptysis can be a presenting symptom, and nodules, patchy ground-glass or consolidative opacities and hilar lymphadenopathy are common imaging findings.'
    },
    {
      id: 'eg',
      text: 'A 38-year-old woman with long-standing asthma and chronic sinusitis has peripheral blood eosinophilia. HRCT shows peripheral consolidative opacities that have moved between scans, and small pleural effusions.',
      ans: 'eg',
      why: 'Eosinophilic GPA (Churg-Strauss syndrome) is a granulomatous vasculitis with eosinophilic infiltrates in small to medium-sized vessels. Chronic sinusitis, asthma and peripheral blood eosinophilia are frequent, and peripheral migratory consolidations with small pleural effusions are typical on imaging.'
    },
    {
      id: 'hp',
      text: 'A 60-year-old bird breeder has breathlessness and a granulomatous reaction on lung biopsy after years of exposure to bird feathers.',
      ans: 'hp',
      why: 'HP is a granulomatous reaction due to inhalation of organic dusts — bird fancier’s lung follows exposure to bird feathers — or inorganic dusts such as coal dust (coal worker’s pneumoconiosis).'
    },
    {
      id: 'fpf',
      text: 'A 70-year-old man has IPF with no features of a connective tissue disease; his brother also has pulmonary fibrosis, and one copy of the MUC5B promoter variant is detected.',
      ans: 'fpf',
      why: 'Family studies of FPF show that unique IIPs cosegregate with variants known to be associated with IPF. One copy of the MUC5B promoter variant is present in ~20% of Caucasian populations and 35–45% of patients with IPF, conferring an approximate sixfold increase in risk.'
    }
  ];

  root.innerHTML = `
    <p class="w-note">Choose a case, then choose the diagnosis. Each case uses only findings described in this section.</p>
    <div class="w-choices" id="w-case-btns" role="group" aria-label="Choose a case"></div>
    <div class="w-out">
      <p id="w-case" class="w-note">No case chosen yet.</p>
    </div>
    <p class="w-note" id="w-dx-label">Your diagnosis</p>
    <div class="w-choices" id="w-dx-btns" role="group" aria-labelledby="w-dx-label"></div>
    <div class="w-feedback" id="w-fb">Pick a case, then a diagnosis to see the reasoning.</div>`;

  const caseBtns = root.querySelector('#w-case-btns');
  const dxBtns = root.querySelector('#w-dx-btns');
  const caseOut = root.querySelector('#w-case');
  const fb = root.querySelector('#w-fb');
  if (!caseBtns || !dxBtns || !caseOut || !fb) return;

  let current = null;

  CASES.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Case ' + (i + 1);
    b.setAttribute('aria-pressed', 'false');
    b.dataset.case = c.id;
    caseBtns.appendChild(b);
  });

  Object.keys(LABELS).forEach((key) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = LABELS[key];
    b.setAttribute('aria-pressed', 'false');
    b.dataset.dx = key;
    dxBtns.appendChild(b);
  });

  function pickCase(id) {
    current = CASES.find((c) => c.id === id) || null;
    Array.from(caseBtns.children).forEach((b) => {
      b.setAttribute('aria-pressed', String(!!current && b.dataset.case === current.id));
    });
    Array.from(dxBtns.children).forEach((b) => b.setAttribute('aria-pressed', 'false'));
    caseOut.textContent = current ? current.text : 'No case chosen yet.';
    fb.className = 'w-feedback';
    fb.textContent = current
      ? 'Now choose the diagnosis that best fits these findings.'
      : 'Pick a case, then a diagnosis to see the reasoning.';
  }

  function pickDiagnosis(dx) {
    if (!current) {
      fb.className = 'w-feedback';
      fb.textContent = 'Choose a case first — the reasoning depends on the findings.';
      return;
    }
    Array.from(dxBtns.children).forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.dx === dx));
    });
    if (dx === current.ans) {
      fb.className = 'w-feedback ok';
      fb.textContent = 'Correct — ' + LABELS[current.ans] + '. ' + current.why;
    } else {
      fb.className = 'w-feedback no';
      fb.textContent = 'Not the best fit. The findings point to ' + LABELS[current.ans] + '. ' + current.why;
    }
  }

  caseBtns.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-case]');
    if (b) pickCase(b.dataset.case);
  });
  dxBtns.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-dx]');
    if (b) pickDiagnosis(b.dataset.dx);
  });

  pickCase(null);
});
