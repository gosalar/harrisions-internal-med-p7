/* ch304-s1 widgets: HRCT pattern matcher and symptom-tempo sorter.
   Every diagnosis, clue and mortality figure comes from Harrison's 22e Chap. 304
   (Table 304-1, Figure 304-2, and the section on duration of symptoms). */
Site.ready(() => {
  /* ------------------------------------------------------------ HRCT pattern matcher */
  (() => {
    const root = document.querySelector('#w-pattern .w-body');
    if (!root) return;
    const select = root.querySelector('#w-pat-select');
    const name = root.querySelector('#w-pat-name');
    const clue = root.querySelector('#w-pat-clue');
    const fb = root.querySelector('#w-pat-fb');
    if (!select || !name || !clue || !fb) return;

    const data = {
      uip: {
        name: 'Idiopathic pulmonary fibrosis (IPF)',
        clue: 'Subpleural reticular change with a posterior basal predominance, honeycombing and traction bronchiectasis: the classic UIP pattern, considered diagnostic in the right clinical context.',
        fb: 'Clinical course in Table 304-1: 50% 3- to 5-year mortality.'
      },
      nsip: {
        name: 'Nonspecific interstitial pneumonia (NSIP)',
        clue: 'Peripheral subpleural ground-glass and reticular patterns with traction bronchiectasis; honeycombing is rare, and HRCT is not diagnostic.',
        fb: 'Clinical course in Table 304-1: 18% 5-year mortality.'
      },
      rb: {
        name: 'Respiratory bronchiolitis–associated ILD (RB-ILD)',
        clue: 'Diffuse patchy centrilobular ground-glass nodules, with a strong association with smoking.',
        fb: 'Clinical course in Table 304-1: 25% 7-year mortality.'
      },
      ssc: {
        name: 'Systemic sclerosis–associated ILD',
        clue: 'A UIP or NSIP pattern with a dilated esophagus, occasional mediastinal calcifications and pulmonary vascular enlargement; rales can be the only chest finding.',
        fb: 'Clinical course in Table 304-1: 20–30% 10-year mortality.'
      },
      sarc: {
        name: 'Sarcoidosis',
        clue: 'Mediastinal and hilar lymphadenopathy with peribronchovascular reticular-nodular findings; the chest examination can be normal.',
        fb: 'Clinical course in Table 304-1: generally low mortality, but it varies by state.'
      },
      cop: {
        name: 'Cryptogenic organizing pneumonia (COP)',
        clue: 'Patchy, sometimes migratory subpleural consolidation with ground-glass opacity; a rim of subpleural sparing is the reversed halo or atoll sign.',
        fb: 'COP is not listed in Table 304-1. It often presents as a subacute flulike illness and is commonly mistaken for pneumonia.'
      }
    };

    const show = (key) => {
      const d = data[key] || data.uip;
      name.textContent = d.name;
      clue.textContent = d.clue;
      fb.textContent = d.fb;
    };

    select.addEventListener('change', () => show(select.value));
    show(select.value);
  })();

  /* ------------------------------------------------------------ symptom-tempo sorter */
  (() => {
    const root = document.querySelector('#w-tempo .w-body');
    if (!root) return;
    const name = root.querySelector('#w-tempo-name');
    const list = root.querySelector('#w-tempo-list');
    const fb = root.querySelector('#w-tempo-fb');
    const buttons = root.querySelectorAll('.w-choices button');
    if (!name || !list || !fb || !buttons.length) return;

    const data = {
      acute: {
        name: 'Acute: days to weeks',
        list: 'Consider eosinophilic pneumonia, acute interstitial pneumonia (AIP), hypersensitivity pneumonitis, or granulomatosis with polyangiitis (GPA). An acute exacerbation of IPF can also be the first presentation.',
        fb: 'Acute ILD is unusual and is commonly misdiagnosed as pneumonia, a COPD exacerbation, or heart failure.'
      },
      subacute: {
        name: 'Subacute: weeks to months',
        list: 'Most ILDs can present subacutely. In the right context, consider sarcoidosis, CTD-associated ILD, drug-induced ILD, or COP.',
        fb: 'A subacute presentation is defined here as weeks to months.'
      },
      chronic: {
        name: 'Chronic: months to years',
        list: 'The chronic indolent pattern is the most common presentation of ILD, typified by IPF.',
        fb: 'A chronic indolent course (months to years) is typified by IPF.'
      }
    };

    const show = (key) => {
      const d = data[key] || data.subacute;
      name.textContent = d.name;
      list.textContent = d.list;
      fb.textContent = d.fb;
    };

    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        show(b.dataset.t);
      });
    });
    show('subacute');
  })();
});
