/* ch306-s1 widgets: mediastinal mass localizer and acute mediastinitis
   source-to-next-step matcher. Every fact and cut-off comes from
   Harrison's 22e Chap. 306 (Table 306-1 and the text of the chapter). */
Site.ready(() => {
  /* ------------------------------------------------------- mass localizer */
  (() => {
    const root = document.querySelector('#w-localize .w-body');
    if (!root) return;

    root.innerHTML = `
      <div class="w-grid">
        <div>
          <label class="w-note" for="w-lesion">Choose a lesion</label>
          <select id="w-lesion" class="w-select">
            <option value="thymoma">Thymoma</option>
            <option value="teratoma">Teratoma</option>
            <option value="goiter">Intrathoracic goiter</option>
            <option value="bronchogenic">Bronchogenic cyst</option>
            <option value="pericardial">Pericardial cyst</option>
            <option value="neurogenic">Neurogenic tumour</option>
          </select>
          <p class="w-note" id="w-comp-label">Which compartment does it belong to?</p>
          <div class="w-choices" role="group" aria-labelledby="w-comp-label">
            <button type="button" data-comp="anterior" aria-pressed="false">Anterior</button>
            <button type="button" data-comp="middle" aria-pressed="false">Middle</button>
            <button type="button" data-comp="posterior" aria-pressed="false">Posterior</button>
          </div>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-comp-out">Make a choice</div>
            <p class="w-note" id="w-comp-detail">Each compartment has its own characteristic lesions — start there.</p>
          </div>
          <div class="w-feedback" id="w-comp-fb">Pick a lesion, then choose the compartment.</div>
        </div>
      </div>`;

    const select = root.querySelector('#w-lesion');
    const buttons = root.querySelectorAll('.w-choices button');
    const out = root.querySelector('#w-comp-out');
    const detail = root.querySelector('#w-comp-detail');
    const fb = root.querySelector('#w-comp-fb');
    if (!select || !buttons.length || !out || !detail || !fb) return;

    const lesions = {
      thymoma: {
        comp: 'anterior',
        name: 'Thymoma',
        detail: 'The most common neoplasm in the anterior mediastinum. Look for paraneoplastic syndromes, especially myasthenia gravis with serum anti-acetylcholine receptor antibodies. Localized early thymic carcinoma is treated by surgical resection.'
      },
      teratoma: {
        comp: 'anterior',
        name: 'Teratoma',
        detail: 'The most common type of germ cell tumour: a multilobulated cystic lesion containing fat, soft tissue and calcium. Symptomatic teratomas are resected; α fetoprotein and β-human chorionic gonadotropin separate seminomatous from nonseminomatous tumours.'
      },
      goiter: {
        comp: 'anterior',
        name: 'Intrathoracic goiter',
        detail: 'A thyroid mass in the anterior mediastinum. Scintigraphy with radioactive iodine can establish the diagnosis, and mediastinal goiters are treated by surgical resection.'
      },
      bronchogenic: {
        comp: 'middle',
        name: 'Bronchogenic cyst',
        detail: 'A benign middle mediastinal mass arising from abnormal ventral foregut budding.'
      },
      pericardial: {
        comp: 'middle',
        name: 'Pericardial cyst',
        detail: 'A benign middle mediastinal mass arising from abnormal fusion of pericardial recesses.'
      },
      neurogenic: {
        comp: 'posterior',
        name: 'Neurogenic tumour',
        detail: 'The most common cause of posterior mediastinal tumours. They arise from peripheral, autonomic or paraganglionic nervous systems and are often benign.'
      }
    };

    let chosen = null;

    const update = () => {
      const item = lesions[select.value] || lesions.thymoma;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(chosen === b.dataset.comp)));
      if (!chosen) {
        out.textContent = 'Make a choice';
        detail.textContent = item.name + ': each compartment has its own characteristic lesions — start there.';
        fb.className = 'w-feedback';
        fb.textContent = 'Pick a lesion, then choose the compartment.';
        return;
      }
      if (chosen === item.comp) {
        out.textContent = item.comp.charAt(0).toUpperCase() + item.comp.slice(1);
        fb.className = 'w-feedback ok';
        fb.textContent = 'Correct. ' + item.name + ' belongs to the ' + item.comp + ' compartment.';
      } else {
        out.textContent = 'Not this compartment';
        fb.className = 'w-feedback no';
        fb.textContent = 'Not quite — ' + item.name + ' belongs to the ' + item.comp + ' compartment, not the ' + chosen + ' compartment.';
      }
      detail.textContent = item.detail;
    };

    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        chosen = b.dataset.comp || null;
        update();
      });
    });
    select.addEventListener('change', () => {
      chosen = null;
      update();
    });
    update();
  })();

  /* --------------------------------------------------- acute mediastinitis */
  (() => {
    const root = document.querySelector('#w-mediastinitis .w-body');
    if (!root) return;

    root.innerHTML = `
      <div class="w-grid">
        <div>
          <label class="w-note" for="w-am-scene">Clinical scenario</label>
          <select id="w-am-scene" class="w-select">
            <option value="esophageal">Acutely ill with chest pain and dyspnea after esophagoscopy</option>
            <option value="sternotomy">Wound drainage and sepsis after median sternotomy</option>
          </select>
          <p class="w-note" id="w-am-label">What is the appropriate step?</p>
          <div class="w-choices" role="group" aria-labelledby="w-am-label">
            <button type="button" data-step="repair" aria-pressed="false">Explore, repair the tear, drain pleural space and mediastinum</button>
            <button type="button" data-step="aspirate" aria-pressed="false">Needle aspiration, then drainage, debridement and parenteral antibiotics</button>
            <button type="button" data-step="oxygen" aria-pressed="false">Chest radiograph and high-concentration oxygen; usually no other treatment</button>
          </div>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-am-out">Match the source</div>
            <p class="w-note" id="w-am-detail">The cause decides the operation.</p>
          </div>
          <div class="w-feedback" id="w-am-fb">Choose a scenario, then the next step.</div>
        </div>
      </div>`;

    const select = root.querySelector('#w-am-scene');
    const buttons = root.querySelectorAll('.w-choices button');
    const out = root.querySelector('#w-am-out');
    const detail = root.querySelector('#w-am-detail');
    const fb = root.querySelector('#w-am-fb');
    if (!select || !buttons.length || !out || !detail || !fb) return;

    const correct = { esophageal: 'repair', sternotomy: 'aspirate' };
    const steps = {
      repair: 'Exploration of the mediastinum with primary repair of the esophageal tear and drainage of the pleural space and the mediastinum.',
      aspirate: 'Mediastinal needle aspiration establishes the diagnosis; treatment is immediate drainage, debridement and parenteral antibiotic therapy.',
      oxygen: 'This is the management of pneumomediastinum, not acute mediastinitis.'
    };

    let chosen = null;

    const update = () => {
      const scene = select.value;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(chosen === b.dataset.step)));
      if (!chosen) {
        out.textContent = 'Match the source';
        detail.textContent = scene === 'esophageal'
          ? 'Esophageal rupture has spilled esophageal contents into the mediastinum.'
          : 'Post-sternotomy mediastinitis presents most often with wound drainage.';
        fb.className = 'w-feedback';
        fb.textContent = 'Choose a scenario, then the next step.';
        return;
      }
      if (chosen === correct[scene]) {
        out.textContent = 'Correct step';
        fb.className = 'w-feedback ok';
        fb.textContent = 'Correct. ' + steps[chosen];
      } else {
        out.textContent = 'Not the best step';
        fb.className = 'w-feedback no';
        fb.textContent = steps[chosen] + ' The right step here is: ' + steps[correct[scene]];
      }
      detail.textContent = scene === 'esophageal'
        ? 'Esophageal rupture is treated by exploration, primary repair and drainage of the pleural space and mediastinum.'
        : 'Post-sternotomy mediastinitis has an incidence of 0.4–5.0%, and mortality still exceeds 20% despite treatment.';
    };

    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        chosen = b.dataset.step || null;
        update();
      });
    });
    select.addEventListener('change', () => {
      chosen = null;
      update();
    });
    update();
  })();
});
