/* Chapter 305 widgets — pleural effusion and pneumothorax (Airway Tree theme).
   All thresholds and management statements are the book's:
   exudate = protein ratio >0.5 OR LDH ratio >0.6 OR pleural LDH > two-thirds serum ULN;
   PPE drainage factors in increasing importance: loculation, pH <7.20, glucose <3.3 mmol/L
   (<60 mg/dL), positive Gram's stain/culture, gross pus; LDH >900 IU/L also suggests evacuation. */
Site.ready(() => {
  /* ---------------------------------------------------------------- Light's criteria */
  (() => {
    const root = document.querySelector('#w-exudate .w-body');
    if (!root) return;

    root.innerHTML = `
      <div class="w-grid">
        <div>
          <p class="w-note">Tick every criterion the pleural fluid meets. An exudate meets <strong>at least one</strong>; a transudate meets none.</p>
          <label class="w-check"><input type="checkbox" id="w-ex-protein"> Pleural fluid protein/serum protein &gt;0.5</label>
          <label class="w-check"><input type="checkbox" id="w-ex-ldh"> Pleural fluid LDH/serum LDH &gt;0.6</label>
          <label class="w-check"><input type="checkbox" id="w-ex-ldhabs"> Pleural fluid LDH more than two-thirds the normal upper limit for serum</label>
          <label class="w-check"><input type="checkbox" id="w-ex-clinical"> The clinical picture suggests a transudative cause (heart failure, cirrhosis)</label>
        </div>
        <div>
          <div class="w-out" aria-live="polite">
            <div class="w-big" id="w-ex-result">Transudate</div>
            <p class="w-note" id="w-ex-count">0 of 3 criteria met</p>
            <div class="alveoli" id="w-ex-alv" aria-hidden="true"><i></i><i></i><i></i></div>
          </div>
          <div class="w-feedback" id="w-ex-fb">No criterion is met, so this is a transudate.</div>
        </div>
      </div>`;

    const boxes = ['#w-ex-protein', '#w-ex-ldh', '#w-ex-ldhabs'].map((s) => root.querySelector(s));
    const clinical = root.querySelector('#w-ex-clinical');
    const result = root.querySelector('#w-ex-result');
    const count = root.querySelector('#w-ex-count');
    const alv = root.querySelectorAll('#w-ex-alv i');
    const fb = root.querySelector('#w-ex-fb');
    if (!boxes[0] || !clinical || !result || !count || !fb) return;

    const update = () => {
      const met = boxes.filter((b) => b && b.checked).length;
      result.textContent = met > 0 ? 'Exudate' : 'Transudate';
      count.textContent = met + ' of 3 criteria met';
      alv.forEach((dot, i) => dot.classList.toggle('on', i < met));

      if (met > 0 && clinical.checked) {
        fb.className = 'w-feedback no';
        fb.textContent = 'Light’s criteria call this an exudate, but the clinical picture is transudative. Think pseudoexudate: ~25% of transudates are misread this way. Serum–pleural protein gradient >3.1 g/dL and albumin gradient >1.2 g/dL together identify them (100% sensitivity in heart failure, 99% in hepatothorax).';
      } else if (met > 0) {
        fb.className = 'w-feedback ok';
        fb.textContent = 'At least one criterion is met, so the fluid is an exudate. Additional diagnostic procedures are indicated to define the cause.';
      } else if (clinical.checked) {
        fb.className = 'w-feedback ok';
        fb.textContent = 'No criterion is met: a transudate, consistent with the clinical picture of altered systemic hydrostatic–oncotic pressures.';
      } else {
        fb.className = 'w-feedback';
        fb.textContent = 'No criterion is met, so this is a transudate — transudative effusions meet none of the three criteria.';
      }
    };
    boxes.forEach((b) => b && b.addEventListener('change', update));
    clinical.addEventListener('change', update);
    update();
  })();

  /* ---------------------------------------------------------------- PPE drainage */
  (() => {
    const root = document.querySelector('#w-ppe .w-body');
    if (!root) return;

    root.innerHTML = `
      <div class="w-grid">
        <div>
          <p class="w-note">Tick every feature present. The first five are listed in <strong>increasing order of importance</strong>.</p>
          <label class="w-check"><input type="checkbox" id="w-ppe-loc"> Loculated pleural fluid</label>
          <label class="w-check"><input type="checkbox" id="w-ppe-ph"> Pleural fluid pH &lt;7.20</label>
          <label class="w-check"><input type="checkbox" id="w-ppe-glu"> Pleural fluid glucose &lt;3.3 mmol/L (&lt;60 mg/dL)</label>
          <label class="w-check"><input type="checkbox" id="w-ppe-gram"> Positive Gram’s stain or culture of the pleural fluid</label>
          <label class="w-check"><input type="checkbox" id="w-ppe-pus"> Gross pus in the pleural space</label>
          <label class="w-check"><input type="checkbox" id="w-ppe-ldh"> Pleural fluid LDH &gt;900 IU/L</label>
        </div>
        <div>
          <div class="w-out" aria-live="polite">
            <div class="w-big" id="w-ppe-result">No listed factor</div>
            <p class="w-note" id="w-ppe-count">0 of 6 features present</p>
            <div class="alveoli" id="w-ppe-alv" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
          </div>
          <div class="w-feedback" id="w-ppe-fb">No listed factor is present, so none of the book’s criteria for more advanced intervention is met.</div>
        </div>
      </div>`;

    const ids = ['#w-ppe-loc', '#w-ppe-ph', '#w-ppe-glu', '#w-ppe-gram', '#w-ppe-pus', '#w-ppe-ldh'];
    const boxes = ids.map((s) => root.querySelector(s));
    const result = root.querySelector('#w-ppe-result');
    const count = root.querySelector('#w-ppe-count');
    const alv = root.querySelectorAll('#w-ppe-alv i');
    const fb = root.querySelector('#w-ppe-fb');
    if (!boxes[0] || !result || !count || !fb) return;

    const update = () => {
      const met = boxes.filter((b) => b && b.checked).length;
      const flagged = met > 0;
      result.textContent = flagged ? 'Evacuation indicated' : 'No listed factor';
      count.textContent = met + ' of 6 features present';
      alv.forEach((dot, i) => dot.classList.toggle('on', i < met));

      if (boxes[4] && boxes[4].checked) {
        fb.className = 'w-feedback no';
        fb.textContent = 'Gross pus is the strongest of the ranked factors and defines an empyema. Evacuation is indicated; if the fluid is fibrinopurulent and cannot be completely drained, consider a chest tube with tissue plasminogen activator 10 mg plus deoxyribonuclease 5 mg, or thoracoscopy, and surgical decortication if those are ineffective.';
      } else if (flagged) {
        fb.className = 'w-feedback ok';
        fb.textContent = 'At least one factor predicts the need for evacuation by more advanced intervention. If the fluid is fibrinopurulent and cannot be completely drained by thoracentesis, consider a chest tube with tissue plasminogen activator 10 mg plus deoxyribonuclease 5 mg, or thoracoscopy with breakdown of adhesions.';
      } else {
        fb.className = 'w-feedback';
        fb.textContent = 'No listed factor is present, so none of the book’s criteria for more advanced intervention is met.';
      }
    };
    boxes.forEach((b) => b && b.addEventListener('change', update));
    update();
  })();

  /* ---------------------------------------------------------------- pneumothorax */
  (() => {
    const root = document.querySelector('#w-pneumothorax .w-body');
    if (!root) return;

    root.innerHTML = `
      <div class="w-grid">
        <div>
          <p class="w-note" id="w-pnx-label">Choose the type of pneumothorax</p>
          <div class="w-choices" role="group" aria-labelledby="w-pnx-label">
            <button type="button" data-pnx="primary" aria-pressed="true">Primary spontaneous</button>
            <button type="button" data-pnx="secondary" aria-pressed="false">Secondary</button>
            <button type="button" data-pnx="traumatic" aria-pressed="false">Traumatic or iatrogenic</button>
            <button type="button" data-pnx="tension" aria-pressed="false">Tension</button>
          </div>
          <label class="w-check" id="w-pnx-mild-wrap"><input type="checkbox" id="w-pnx-mild"> Asymptomatic or minimally symptomatic, with a good support system</label>
        </div>
        <div>
          <div class="w-out" aria-live="polite">
            <div class="w-big" id="w-pnx-result">Primary spontaneous</div>
            <p class="w-note" id="w-pnx-count">Absent lung disease, no trauma</p>
          </div>
          <div class="w-feedback" id="w-pnx-fb"></div>
        </div>
      </div>`;

    const buttons = Array.from(root.querySelectorAll('.w-choices button'));
    const mildWrap = root.querySelector('#w-pnx-mild-wrap');
    const mild = root.querySelector('#w-pnx-mild');
    const result = root.querySelector('#w-pnx-result');
    const count = root.querySelector('#w-pnx-count');
    const fb = root.querySelector('#w-pnx-fb');
    if (!buttons.length || !mildWrap || !mild || !result || !count || !fb) return;

    let type = 'primary';

    const update = () => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pnx === type)));
      mildWrap.style.display = type === 'primary' ? '' : 'none';

      if (type === 'primary') {
        result.textContent = 'Primary spontaneous';
        count.textContent = 'Absent lung disease, no trauma';
        if (mild.checked) {
          fb.className = 'w-feedback ok';
          fb.textContent = 'Careful observation is an option, and low-risk patients with a good support system can be managed as outpatients. Otherwise the initial treatment is needle aspiration or tube drainage. About one-half recur; surgery is almost 100% successful at prevention.';
        } else {
          fb.className = 'w-feedback ok';
          fb.textContent = 'Needle aspiration or tube drainage. If the lung does not expand or the pneumothorax recurs, thoracoscopy with stapling of blebs and pleurodesis is usually indicated.';
        }
      } else if (type === 'secondary') {
        result.textContent = 'Secondary';
        count.textContent = 'Underlying lung disease present';
        fb.className = 'w-feedback ok';
        fb.textContent = 'Nearly all patients should be treated with tube drainage. Many will need thoracoscopy or thoracotomy with stapling of blebs and surgical pleurodesis. If the patient is not a good operative candidate or refuses surgery, chemical pleurodesis should be considered.';
      } else if (type === 'traumatic') {
        result.textContent = 'Traumatic';
        count.textContent = 'Penetrating or nonpenetrating injury';
        fb.className = 'w-feedback ok';
        fb.textContent = 'Tube drainage unless the pneumothorax is very small. For a hemopneumothorax, one tube may go in the superior part of the hemithorax to evacuate air and another in the inferior part to remove blood. Iatrogenic cases are often managed with supplemental oxygen or aspiration, then tube drainage if unsuccessful.';
      } else {
        result.textContent = 'Tension';
        count.textContent = 'Positive pleural pressure throughout the respiratory cycle';
        fb.className = 'w-feedback no';
        fb.textContent = 'A medical emergency: insert a large-bore needle through the second anterior intercostal space (the book’s site), confirm by the escape of large amounts of gas, and leave it in place until a chest tube is inserted. Current ATLS guidance uses a different needle length and site — see the correction above.';
      }
    };

    buttons.forEach((b) => b.addEventListener('click', () => {
      type = b.dataset.pnx || 'primary';
      update();
    }));
    mild.addEventListener('change', update);
    update();
  })();
});
