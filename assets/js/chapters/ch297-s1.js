/* ch297-s1 widgets: a pleural/surgical procedure selector and a bronchoscopic sampling selector.
   Numbers and logic follow Harrison's 22e Chapter 297. */
Site.ready(() => {
  /* ---------- Widget 1: choose the pleural / surgical procedure ---------- */
  const pleural = document.querySelector('#w-pleural .w-body');
  if (pleural) {
    const cases = {
      tb: {
        label: 'Suspected TB, diffuse pleura',
        tool: 'Blind closed pleural biopsy',
        body: 'Closed pleural biopsy without ultrasound guidance is highly sensitive for pleural tuberculosis, because the pleura is diffusely involved and a random parietal pleural sample is likely to contain granulomas.',
        fb: 'An Abrams needle is the typical tool. Image guidance adds little when the disease is diffuse.',
        kind: 'ok'
      },
      focal: {
        label: 'Focal pleural nodule',
        tool: 'Image-guided closed pleural biopsy',
        body: 'Image-guided biopsy is most helpful for focal pleural abnormalities such as nodules, which are virtually pathognomonic of malignant involvement. Limited studies show yields around 80–90%, but performance falls without a specific abnormality to visualize.',
        fb: 'Of CT and ultrasound, only ultrasound is typically performed in real time during the biopsy.',
        kind: 'ok'
      },
      pleurodesis: {
        label: 'Parietal biopsy + pleurodesis',
        tool: 'Pleuroscopy (medical thoracoscopy)',
        body: 'Pleuroscopy accesses the pleural space through a single port for parietal pleural biopsy or limited therapy such as minor lysis of adhesions, thoracoscopic pleurodesis, or indwelling pleural catheter placement, usually under conscious sedation.',
        fb: 'This is the least invasive thoracoscopic option and the one an interventional pulmonologist typically performs.',
        kind: 'ok'
      },
      multifunction: {
        label: 'Lung biopsy + node sampling',
        tool: 'VATS or RATS',
        body: 'VATS and RATS use general anesthesia with single-lung ventilation and multiple entry ports, and add diagnostic and therapeutic possibilities including lung biopsy, lymph node sampling, lobectomy, decortication and creation of a pericardial window.',
        fb: 'More controlled than pleuroscopy, but more invasive: reserve it for the tasks a single port cannot do.',
        kind: 'ok'
      },
      clagett: {
        label: 'Chronic empyema, Clagett window',
        tool: 'Open thoracotomy',
        body: 'Open thoracotomy uses wider incisions and conventional surgical techniques, and adds tasks such as creation of a Clagett window for chronic bronchopleural fistula with empyema.',
        fb: 'This is the most invasive route, used when the open exposure itself is needed.',
        kind: 'ok'
      },
      nodes: {
        label: 'Negative EBUS, high suspicion',
        tool: 'Mediastinoscopy or mediastinotomy',
        body: 'Surgical access to the mediastinum samples mediastinal structures such as lymph nodes for staging. Surgery is no longer first-line for nodal sampling, but is recommended after negative needle-based sampling when suspicion for malignant nodal involvement remains sufficiently high.',
        fb: 'The needle comes first now; surgery is the backstop when the needle is negative but doubt persists.',
        kind: 'ok'
      }
    };

    pleural.innerHTML = `
      <p class="w-note" id="w-pleural-label">What does this patient need?</p>
      <div class="w-choices" role="group" aria-labelledby="w-pleural-label">
        <button type="button" data-case="tb" aria-pressed="true">Suspected TB, diffuse pleura</button>
        <button type="button" data-case="focal" aria-pressed="false">Focal pleural nodule</button>
        <button type="button" data-case="pleurodesis" aria-pressed="false">Parietal biopsy + pleurodesis</button>
        <button type="button" data-case="multifunction" aria-pressed="false">Lung biopsy + node sampling</button>
        <button type="button" data-case="clagett" aria-pressed="false">Chronic empyema, Clagett window</button>
        <button type="button" data-case="nodes" aria-pressed="false">Negative EBUS, high suspicion</button>
      </div>
      <div class="w-out">
        <div class="w-big" id="w-pleural-tool">Blind closed pleural biopsy</div>
        <p id="w-pleural-body">Closed pleural biopsy without ultrasound guidance is highly sensitive for pleural tuberculosis, because the pleura is diffusely involved and a random parietal pleural sample is likely to contain granulomas.</p>
      </div>
      <div class="w-feedback ok" id="w-pleural-fb">An Abrams needle is the typical tool. Image guidance adds little when the disease is diffuse.</div>`;

    const pbuttons = pleural.querySelectorAll('.w-choices button');
    const ptool = pleural.querySelector('#w-pleural-tool');
    const pbody = pleural.querySelector('#w-pleural-body');
    const pfb = pleural.querySelector('#w-pleural-fb');
    if (!ptool || !pbody || !pfb) return;

    function pshow(key) {
      const c = cases[key] || cases.tb;
      ptool.textContent = c.tool;
      pbody.textContent = c.body;
      pfb.className = 'w-feedback ' + c.kind;
      pfb.textContent = c.fb;
    }

    pbuttons.forEach((b) => {
      b.addEventListener('click', () => {
        pbuttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        pshow(b.dataset.case || 'tb');
      });
    });
  }

  /* ---------- Widget 2: which bronchoscopic sample? ---------- */
  const sampling = document.querySelector('#w-sampling .w-body');
  if (sampling) {
    const cases = {
      mediastinal: {
        label: 'Mediastinal node staging',
        tool: 'EBUS-TBNA',
        body: 'A convex ultrasound probe at the tip of a flexible bronchoscope shows the node in real time; the needle passes through the airway wall into the mediastinal target. Sensitivity is ~90% for epithelial malignancy, ~70% for lymphoma and at least 80% for sarcoidosis, and the aspirate can be sent for immunostaining or genetic testing.',
        fb: 'This has largely replaced surgical lymph node sampling. Reserve mediastinoscopy for a negative needle sample when suspicion remains high.',
        kind: 'ok'
      },
      peripheral: {
        label: '9-mm peripheral nodule',
        tool: 'Guided peripheral bronchoscopy',
        body: 'Navigate (electromagnetic or virtual bronchoscopy), localize (radial EBUS, fluoroscopy or cone-beam CT) and sample (forceps, brush or needle). A concentric radial EBUS image — lesion centred on the airway — predicts a high yield, and TBNA has the highest diagnostic sensitivity for malignant nodules.',
        fb: 'Robotic platforms, approved by the FDA in 2018, add stability and reach in the periphery. Cryobiopsy of discrete peripheral lesions is promising but still limited evidence.',
        kind: 'ok'
      },
      secretions: {
        label: 'Secretions for culture and cytology',
        tool: 'Bronchoalveolar lavage',
        body: 'Wedge the scope in a distal airway to stop fluid escaping, instil sterile saline or distilled water in one to three aliquots of ~50 mL, then suction. This is the gold standard for respiratory secretions and avoids salivary contamination.',
        fb: 'If alveolar hemorrhage is suspected, repeat lavage at the same site: rising red cell counts and bloodier returns support the diagnosis.',
        kind: 'ok'
      },
      mucosa: {
        label: 'Abnormal bronchial mucosa',
        tool: 'Endobronchial biopsy',
        body: 'Forceps sample the abnormal bronchial mucosa and submucosa for histopathology — the route to diagnosing endobronchial sarcoidosis or amyloidosis. Brushing samples the mucosal biofilm for microbiology or the epithelial layer for cytology.',
        fb: 'In a smoker with a lung nodule and a nondiagnostic bronchoscopy, brushings can feed a gene-expression classifier that estimates cancer probability.',
        kind: 'ok'
      },
      diffuse: {
        label: 'Diffuse parenchymal disease',
        tool: 'Transbronchial cryobiopsy',
        body: 'A cryoprobe freezes a piece of parenchyma so it adheres, then the probe and scope are pulled back and the frozen tissue is removed. Yield is higher than forceps biopsy for diffuse disease such as idiopathic pulmonary fibrosis.',
        fb: 'The price is a higher risk of major bleeding and pneumothorax; a rigid bronchoscope may be kept as a precaution for a secure airway.',
        kind: ''
      },
      rejection: {
        label: 'Post-transplant rejection',
        tool: 'Transbronchial forceps biopsy',
        body: 'Random parenchymal sampling, positioned with fluoroscopy or tactile feedback into the subpleural lung. At least five distinct pieces of alveolated lung tissue are needed for formal diagnosis of acute cellular rejection.',
        fb: 'Three samples are adequate for optimizing sensitivity in malignant nodules — a different target with a different number.',
        kind: 'ok'
      }
    };

    sampling.innerHTML = `
      <p class="w-note" id="w-samp-label">What are you trying to sample?</p>
      <div class="w-choices" role="group" aria-labelledby="w-samp-label">
        <button type="button" data-case="mediastinal" aria-pressed="true">Mediastinal node staging</button>
        <button type="button" data-case="peripheral" aria-pressed="false">9-mm peripheral nodule</button>
        <button type="button" data-case="secretions" aria-pressed="false">Secretions for culture</button>
        <button type="button" data-case="mucosa" aria-pressed="false">Abnormal bronchial mucosa</button>
        <button type="button" data-case="diffuse" aria-pressed="false">Diffuse parenchymal disease</button>
        <button type="button" data-case="rejection" aria-pressed="false">Post-transplant rejection</button>
      </div>
      <div class="w-out">
        <div class="w-big" id="w-samp-tool">EBUS-TBNA</div>
        <p id="w-samp-body">A convex ultrasound probe at the tip of a flexible bronchoscope shows the node in real time; the needle passes through the airway wall into the mediastinal target. Sensitivity is ~90% for epithelial malignancy, ~70% for lymphoma and at least 80% for sarcoidosis, and the aspirate can be sent for immunostaining or genetic testing.</p>
      </div>
      <div class="w-feedback ok" id="w-samp-fb">This has largely replaced surgical lymph node sampling. Reserve mediastinoscopy for a negative needle sample when suspicion remains high.</div>`;

    const buttons = sampling.querySelectorAll('.w-choices button');
    const tool = sampling.querySelector('#w-samp-tool');
    const body = sampling.querySelector('#w-samp-body');
    const fb = sampling.querySelector('#w-samp-fb');
    if (!tool || !body || !fb) return;

    function show(key) {
      const c = cases[key] || cases.mediastinal;
      tool.textContent = c.tool;
      body.textContent = c.body;
      fb.className = 'w-feedback ' + c.kind;
      fb.textContent = c.fb;
    }

    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        show(b.dataset.case || 'mediastinal');
      });
    });
  }
});
