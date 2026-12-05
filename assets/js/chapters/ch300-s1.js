/* ch300-s1 widgets — Part 7 Airway Tree theme.
   1. Particle deposition explorer: size bands and cut-offs from the book.
   2. Toxic-agent reader: rows of Table 300-2, read out as an instrument.
   3. Exposure-to-diagnosis drill: seven scenarios built from the page. */
Site.ready(() => {
  /* ------------------------------------------------------------------ */
  /* 1. Where an inhaled particle lands                                  */
  /* ------------------------------------------------------------------ */
  const depRoot = document.querySelector('#w-deposition .w-body');
  if (depRoot) {
    depRoot.innerHTML = `
      <div class="w-grid">
        <div>
          <div class="w-row">
            <label for="w-diam">Particle diameter</label>
            <output id="w-diam-out" for="w-diam">4.05 μm</output>
            <input id="w-diam" type="range" min="0" max="100" step="1" value="79" aria-describedby="w-diam-help">
          </div>
          <div class="breath-scale"><span>0.01 μm</span><span>diameter, log scale</span><span>20 μm</span></div>
          <p class="w-note" id="w-diam-help">The book’s cut-offs: particles &gt;10–15 μm do not pass the nose and throat; particles &lt;10 μm are deposited below the larynx; ~2.5–10 μm is the coarse fraction; &lt;2.5 μm the fine fraction; &lt;0.1 μm the ultrafine fraction.</p>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-region">Tracheobronchial tree</div>
            <p class="w-note" id="w-frac">Coarse-mode fraction, ~2.5–10 μm</p>
          </div>
          <div class="breath-meter" id="w-depth" style="--v:38%"><i></i></div>
          <div class="breath-scale"><span>nose</span><span>depth of deposition</span><span>alveoli</span></div>
          <div class="w-feedback" id="w-dep-fb" aria-live="polite"></div>
        </div>
      </div>`;

    const slider = depRoot.querySelector('#w-diam');
    const diamOut = depRoot.querySelector('#w-diam-out');
    const region = depRoot.querySelector('#w-region');
    const frac = depRoot.querySelector('#w-frac');
    const meter = depRoot.querySelector('#w-depth');
    const fb = depRoot.querySelector('#w-dep-fb');
    if (slider && diamOut && region && frac && meter && fb) {
      const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
      const update = () => {
        const v = clamp(Math.round(Number(slider.value) || 0), 0, 100);
        const d = Math.pow(10, -2 + (v / 100) * Math.log10(2000));
        const shown = d < 0.1 ? d.toFixed(3) : d < 10 ? d.toFixed(2) : d.toFixed(1);
        diamOut.textContent = shown + ' μm';

        let depth = 38;
        let cls = '';
        if (d > 10) {
          region.textContent = 'Nose and throat';
          frac.textContent = d > 15 ? 'Above the respirable range' : 'Not respirable below the larynx';
          depth = 6;
          cls = '';
          fb.textContent = d > 15
            ? 'Particles more than 10–15 μm are filtered by the nose and throat; they do not reach the trachea.'
            : 'Particles in this band do not penetrate beyond the nose and throat: settling velocity keeps them there.';
        } else if (d >= 2.5) {
          region.textContent = 'Tracheobronchial tree';
          frac.textContent = 'Coarse-mode fraction, ~2.5–10 μm';
          depth = 38;
          fb.textContent = 'Coarse particles contain crustal elements such as silica, aluminum and iron and mostly deposit relatively high in the tracheobronchial tree. They dominate the total mass of an ambient sample.';
        } else if (d >= 0.1) {
          region.textContent = 'Alveoli';
          frac.textContent = 'Fine-mode fraction, <2.5 μm';
          depth = 84;
          fb.textContent = 'Fine particles come mainly from burning fossil fuels and high-temperature processes. They dominate particle number and surface area, so they carry toxic agents to the lower airways.';
        } else {
          region.textContent = 'Alveoli — random deposition';
          frac.textContent = 'Ultrafine fraction, <0.1 μm';
          depth = 96;
          fb.textContent = 'Ultrafine particles are the most numerous. They tend to stay in the airstream and touch the alveolar wall only at random; if they deposit, they may enter the circulation and reach extrapulmonary sites.';
        }
        meter.style.setProperty('--v', depth + '%');
        fb.className = 'w-feedback' + (cls ? ' ' + cls : '');
      };
      slider.addEventListener('input', update);
      update();
    }
  }

  /* ------------------------------------------------------------------ */
  /* 2. Toxic-agent reader (Table 300-2)                                 */
  /* ------------------------------------------------------------------ */
  const agentRoot = document.querySelector('#w-agent .w-body');
  if (agentRoot) {
    const agents = [
      { n: 'Acid anhydrides', e: 'Manufacture of resin esters, polyester resins, thermoactivated adhesives', a: 'Nasal irritation, cough', c: 'Asthma, chronic bronchitis, hypersensitivity pneumonitis', note: 'A low-molecular-weight sensitiser and a cause of occupational asthma.' },
      { n: 'Acid fumes: H2SO4, HNO3', e: 'Fertilizers, chlorinated organic compounds, dyes, explosives, rubber products, metal etching, plastics', a: 'Mucous membrane irritation, followed by chemical pneumonitis 2–3 days later', c: 'Bronchitis; suggestion of mildly reduced pulmonary function in children with lifelong residential exposure', note: 'The chemical pneumonitis can arrive 2–3 days after the exposure.' },
      { n: 'Acrolein and other aldehydes', e: 'By-product of burning plastics, woods, tobacco smoke', a: 'Mucous membrane irritant, decrease in lung function', c: 'Upper respiratory tract irritation', note: 'One of the irritant components of smoke inhalation.' },
      { n: 'Ammonia', e: 'Refrigeration; petroleum refining; fertilizers, explosives, plastics and other chemicals', a: 'Same as for acid fumes, but bronchiectasis also has been reported', c: 'Upper respiratory tract irritation, chronic bronchitis', note: 'Water-soluble, so it injures the upper airway first.' },
      { n: 'Cadmium fumes', e: 'Smelting, soldering, battery production', a: 'Mucous membrane irritant, acute respiratory distress syndrome (ARDS)', c: 'Chronic obstructive pulmonary disease (COPD)', note: 'ARDS after high exposure; COPD after relatively low exposure.' },
      { n: 'Formaldehyde', e: 'Resins, leathers, rubber, metals and woods; laboratory workers, embalmers; urethane foam insulation', a: 'Same as for acid fumes', c: 'Nasopharyngeal cancer', note: 'The chronic concern is nasopharyngeal cancer.' },
      { n: 'Halides and acid salts (Cl, Br, F)', e: 'Pulp, paper and textile bleaching; chemical compounds; synthetic rubber, plastics, disinfectant, rocket fuel, gasoline', a: 'Mucous membrane irritation, pulmonary edema; possible reduced FVC 1–2 years after exposure', c: 'Upper respiratory tract irritation, epistaxis, tracheobronchitis', note: 'Pulmonary edema can appear at once, and FVC may still be reduced 1–2 years later.' },
      { n: 'Hydrogen sulfide', e: 'By-product of many industrial processes, oil, other petroleum processes and storage', a: 'Increase in respiratory rate followed by respiratory arrest, lactic acidosis, pulmonary edema, death', c: 'Conjunctival irritation, chronic bronchitis, recurrent pneumonitis', note: 'A rise in respiratory rate can be followed by respiratory arrest, lactic acidosis, pulmonary edema and death.' },
      { n: 'Isocyanates (TDI, HDI, MDI)', e: 'Production of polyurethane foams, plastics, adhesives, surface coatings', a: 'Mucous membrane irritation, dyspnea, cough, wheeze, pulmonary edema', c: 'Upper respiratory tract irritation, cough, asthma, hypersensitivity pneumonitis, reduced lung function', note: 'A major cause of occupational asthma in polyurethane work; an IgE mechanism is not necessarily involved.' },
      { n: 'Nitrogen dioxide', e: 'Silage, metal etching, explosives, rocket fuels, welding, burning fossil fuels', a: 'Cough, dyspnea, pulmonary edema may be delayed 4–12 h; bronchiolitis obliterans in 2–6 weeks', c: 'Emphysema in animals, chronic bronchitis, reduced lung function growth in children', note: 'Poorly soluble, so the injury is delayed and reaches the bronchioles and alveoli.' },
      { n: 'Ozone', e: 'Arc welding, flour bleaching, deodorizing, copying equipment, photochemical air pollutant', a: 'Mucous membrane irritant, transiently reduced pulmonary function, asthma exacerbation', c: 'Excess cardiopulmonary mortality, increased new-onset asthma in children', note: 'The photochemical pollutant; it has population-level effects as well as airway effects.' },
      { n: 'Phosgene', e: 'Organic compound, metallurgy, volatilization of chlorine-containing compounds', a: 'Delayed onset of bronchiolitis and pulmonary edema', c: 'Chronic bronchitis', note: 'Delayed pulmonary edema after an exposure that may look mild at first.' },
      { n: 'Sulfur dioxide', e: 'Sulfuric acid, bleaches, nonferrous metal coating, food processing, refrigerant, burning fossil fuels, wood pulp', a: 'Mucous membrane irritant, epistaxis, bronchospasm (especially in people with asthma)', c: 'Chronic bronchitis', note: 'Water-soluble; bronchospasm is marked in people with asthma.' }
    ];
    const opts = agents.map((ag, i) => '<option value="' + i + '">' + Site.esc(ag.n) + '</option>').join('');
    agentRoot.innerHTML = `
      <div class="w-grid">
        <div>
          <label class="w-note" for="w-agent-pick">Agent from Table 300-2</label>
          <select class="w-select" id="w-agent-pick" style="display:block;width:100%;margin:6px 0 12px">${opts}</select>
          <div class="w-out">
            <p class="w-note" style="margin:0 0 4px"><b>Selected exposures</b></p>
            <p id="w-agent-exp" style="margin:0">—</p>
          </div>
        </div>
        <div>
          <div class="w-out" style="margin-bottom:10px">
            <p class="w-note" style="margin:0 0 4px"><b>Acute, high or accidental exposure</b></p>
            <p id="w-agent-acute" style="margin:0">—</p>
          </div>
          <div class="w-out" style="margin-bottom:10px">
            <p class="w-note" style="margin:0 0 4px"><b>Chronic, relatively low exposure</b></p>
            <p id="w-agent-chronic" style="margin:0">—</p>
          </div>
          <div class="w-feedback" id="w-agent-note">—</div>
        </div>
      </div>`;
    const pick = agentRoot.querySelector('#w-agent-pick');
    const exp = agentRoot.querySelector('#w-agent-exp');
    const acute = agentRoot.querySelector('#w-agent-acute');
    const chronic = agentRoot.querySelector('#w-agent-chronic');
    const note = agentRoot.querySelector('#w-agent-note');
    if (pick && exp && acute && chronic && note) {
      const paint = () => {
        const i = Math.min(agents.length - 1, Math.max(0, Number(pick.value) || 0));
        const ag = agents[i];
        exp.textContent = ag.e;
        acute.textContent = ag.a;
        chronic.textContent = ag.c;
        note.textContent = ag.note;
      };
      pick.addEventListener('change', paint);
      paint();
    }
  }

  /* ------------------------------------------------------------------ */
  /* 3. Exposure to diagnosis                                            */
  /* ------------------------------------------------------------------ */
  const matchRoot = document.querySelector('#w-match .w-body');
  if (matchRoot) {
    const cases = [
      {
        stem: 'A 58-year-old shipyard pipe fitter with 25 years of exposure has bilateral calcified pleural plaques, lower-lobe linear opacities, FEV1/FVC 0.80 and a reduced diffusing capacity.',
        options: ['Asbestosis', 'Silicosis', 'Simple coal worker’s pneumoconiosis', 'Chronic beryllium disease'],
        answer: 0,
        why: 'Pleural plaques mark asbestos exposure; lower-lobe linear opacities with restriction and a low diffusing capacity are asbestosis. Silicosis and CWP give upper-lobe rounded opacities.'
      },
      {
        stem: 'A 29-year-old who has cut artificial-stone countertops for three years has severe breathlessness. HRCT shows ground-glass opacity with thickened septa forming polygons.',
        options: ['Simple silicosis', 'Acute silicosis', 'Asbestosis', 'Farmer’s lung'],
        answer: 1,
        why: 'Heavy artificial-stone exposure can cause acute silicosis within years. It resembles pulmonary alveolar proteinosis, and the polygonal septal thickening is “crazy paving.”'
      },
      {
        stem: 'A 60-year-old anthracite miner with 25 years at the coal face has small rounded upper-lobe opacities and normal spirometry.',
        options: ['Progressive massive fibrosis', 'Acute silicosis', 'Simple coal worker’s pneumoconiosis', 'Caplan syndrome'],
        answer: 2,
        why: 'Small rounded opacities after 15–20 years without impairment define simple CWP. PMF needs conglomerate masses more than 1 cm; Caplan syndrome needs seropositive rheumatoid arthritis.'
      },
      {
        stem: 'A 44-year-old aerospace machinist has sarcoid-like granulomas, and blood lymphocytes proliferate in vitro when exposed to beryllium salts.',
        options: ['Sarcoidosis alone', 'Chronic beryllium disease', 'Silicosis', 'Hypersensitivity pneumonitis'],
        answer: 1,
        why: 'A positive beryllium lymphocyte proliferation test plus noncaseating granulomas in a sensitised worker is chronic beryllium disease — sarcoidosis with an exposure and a specific cell-mediated immune response.'
      },
      {
        stem: 'A 38-year-old microwave-popcorn plant worker has progressive cough and fixed airflow obstruction after two years of flavoring exposure.',
        options: ['Byssinosis', 'Diacetyl-induced bronchiolitis obliterans', 'Asbestosis', 'Farmer’s lung'],
        answer: 1,
        why: 'Diacetyl, used to give “butter” flavor to microwave popcorn and other foods, causes bronchiolitis obliterans. Byssinosis is the Monday chest-tightness syndrome of cotton dust.'
      },
      {
        stem: 'A 45-year-old textile worker has chest tightness at the end of the first day back and a fall in FEV1 across the Monday shift.',
        options: ['Occupational asthma that worsens through the week', 'Byssinosis', 'Grain dust asthma', 'Chronic beryllium disease'],
        answer: 1,
        why: 'Chest tightness toward the end of the first workday, with a fall in FEV1 across that shift, is byssinosis. Initially the symptoms do not recur on subsequent days of the week, though in a subset of workers they may recur or persist through the workweek.'
      },
      {
        stem: 'A 50-year-old farmer has fever, chills, cough and dyspnea without wheeze 6 hours after handling moldy hay.',
        options: ['Farmer’s lung', 'Byssinosis', 'Metal fume fever', 'Acute silicosis'],
        answer: 0,
        why: 'The 4–8 h delay after moldy hay, with fever and dyspnea but no wheeze, is acute farmer’s lung from thermophilic actinomycetes.'
      }
    ];

    matchRoot.innerHTML = `
      <p class="w-note" id="w-match-count">Scenario 1 of 7</p>
      <div class="w-out" style="margin-bottom:12px"><p id="w-match-stem" style="margin:0"></p></div>
      <div class="w-choices" id="w-match-opts" role="group" aria-label="Choose the best diagnosis"></div>
      <div class="w-feedback" id="w-match-fb" aria-live="polite" hidden></div>
      <div class="w-grid" style="margin-top:12px">
        <div>
          <div class="alveoli" id="w-match-dots" aria-hidden="true"></div>
          <p class="w-note" id="w-match-tally" style="margin-top:6px">0 of 7 correct</p>
        </div>
        <div>
          <button class="btn" id="w-match-next" type="button">Next scenario</button>
        </div>
      </div>`;

    const count = matchRoot.querySelector('#w-match-count');
    const stem = matchRoot.querySelector('#w-match-stem');
    const optsWrap = matchRoot.querySelector('#w-match-opts');
    const fb = matchRoot.querySelector('#w-match-fb');
    const dotsWrap = matchRoot.querySelector('#w-match-dots');
    const tally = matchRoot.querySelector('#w-match-tally');
    const nextBtn = matchRoot.querySelector('#w-match-next');
    if (count && stem && optsWrap && fb && dotsWrap && tally && nextBtn) {
      let index = 0;
      let answered = false;
      const results = cases.map(() => null);

      dotsWrap.innerHTML = cases.map(() => '<i></i>').join('');
      const dots = dotsWrap.querySelectorAll('i');

      const paintScore = () => {
        results.forEach((r, i) => {
          dots[i].className = r === true ? 'on' : r === false ? 'warn' : '';
        });
        const right = results.filter((r) => r === true).length;
        tally.textContent = right + ' of ' + cases.length + ' correct';
      };

      const render = () => {
        const c = cases[index];
        answered = false;
        count.textContent = 'Scenario ' + (index + 1) + ' of ' + cases.length;
        stem.textContent = c.stem;
        fb.hidden = true;
        fb.className = 'w-feedback';
        fb.textContent = '';
        optsWrap.innerHTML = '';
        c.options.forEach((label, i) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = label;
          b.setAttribute('aria-pressed', 'false');
          b.addEventListener('click', () => choose(i));
          optsWrap.appendChild(b);
        });
        nextBtn.textContent = index === cases.length - 1 ? 'Restart drill' : 'Next scenario';
      };

      const choose = (choice) => {
        if (answered) return;
        answered = true;
        const c = cases[index];
        const correct = choice === c.answer;
        results[index] = correct;
        Array.from(optsWrap.querySelectorAll('button')).forEach((b, i) => {
          b.disabled = true;
          b.setAttribute('aria-pressed', String(i === choice));
          if (i === c.answer) b.classList.add('correct');
          else if (i === choice) b.classList.add('wrong');
        });
        fb.hidden = false;
        fb.className = 'w-feedback ' + (correct ? 'ok' : 'no');
        fb.textContent = (correct ? 'Correct. ' : 'Not quite — the answer is ' + c.options[c.answer] + '. ') + c.why;
        paintScore();
      };

      nextBtn.addEventListener('click', () => {
        if (!answered) {
          fb.hidden = false;
          fb.className = 'w-feedback';
          fb.textContent = 'Choose a diagnosis first — the explanation follows your answer.';
          return;
        }
        index = (index + 1) % cases.length;
        if (index === 0) results.fill(null);
        paintScore();
        render();
      });

      paintScore();
      render();
    }
  }
});
