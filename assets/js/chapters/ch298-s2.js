Site.ready(() => {
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const num = (el, fallback) => {
    const v = Number(el && el.value);
    return Number.isFinite(v) ? v : fallback;
  };

  /* ---------- Bronchodilator response ---------- */
  const rv = document.getElementById('w-reversibility');
  if (rv) {
    const prePct = rv.querySelector('#rv-pre-pct');
    const postPct = rv.querySelector('#rv-post-pct');
    const preL = rv.querySelector('#rv-pre-l');
    const postL = rv.querySelector('#rv-post-l');
    const prePctOut = rv.querySelector('#rv-pre-pct-out');
    const postPctOut = rv.querySelector('#rv-post-pct-out');
    const preLOut = rv.querySelector('#rv-pre-l-out');
    const postLOut = rv.querySelector('#rv-post-l-out');
    const verdict = rv.querySelector('#rv-verdict');
    const dots = rv.querySelector('#rv-dots');
    const meter = rv.querySelector('#rv-meter');
    const delta = rv.querySelector('#rv-delta');
    const feedback = rv.querySelector('#rv-feedback');

    const update = () => {
      const pPre = clamp(num(prePct, 60), 10, 130);
      const pPost = clamp(num(postPct, 70), 10, 140);
      const lPre = clamp(num(preL, 1.5), 0.2, 8);
      const lPost = clamp(num(postL, 1.72), 0.2, 9);

      const pctDelta = pPost - pPre;
      const mlDelta = (lPost - lPre) * 1000;
      const basePct = lPre > 0 ? ((lPost - lPre) / lPre) * 100 : 0;

      const newDef = pctDelta >= 10 - 1e-9;
      const oldDef = mlDelta >= 200 - 1e-9 && basePct >= 12 - 1e-9;

      prePctOut.textContent = Math.round(pPre) + '%';
      postPctOut.textContent = Math.round(pPost) + '%';
      preLOut.textContent = lPre.toFixed(2) + ' L';
      postLOut.textContent = lPost.toFixed(2) + ' L';

      if (newDef && oldDef) verdict.textContent = 'Meets both definitions';
      else if (newDef) verdict.textContent = 'Meets only the ≥10%-of-predicted definition';
      else if (oldDef) verdict.textContent = 'Meets only the 12% + 200 mL definition';
      else verdict.textContent = 'Does not meet either definition';

      if (dots) {
        dots.innerHTML = '';
        const a = document.createElement('i');
        a.className = newDef ? 'on' : 'warn';
        const b = document.createElement('i');
        b.className = oldDef ? 'on' : 'warn';
        dots.appendChild(a);
        dots.appendChild(b);
      }

      const v = clamp((Math.max(0, mlDelta) / 400) * 100, 0, 100);
      if (meter) meter.style.setProperty('--v', Math.round(v) + '%');
      if (delta) {
        delta.textContent = (mlDelta >= 0 ? '+' : '') + Math.round(mlDelta) + ' mL (' +
          basePct.toFixed(1) + '% of baseline)';
      }

      if (feedback) {
        feedback.classList.remove('ok', 'no');
        if (newDef && oldDef) {
          feedback.classList.add('ok');
          feedback.textContent = 'Supports reversible airflow limitation — both the newer and the prior definition are met.';
        } else if (newDef || oldDef) {
          feedback.classList.add('ok');
          feedback.textContent = 'Meets one of the book’s two definitions. Say which definition you are applying; the 12% criterion is a percentage of baseline FEV1, not of predicted.';
        } else {
          feedback.classList.add('no');
          feedback.textContent = 'Does not demonstrate reversibility by either definition — but a response can be missed after recent bronchodilator use.';
        }
      }
    };

    [prePct, postPct, preL, postL].forEach((el) => {
      if (el) el.addEventListener('input', update);
      if (el) el.addEventListener('change', update);
    });
    update();
  }

  /* ---------- Type 2 biomarker panel ---------- */
  const bm = document.getElementById('w-biomarkers');
  if (bm) {
    const feno = bm.querySelector('#bm-feno');
    const eos = bm.querySelector('#bm-eos');
    const ige = bm.querySelector('#bm-ige');
    const ics = bm.querySelector('#bm-ics');
    const fenoOut = bm.querySelector('#bm-feno-out');
    const eosOut = bm.querySelector('#bm-eos-out');
    const igeOut = bm.querySelector('#bm-ige-out');
    const headline = bm.querySelector('#bm-headline');
    const dots = bm.querySelector('#bm-dots');
    const lines = bm.querySelector('#bm-lines');
    const feedback = bm.querySelector('#bm-feedback');

    const addLine = (label, text) => {
      const p = document.createElement('p');
      p.className = 'step-line';
      const b = document.createElement('b');
      b.textContent = label;
      const s = document.createElement('span');
      s.textContent = text;
      p.appendChild(b);
      p.appendChild(s);
      lines.appendChild(p);
    };

    const update = () => {
      const f = clamp(num(feno, 45), 0, 200);
      const e = clamp(num(eos, 350), 0, 5000);
      const g = clamp(num(ige, 80), 0, 5000);
      const onIcs = !!(ics && ics.checked);

      fenoOut.textContent = Math.round(f);
      eosOut.textContent = Math.round(e);
      igeOut.textContent = Math.round(g);

      let score = 0;
      const out = [];

      if (onIcs) {
        if (f > 25) {
          score += 1;
          out.push(['FeNO', 'Above the >20–25 ppb threshold on moderate- to high-dose ICS — poor adherence or persistent type 2 inflammation.']);
        } else if (f > 20) {
          score += 1;
          out.push(['FeNO', 'In the 20–25 ppb range on ICS — borderline; interpret with adherence and the trend.']);
        } else {
          out.push(['FeNO', 'Below the >20–25 ppb threshold on ICS — little evidence of ongoing type 2 inflammation.']);
        }
      } else {
        if (f > 40) {
          score += 1;
          out.push(['FeNO', '>35–40 ppb in an untreated patient — indicates type 2 inflammation.']);
        } else if (f >= 35) {
          out.push(['FeNO', 'At the 35–40 ppb boundary — repeat and interpret with the clinical picture.']);
        } else {
          out.push(['FeNO', 'Below the >35–40 ppb threshold for untreated patients.']);
        }
      }

      if (e >= 300) {
        score += 1;
        out.push(['Blood eosinophils', '≥300 cells/μL — type 2 pattern; in severe asthma this indicates a likelihood of response to type 2-targeted therapy.']);
      } else {
        out.push(['Blood eosinophils', 'Below 300 cells/μL — less supportive of a type 2 pattern, though localized airway eosinophilia can still occur.']);
      }

      if (g > 1000) {
        score += 1;
        out.push(['Total IgE', '>1000 IU/mL — should prompt consideration of ABPA.']);
      } else if (g >= 30) {
        out.push(['Total IgE', '≥30 IU/mL — the range in which anti-IgE has been tested, provided there is a positive skin test or RAST to a perennial allergen. This is an eligibility threshold, not a marker of type 2 inflammation on its own.']);
      } else {
        out.push(['Total IgE', 'Below 30 IU/mL — below the range in which anti-IgE has been tested.']);
      }

      headline.textContent = score >= 2 ? 'Type 2 pattern' : (score === 1 ? 'One marker elevated' : 'No type 2 marker elevated');

      if (dots) {
        dots.innerHTML = '';
        for (let i = 0; i < 3; i += 1) {
          const d = document.createElement('i');
          if (i < score) d.className = 'on';
          dots.appendChild(d);
        }
      }

      if (lines) {
        lines.innerHTML = '';
        out.forEach((row) => addLine(row[0], row[1]));
      }

      if (feedback) {
        feedback.classList.remove('ok', 'no');
        if (score >= 2) {
          feedback.classList.add('ok');
          feedback.textContent = 'Several markers support type 2 inflammation — the phenotype that responds to ICS and, in severe disease, to targeted biologics.';
        } else if (score === 1) {
          feedback.textContent = 'One marker is positive. Use the whole panel, not a single value, to judge the phenotype.';
        } else {
          feedback.textContent = 'No marker is elevated — but normal biomarkers do not exclude asthma, and FeNO falls with ICS therapy.';
        }
      }
    };

    [feno, eos, ige].forEach((el) => {
      if (el) el.addEventListener('input', update);
      if (el) el.addEventListener('change', update);
    });
    if (ics) ics.addEventListener('change', update);
    update();
  }

  /* ---------- Step therapy explorer ---------- */
  const step = document.getElementById('w-step');
  if (step) {
    const out = step.querySelector('#step-out');
    const buttons = Array.prototype.slice.call(step.querySelectorAll('#step-buttons button'));
    const data = {
      '1': {
        preferred: 'None',
        alternative: 'None',
        reliever: 'ICS/formoterol (low dose) or SABA (NAEPP) or ICS/SABA (alternative GINA recommendation)',
        adjunct: 'None listed in Table 298-5'
      },
      '2': {
        preferred: 'None (if using as-needed ICS/formoterol or PRN concomitant ICS and SABA, no regular daily therapy is prescribed) or low-dose ICS (NAEPP)',
        alternative: 'LTRA',
        reliever: 'ICS/formoterol (low dose), or PRN concomitant ICS and SABA, or SABA if using low-dose ICS as regular therapy, or ICS/SABA',
        adjunct: 'None listed in Table 298-5'
      },
      '3': {
        preferred: 'Low-dose ICS/formoterol',
        alternative: 'Medium-dose ICS',
        reliever: 'ICS/formoterol (low or medium dose; NAEPP suggests PRN ICS/formoterol only for steps 3 and 4) or ICS/SABA',
        adjunct: 'None listed in Table 298-5'
      },
      '4': {
        preferred: 'Medium-dose ICS/formoterol',
        alternative: 'High-dose ICS',
        reliever: 'ICS/formoterol (low or medium dose; NAEPP suggests PRN ICS/formoterol only for steps 3 and 4) or ICS/SABA',
        adjunct: 'None listed in Table 298-5'
      },
      '5': {
        preferred: 'High-dose ICS/LABA + add-on LAMA',
        alternative: 'Anti-IgE or anti–IL-5 or anti–IL4-Rα or anti-TSLP',
        reliever: 'ICS/formoterol (low or medium dose) or ICS/SABA',
        adjunct: 'LTM, azithromycin, OCS (to be avoided as much as possible)'
      }
    };

    const render = (n) => {
      const d = data[String(n)];
      if (!d || !out) return;
      out.innerHTML = '';
      const rows = [
        ['Step ' + n + ' · preferred regular therapy', d.preferred],
        ['Alternative regular therapy', d.alternative],
        ['As-needed (PRN) reliever therapy', d.reliever],
        ['Adjunctive therapy', d.adjunct]
      ];
      rows.forEach((row, idx) => {
        const p = document.createElement('p');
        p.className = 'step-line';
        if (idx === 0) {
          const badge = document.createElement('b');
          badge.className = 'step-badge';
          badge.textContent = 'Step ' + n;
          p.appendChild(badge);
          const label = document.createElement('b');
          label.textContent = 'Preferred regular therapy';
          p.appendChild(label);
        } else {
          const label = document.createElement('b');
          label.textContent = row[0];
          p.appendChild(label);
        }
        const span = document.createElement('span');
        span.textContent = row[1];
        p.appendChild(span);
        out.appendChild(p);
      });
    };

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        const n = btn.getAttribute('data-step') || '1';
        render(n);
      });
    });
    render('1');
  }
});
