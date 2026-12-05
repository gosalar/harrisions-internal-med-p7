/* ch310-s1 widgets — Airway Tree theme.
   All content and rules come from Harrison's 22e Chap. 310 and the marked additions. */
Site.ready(() => {
  /* ---------------------------------------------------------------
     Widget 1: match the guidance tool to the target (peripheral and
     mediastinal bronchoscopy, book heading sections 2–3).
     --------------------------------------------------------------- */
  const gRoot = document.querySelector('#w-guidance .w-body');
  if (gRoot) {
    gRoot.innerHTML = `
      <p class="w-note">Choose a target, then the guidance tool the book pairs with it.</p>
      <p class="w-note"><strong>Target</strong></p>
      <div class="w-choices" id="w-guidance-targets" role="group" aria-label="Target lesion or node">
        <button type="button" data-target="ebus" aria-pressed="true">A 4L mediastinal node needing real-time needle sampling</button>
        <button type="button" data-target="radial" aria-pressed="false">A 2 cm peripheral nodule beyond the visible airways</button>
        <button type="button" data-target="enb" aria-pressed="false">A CT-derived virtual airway map to reach a peripheral lesion</button>
        <button type="button" data-target="robot" aria-pressed="false">Extra articulation and stability at the lung periphery</button>
        <button type="button" data-target="cbct" aria-pressed="false">Confirmation during the procedure that the biopsy is inside the lesion</button>
      </div>
      <p class="w-note"><strong>Tool</strong></p>
      <div class="w-choices" id="w-guidance-tools" role="group" aria-label="Guidance tool">
        <button type="button" data-tool="ebus" aria-pressed="false">Convex EBUS</button>
        <button type="button" data-tool="radial" aria-pressed="false">Radial-probe EBUS</button>
        <button type="button" data-tool="enb" aria-pressed="false">Electromagnetic navigation</button>
        <button type="button" data-tool="robot" aria-pressed="false">Robotic-assisted platform</button>
        <button type="button" data-tool="cbct" aria-pressed="false">Mobile cone-beam CT</button>
      </div>
      <div class="w-feedback" id="w-guidance-fb">Pick a tool to check the match.</div>`;

    const targets = gRoot.querySelectorAll('#w-guidance-targets button');
    const tools = gRoot.querySelectorAll('#w-guidance-tools button');
    const fb = gRoot.querySelector('#w-guidance-fb');
    if (!targets.length || !tools.length || !fb) return;

    const info = {
      ebus: {
        name: 'Convex EBUS',
        why: 'cEBUS combines a flexible bronchoscope with a convex ultrasound probe for real-time TBNA of mediastinal and hilar nodes and masses adjacent to the airways (sensitivity 90%, specificity 100%).'
      },
      radial: {
        name: 'Radial-probe EBUS',
        why: 'A radial scanning ultrasound probe passed through the bronchoscope into the lung produces a real-time image of the target lesion.'
      },
      enb: {
        name: 'Electromagnetic navigation',
        why: 'ENB manipulates thin-slice CT images into virtual airway reconstructions that serve as guided maps during bronchoscopy.'
      },
      robot: {
        name: 'Robotic-assisted platform',
        why: 'Robotic platforms replace the traditional flexible bronchoscope with a robotic arm that offers enhanced articulation and stability.'
      },
      cbct: {
        name: 'Mobile cone-beam CT',
        why: 'Mobile cone-beam CT combined with advanced peripheral bronchoscopy allows image confirmation that the biopsy is within the lesion of interest.'
      }
    };

    let current = 'ebus';
    tools.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === current)));

    function evaluate(chosen) {
      const want = info[current];
      if (chosen === current) {
        fb.className = 'w-feedback ok';
        fb.textContent = `Correct — ${want.name}. ${want.why}`;
      } else {
        const got = info[chosen];
        fb.className = 'w-feedback no';
        fb.textContent = `Not this one — ${got.name} does not match this target. For this target the book uses ${want.name}. ${want.why}`;
      }
    }

    targets.forEach((b) => {
      b.addEventListener('click', () => {
        current = b.dataset.target || 'ebus';
        targets.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        fb.className = 'w-feedback';
        fb.textContent = 'Now choose the tool.';
        tools.forEach((t) => t.setAttribute('aria-pressed', 'false'));
      });
    });
    tools.forEach((b) => {
      b.addEventListener('click', () => {
        const chosen = b.dataset.tool || '';
        tools.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        evaluate(chosen);
      });
    });
  }

  /* ---------------------------------------------------------------
     Widget 2: classify central airway obstruction and choose relief.
     Rules from "CENTRAL AIRWAY OBSTRUCTION" and "ABLATIVE THERAPIES".
     --------------------------------------------------------------- */
  const cRoot = document.querySelector('#w-cao .w-body');
  if (cRoot) {
    cRoot.innerHTML = `
      <div class="w-grid">
        <div>
          <p class="w-note"><strong>Type of obstruction</strong></p>
          <div class="w-choices" id="w-cao-types" role="group" aria-label="Type of central airway obstruction">
            <button type="button" data-type="intrinsic" aria-pressed="true">Intrinsic</button>
            <button type="button" data-type="extrinsic" aria-pressed="false">Extrinsic</button>
            <button type="button" data-type="mixed" aria-pressed="false">Mixed</button>
          </div>
          <p class="w-note"><strong>Is immediate relief needed?</strong></p>
          <div class="w-choices" id="w-cao-urgency" role="group" aria-label="Urgency of relief">
            <button type="button" data-urgent="yes" aria-pressed="true">Yes — now</button>
            <button type="button" data-urgent="no" aria-pressed="false">No — planned</button>
          </div>
        </div>
        <div>
          <div class="cao-art">
            <svg class="airway w-svg" viewBox="0 0 300 200" role="img" aria-label="Model of a segment of airway; a red tumour is drawn inside the lumen, outside compressing it, or both, according to the selected type." data-type="intrinsic">
              <rect x="112" y="10" width="76" height="150" rx="22" fill="var(--airway-sac)" opacity="0.55"></rect>
              <rect x="130" y="10" width="40" height="150" rx="14" fill="var(--surface-2)"></rect>
              <ellipse class="les-extrinsic" cx="106" cy="86" rx="24" ry="36" fill="var(--coral)" opacity="0.8"></ellipse>
              <ellipse class="les-intrinsic" cx="150" cy="86" rx="16" ry="30" fill="var(--coral)" opacity="0.8"></ellipse>
              <path class="tube-thin" d="M150 160 v16 M150 176 l-12 7 M150 176 l12 7" fill="none" stroke="var(--airway-line)" stroke-width="3"></path>
              <text class="lbl" x="150" y="196" text-anchor="middle" font-size="12" fill="var(--muted)">Airway lumen</text>
            </svg>
          </div>
          <div class="w-out">
            <div class="w-big" id="w-cao-title">Intrinsic obstruction</div>
            <p class="w-note" id="w-cao-plan">Ablate the endoluminal tumour.</p>
          </div>
          <div class="w-feedback ok" id="w-cao-fb">Rigid bronchoscopy with ablation, balloon bronchoplasty and stenting offers rapid symptomatic relief.</div>
        </div>
      </div>`;

    const typeBtns = cRoot.querySelectorAll('#w-cao-types button');
    const urgentBtns = cRoot.querySelectorAll('#w-cao-urgency button');
    const svg = cRoot.querySelector('.airway');
    const title = cRoot.querySelector('#w-cao-title');
    const plan = cRoot.querySelector('#w-cao-plan');
    const fb = cRoot.querySelector('#w-cao-fb');
    if (!typeBtns.length || !urgentBtns.length || !svg || !title || !plan || !fb) return;

    const plans = {
      intrinsic: {
        title: 'Intrinsic (endoluminal) obstruction',
        plan: 'Ablate the tumour inside the lumen — laser, electrocautery, argon plasma coagulation or cryotherapy — to destroy tissue and provide hemostasis. Rigid bronchoscopy is the preferred platform.'
      },
      extrinsic: {
        title: 'Extrinsic (extraluminal) obstruction',
        plan: 'Ablation cannot remove a mass outside the airway. Place a stent to hold the compressed airway open; stents are commonly used for CAO due to extrinsic compression.'
      },
      mixed: {
        title: 'Mixed obstruction',
        plan: 'Treat both components: ablate the endoluminal tumour, then stent the extrinsic compression.'
      }
    };

    let type = 'intrinsic';
    let urgent = 'yes';

    function render() {
      const p = plans[type] || plans.intrinsic;
      svg.setAttribute('data-type', type);
      title.textContent = p.title;
      plan.textContent = p.plan;
      if (urgent === 'yes') {
        fb.className = 'w-feedback ok';
        fb.textContent = 'Immediate relief: rigid bronchoscopy with ablative therapy, balloon bronchoplasty and airway stenting gives rapid symptomatic relief and an immediate reduction in the level of care required.';
      } else {
        fb.className = 'w-feedback';
        fb.textContent = 'Brachytherapy and photodynamic therapy have a delayed therapeutic effect and are often unsuitable when immediate relief of airway obstruction is desired — so timing, not just the tissue, governs the choice of modality.';
      }
    }

    typeBtns.forEach((b) => {
      b.addEventListener('click', () => {
        type = b.dataset.type || 'intrinsic';
        typeBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        render();
      });
    });
    urgentBtns.forEach((b) => {
      b.addEventListener('click', () => {
        urgent = b.dataset.urgent || 'yes';
        urgentBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        render();
      });
    });
    render();
  }
});
