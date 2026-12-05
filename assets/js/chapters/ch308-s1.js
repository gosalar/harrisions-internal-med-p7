/* Sleep Apnea (Harrison's Chap. 308) — Airway Tree theme widgets.
   1. AHI / RDI scorer and OSA severity classifier (Table 308-2 thresholds).
   2. Respiratory-event classifier built from Table 308-1 definitions. */
Site.ready(() => {
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const one = (x) => (Math.round(x * 10) / 10).toFixed(1);

  /* ---------------------------------------------------------------- AHI widget */
  const ahiRoot = document.querySelector('#w-ahi .w-body');
  if (ahiRoot) {
    ahiRoot.innerHTML = `
      <div class="w-grid">
        <div>
          <div class="w-row">
            <label for="w-ahi-apnea">Apneas scored</label>
            <output id="w-ahi-apnea-out" for="w-ahi-apnea">140</output>
            <input id="w-ahi-apnea" type="range" min="0" max="400" step="1" value="140">
          </div>
          <div class="w-row">
            <label for="w-ahi-hypopnea">Hypopneas scored</label>
            <output id="w-ahi-hypopnea-out" for="w-ahi-hypopnea">160</output>
            <input id="w-ahi-hypopnea" type="range" min="0" max="400" step="1" value="160">
          </div>
          <div class="w-row">
            <label for="w-ahi-rera">RERAs scored</label>
            <output id="w-ahi-rera-out" for="w-ahi-rera">30</output>
            <input id="w-ahi-rera" type="range" min="0" max="200" step="1" value="30">
          </div>
          <div class="w-row">
            <label for="w-ahi-hours">Hours of sleep recorded</label>
            <output id="w-ahi-hours-out" for="w-ahi-hours">7.0 h</output>
            <input id="w-ahi-hours" type="range" min="3" max="10" step="0.5" value="7">
          </div>
          <label class="w-check">
            <input id="w-ahi-sym" type="checkbox">
            Symptoms: nocturnal breathing disturbance that impairs quality of life, or daytime sleepiness/fatigue
          </label>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-ahi-value">42.9</div>
            <p class="w-note">AHI, events per hour of sleep</p>
            <p class="w-note" id="w-ahi-sev">Severe OSAHS (AHI ≥30)</p>
            <div class="alveoli" id="w-ahi-alv" aria-hidden="true"><i class="on"></i><i class="on"></i><i class="on"></i></div>
          </div>
          <div class="breath-meter" id="w-ahi-meter" style="--v:72%"><i></i></div>
          <div class="breath-scale"><span>0</span><span>AHI, events/h</span><span>60+</span></div>
          <p class="w-note" id="w-ahi-rdi">RDI (AHI + RERAs): 47.1 events/h</p>
          <div class="w-feedback ok" id="w-ahi-fb">Meets the OSA definition without symptoms: an AHI ≥15/h is diagnostic on its own.</div>
        </div>
      </div>`;

    const $ = (s) => ahiRoot.querySelector(s);
    const ap = $('#w-ahi-apnea');
    const hy = $('#w-ahi-hypopnea');
    const re = $('#w-ahi-rera');
    const hr = $('#w-ahi-hours');
    const sym = $('#w-ahi-sym');
    const alv = ahiRoot.querySelectorAll('#w-ahi-alv i');

    function update() {
      const a = clamp(Math.round(Number(ap.value) || 0), 0, 400);
      const h = clamp(Math.round(Number(hy.value) || 0), 0, 400);
      const r = clamp(Math.round(Number(re.value) || 0), 0, 200);
      const hours = clamp(Number(hr.value) || 0, 3, 10);
      $('#w-ahi-apnea-out').textContent = a;
      $('#w-ahi-hypopnea-out').textContent = h;
      $('#w-ahi-rera-out').textContent = r;
      $('#w-ahi-hours-out').textContent = hours.toFixed(1) + ' h';

      const ahi = (a + h) / hours;
      const rdi = (a + h + r) / hours;
      $('#w-ahi-value').textContent = one(ahi);
      $('#w-ahi-rdi').textContent = 'RDI (AHI + RERAs): ' + one(rdi) + ' events/h';
      $('#w-ahi-meter').style.setProperty('--v', Math.round(clamp(ahi / 60, 0, 1) * 100) + '%');

      let band = 'Below the OSA range (AHI <5)';
      let n = 0;
      if (ahi >= 30) { band = 'Severe OSAHS (AHI ≥30)'; n = 3; }
      else if (ahi >= 15) { band = 'Moderate OSAHS (AHI 15–29)'; n = 2; }
      else if (ahi >= 5) { band = 'Mild OSAHS (AHI 5–14)'; n = 1; }
      $('#w-ahi-sev').textContent = band;
      alv.forEach((dot, i) => dot.classList.toggle('on', i < n));

      const fb = $('#w-ahi-fb');
      if (a + h === 0) {
        fb.className = 'w-feedback';
        fb.textContent = 'No apneas or hypopneas scored. The AHI is zero — check that the study actually captured sleep.';
      } else if (ahi >= 15) {
        fb.className = 'w-feedback ok';
        fb.textContent = sym.checked
          ? 'Meets the OSA definition: symptoms plus an AHI ≥5/h.'
          : 'Meets the OSA definition without symptoms: an AHI ≥15/h is diagnostic on its own.';
      } else if (ahi >= 5) {
        fb.className = sym.checked ? 'w-feedback ok' : 'w-feedback no';
        fb.textContent = sym.checked
          ? 'Meets the OSA definition: symptoms plus an AHI ≥5/h.'
          : 'Does not meet the definition yet: an AHI of 5–14/h needs symptoms that impair quality of life or cause sleepiness/fatigue.';
      } else {
        fb.className = 'w-feedback no';
        fb.textContent = 'An AHI below 5/h is below the diagnostic threshold, whether or not symptoms are present.';
      }
    }

    [ap, hy, re, hr].forEach((el) => el.addEventListener('input', update));
    sym.addEventListener('change', update);
    update();
  }

  /* ------------------------------------------------------- Event classifier */
  const evRoot = document.querySelector('#w-event .w-body');
  if (evRoot) {
    const options = [
      'Obstructive apnea',
      'Central apnea',
      'Hypopnea',
      'RERA',
      'Flow-limited breath'
    ];
    const events = [
      {
        q: 'Airflow stops for 25 s. The chest and abdomen bands keep moving, with chest–abdomen paradox.',
        ans: 0,
        why: 'Persistent respiratory effort against a closed airway is an obstructive apnea (Fig. 308-2A).'
      },
      {
        q: 'Airflow stops for 20 s and both the chest and abdomen tracings are flat, in a patient with heart failure and Cheyne-Stokes breathing.',
        ans: 1,
        why: 'No inspiratory effort during the pause defines a central apnea (Fig. 308-2B).'
      },
      {
        q: 'Airflow falls by about half for 15 s; saturation drops from 93 to 90% and an arousal ends the event.',
        ans: 2,
        why: 'A ≥30% airflow reduction for at least 10 s with a ≥3% desaturation or an arousal is a hypopnea (Fig. 308-2C).'
      },
      {
        q: 'Flow barely falls, but pleural pressure shows increasing inspiratory effort and the event ends in an arousal without desaturation.',
        ans: 3,
        why: 'Partial obstruction with rising effort that does not meet hypopnea criteria, punctuated by an arousal, is a respiratory effort–related arousal (RERA) (Fig. 308-2D).'
      },
      {
        q: 'The inspiratory flow contour is flattened or scooped out in mid-inspiration.',
        ans: 4,
        why: 'A flattened, scooped-out inspiratory shape identifies a flow-limited breath, usually within a hypopnea or RERA (Fig. 308-3).'
      }
    ];

    evRoot.innerHTML = `
      <p class="w-note" id="w-event-count">Scenario 1 of 5</p>
      <p id="w-event-q" style="font-weight:600;margin:6px 0 10px"></p>
      <div class="w-choices" id="w-event-opts" role="group" aria-label="Choose the respiratory event"></div>
      <div class="w-feedback" id="w-event-fb">Choose the event that best fits the description.</div>
      <div class="w-out" style="margin-top:14px">
        <p class="w-note" id="w-event-score-label">Score: 0 of 5</p>
        <div class="alveoli" id="w-event-alv" aria-label="0 of 5 correct"><i></i><i></i><i></i><i></i><i></i></div>
      </div>
      <button type="button" class="btn" id="w-event-next" style="margin-top:12px">Next scenario</button>`;

    const qEl = evRoot.querySelector('#w-event-q');
    const countEl = evRoot.querySelector('#w-event-count');
    const optsEl = evRoot.querySelector('#w-event-opts');
    const fbEl = evRoot.querySelector('#w-event-fb');
    const scoreEl = evRoot.querySelector('#w-event-score-label');
    const alvEl = evRoot.querySelector('#w-event-alv');
    const nextBtn = evRoot.querySelector('#w-event-next');
    if (!qEl || !optsEl || !fbEl || !nextBtn) return;

    const results = events.map(() => null);
    let current = 0;
    let answered = false;

    function buildOptions() {
      optsEl.innerHTML = '';
      options.forEach((label, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.dataset.i = String(i);
        b.setAttribute('aria-pressed', 'false');
        optsEl.appendChild(b);
      });
    }

    function paintScore() {
      const done = results.filter((r) => r === true).length;
      const answeredCount = results.filter((r) => r !== null).length;
      scoreEl.textContent = 'Score: ' + done + ' of 5' + (answeredCount < 5 ? ' (' + answeredCount + ' answered)' : '');
      alvEl.setAttribute('aria-label', done + ' of 5 correct');
      Array.prototype.forEach.call(alvEl.querySelectorAll('i'), (dot, i) => {
        dot.classList.toggle('on', i < done);
      });
    }

    function show(i) {
      current = i;
      answered = false;
      qEl.textContent = events[i].q;
      countEl.textContent = 'Scenario ' + (i + 1) + ' of 5';
      fbEl.className = 'w-feedback';
      fbEl.textContent = 'Choose the event that best fits the description.';
      buildOptions();
      nextBtn.textContent = i === events.length - 1 ? 'Start again' : 'Next scenario';
      paintScore();
    }

    optsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn || answered) return;
      answered = true;
      const chosen = Number(btn.dataset.i);
      const correct = chosen === events[current].ans;
      results[current] = correct;
      Array.prototype.forEach.call(optsEl.querySelectorAll('button'), (b) => {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      fbEl.className = correct ? 'w-feedback ok' : 'w-feedback no';
      fbEl.textContent = (correct ? 'Correct. ' : 'Not quite. ') + events[current].why;
      paintScore();
    });

    nextBtn.addEventListener('click', () => {
      if (current === events.length - 1) {
        results.fill(null);
        show(0);
      } else {
        show(current + 1);
      }
    });

    show(0);
  }
});
