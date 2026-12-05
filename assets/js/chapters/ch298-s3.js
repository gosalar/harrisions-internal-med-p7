Site.ready(() => {
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  /* ---------- Acute asthma: where should this attack be treated? ---------- */
  const attack = document.getElementById('w-attack');
  if (attack) {
    const pefr = attack.querySelector('#at-pefr');
    const pefrOut = attack.querySelector('#at-pefr-out');
    const meter = attack.querySelector('#at-meter');
    const stage = attack.querySelector('#at-stage');
    const feedback = attack.querySelector('#at-feedback');
    const hourly = attack.querySelector('#at-hourly');
    const choices = Array.from(attack.querySelectorAll('.w-choices button[data-resp]'));
    let response = 'responds';

    choices.forEach((btn) => {
      btn.addEventListener('click', () => {
        response = btn.dataset.resp;
        choices.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        update();
      });
    });

    const setFeedback = (text, tone) => {
      if (!feedback) return;
      feedback.classList.remove('ok', 'no');
      if (tone) feedback.classList.add(tone);
      feedback.textContent = text;
    };

    const update = () => {
      const value = clamp(Math.round(Number(pefr && pefr.value) || 0), 20, 100);
      if (pefrOut) pefrOut.textContent = value + '%';
      if (meter) meter.style.setProperty('--v', value + '%');

      if (response === 'tachypnea') {
        if (stage) stage.textContent = 'Hospital admission';
        setFeedback('Persistent severe tachypnea over 4–6 h should prompt consideration of admission to hospital. In hospital, continuous bronchodilator nebulization may be used.', 'no');
      } else if (response === 'noresponse') {
        if (stage) stage.textContent = 'IV corticosteroids';
        setFeedback(value <= 60
          ? 'No response in 1–2 h: intravenous corticosteroids should be administered. A PEFR that also fails to reach >60% of predicted adds a reason to consider admission over the next 4–6 h.'
          : 'No response in 1–2 h: intravenous corticosteroids should be administered.', value <= 60 ? 'no' : '');
      } else if (value <= 60) {
        if (stage) stage.textContent = 'Consider admission';
        setFeedback('Failure to achieve PEFR >60% of predicted should prompt consideration of admission to hospital.', 'no');
      } else if (hourly && hourly.checked) {
        if (stage) stage.textContent = 'Urgent care — assess PEFR/FEV1';
        setFeedback('This patient needed a β2-agonist hourly for several hours after failing adequate control — the trigger for urgent care, where PEFR or FEV1 is assessed and nebulized β2-agonists are given up to every 20 min. A PEFR above 60% of predicted frequently responds to β2-agonists alone.', 'ok');
      } else {
        if (stage) stage.textContent = 'β2-agonist alone often sufficient';
        setFeedback('PEFR is >60% of predicted and the patient responds to β2-agonists: patients in this group frequently respond to β2-agonists alone.', 'ok');
      }
    };

    if (pefr) pefr.addEventListener('input', update);
    if (hourly) hourly.addEventListener('change', update);
    update();
  }

  /* ---------- Table 298-6 mortality-risk checklist ---------- */
  const risk = document.getElementById('w-risk');
  if (risk) {
    const boxes = Array.from(risk.querySelectorAll('input[data-risk]'));
    const countOut = risk.querySelector('#rk-count');
    const dots = risk.querySelector('#rk-dots');
    const feedback = risk.querySelector('#rk-feedback');

    const update = () => {
      const checked = boxes.filter((b) => b.checked).length;
      if (countOut) countOut.textContent = checked + ' of 9 selected';
      if (dots) {
        Array.from(dots.children).forEach((dot, i) => {
          dot.className = i < checked ? 'on' : '';
        });
      }
      if (!feedback) return;
      feedback.classList.remove('ok', 'no');
      if (checked === 0) {
        feedback.textContent = 'No Table 298-6 characteristic selected. The table is a list of features to consider in evaluating and treating a patient who presents with asthma, not a weighted score.';
      } else {
        feedback.classList.add('no');
        feedback.textContent = checked + ' of 9 characteristics from Table 298-6 selected. The book says these characteristics should be considered in evaluating and treating patients who present with asthma.';
      }
    };

    boxes.forEach((b) => b.addEventListener('change', update));
    update();
  }
});
