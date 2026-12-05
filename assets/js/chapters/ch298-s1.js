/* ch298-s1 widgets — Airway Tree theme.
   Both widgets use only numbers and statements from Harrison's 22e, Chap. 298. */

Site.ready(() => {
  /* ------------------------------------------------------------------
     Widget 1: sort cytokines and inflammatory patterns into type 2
     or non-type 2, using the book's own descriptions.
     ------------------------------------------------------------------ */
  const t2root = document.querySelector('#w-type2 .w-body');
  if (t2root) {
    const items = [
      { label: 'IL-4', ans: 't2', why: 'IL-4 induces B-cell isotype switching to IgE.' },
      { label: 'IL-5', ans: 't2', why: 'IL-5 controls eosinophil formation, recruitment and survival.' },
      { label: 'IL-13', ans: 't2', why: 'IL-13 induces hyperresponsiveness, mucus hypersecretion and goblet-cell metaplasia.' },
      { label: 'IL-6', ans: 'nt2', why: 'IL-6 is implicated in non–type 2 inflammation.' },
      { label: 'IL-17', ans: 'nt2', why: 'IL-17 is implicated in non–type 2 inflammation.' },
      { label: 'TNF-α', ans: 'nt2', why: 'TNF-α is implicated in non–type 2 inflammation.' },
      { label: 'IL-8', ans: 'nt2', why: 'IL-8 is implicated in non–type 2 inflammation.' },
      { label: 'LTB4', ans: 'nt2', why: 'LTB4 comes mainly from neutrophils and is a neutrophil chemoattractant.' },
      { label: 'Eosinophilic inflammation', ans: 't2', why: 'Eosinophilic inflammation is the most common pattern and is type 2 driven.' },
      { label: 'Neutrophilic inflammation', ans: 'nt2', why: 'Neutrophilic inflammation is seen in severe, steroid-unresponsive asthma.' }
    ];

    t2root.innerHTML =
      '<p class="w-note">Choose the pattern for each finding, then check. Every explanation is the book’s own reasoning.</p>' +
      items.map((it, i) =>
        '<div class="w-sort-row" data-i="' + i + '">' +
          '<label for="w-t2-' + i + '">' + it.label + '</label>' +
          '<select class="w-select" id="w-t2-' + i + '">' +
            '<option value="">Choose…</option>' +
            '<option value="t2">Type 2</option>' +
            '<option value="nt2">Non–type 2</option>' +
          '</select>' +
          '<span class="w-mark"></span>' +
        '</div>'
      ).join('') +
      '<div class="w-actions">' +
        '<button type="button" class="btn primary" id="w-t2-check">Check answers</button>' +
        '<button type="button" class="btn" id="w-t2-reset">Reset</button>' +
      '</div>' +
      '<div class="w-feedback" id="w-t2-fb" hidden></div>';

    const rows = [...t2root.querySelectorAll('.w-sort-row')];
    const fb = t2root.querySelector('#w-t2-fb');
    const checkBtn = t2root.querySelector('#w-t2-check');
    const resetBtn = t2root.querySelector('#w-t2-reset');

    const check = () => {
      if (!fb) return;
      let score = 0;
      rows.forEach((row, i) => {
        const sel = row.querySelector('select');
        const mark = row.querySelector('.w-mark');
        const it = items[i];
        row.classList.remove('right', 'wrong');
        if (!sel || !mark) return;
        if (sel.value === it.ans) {
          score += 1;
          row.classList.add('right');
          mark.textContent = '✓ ' + it.why;
        } else {
          row.classList.add('wrong');
          mark.textContent = '✗ ' + it.why;
        }
      });
      fb.hidden = false;
      fb.className = 'w-feedback ' + (score === items.length ? 'ok' : 'no');
      fb.textContent = score + ' of ' + items.length + ' correct. ' +
        (score === items.length
          ? 'You have the two cytokine patterns: type 2 works through IL-4, IL-5 and IL-13; non–type 2 through IL-6, IL-17, TNF-α, IL-8 and neutrophil products such as LTB4.'
          : 'Unanswered rows count as wrong. Leave the explanation beside each row as the correction.');
    };

    if (checkBtn) checkBtn.addEventListener('click', check);
    if (resetBtn) resetBtn.addEventListener('click', () => {
      rows.forEach((row) => {
        const sel = row.querySelector('select');
        const mark = row.querySelector('.w-mark');
        if (sel) sel.value = '';
        if (mark) mark.textContent = '';
        row.classList.remove('right', 'wrong');
      });
      if (fb) { fb.hidden = true; fb.textContent = ''; }
    });
  }

  /* ------------------------------------------------------------------
     Widget 2: the book's ABPA criteria.
     IgE >1000 IU/mL; eosinophils >500/μL; positive Aspergillus skin
     test; specific IgE and IgG antibodies to Aspergillus.
     ------------------------------------------------------------------ */
  const abpa = document.querySelector('#w-abpa .w-body');
  if (abpa) {
    abpa.innerHTML =
      '<div class="w-grid">' +
        '<div>' +
          '<div class="w-row">' +
            '<label for="w-ige">Total IgE, IU/mL</label>' +
            '<output id="w-ige-out" for="w-ige">1200 IU/mL</output>' +
            '<input class="w-input" id="w-ige" type="number" inputmode="numeric" min="0" max="10000" step="10" value="1200">' +
          '</div>' +
          '<div class="w-row">' +
            '<label for="w-eos">Blood eosinophils, /μL</label>' +
            '<output id="w-eos-out" for="w-eos">600/μL</output>' +
            '<input class="w-input" id="w-eos" type="number" inputmode="numeric" min="0" max="5000" step="10" value="600">' +
          '</div>' +
          '<label class="w-check"><input type="checkbox" id="w-skin" checked> Positive Aspergillus skin test</label>' +
          '<label class="w-check"><input type="checkbox" id="w-spec" checked> Specific IgE and IgG antibodies to Aspergillus</label>' +
        '</div>' +
        '<div>' +
          '<div class="w-out">' +
            '<div class="w-big" id="w-abpa-count">4 of 4</div>' +
            '<p class="w-note">of the book’s ABPA criteria met</p>' +
            '<div class="alveoli" id="w-abpa-alv" aria-hidden="true"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i></div>' +
          '</div>' +
          '<ul class="criteria" id="w-abpa-list">' +
            '<li data-c="0">IgE &gt;1000 IU/mL</li>' +
            '<li data-c="1">Eosinophils &gt;500/μL</li>' +
            '<li data-c="2">Positive skin test to Aspergillus</li>' +
            '<li data-c="3">Specific IgE and IgG antibodies to Aspergillus</li>' +
          '</ul>' +
          '<div class="w-feedback ok" id="w-abpa-fb"></div>' +
        '</div>' +
      '</div>';

    const igeEl = abpa.querySelector('#w-ige');
    const eosEl = abpa.querySelector('#w-eos');
    const skinEl = abpa.querySelector('#w-skin');
    const specEl = abpa.querySelector('#w-spec');
    const igeOut = abpa.querySelector('#w-ige-out');
    const eosOut = abpa.querySelector('#w-eos-out');
    const countEl = abpa.querySelector('#w-abpa-count');
    const alv = [...abpa.querySelectorAll('#w-abpa-alv i')];
    const lis = [...abpa.querySelectorAll('#w-abpa-list li')];
    const fb = abpa.querySelector('#w-abpa-fb');

    const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
    const readNum = (el, hi) => {
      const v = Number(el && el.value);
      return Math.round(clamp(Number.isFinite(v) ? v : 0, 0, hi));
    };

    const update = () => {
      const ige = readNum(igeEl, 10000);
      const eos = readNum(eosEl, 5000);
      const met = [ige > 1000, eos > 500, !!(skinEl && skinEl.checked), !!(specEl && specEl.checked)];
      const n = met.filter(Boolean).length;

      if (igeOut) igeOut.textContent = ige + ' IU/mL';
      if (eosOut) eosOut.textContent = eos + '/μL';
      if (countEl) countEl.textContent = n + ' of 4';

      alv.forEach((dot, i) => {
        dot.classList.toggle('on', met[i]);
        dot.classList.remove('warn');
      });
      lis.forEach((li, i) => li.classList.toggle('met', met[i]));

      if (!fb) return;
      if (n === 4) {
        fb.className = 'w-feedback ok';
        fb.textContent = 'All four book criteria are met: this is the type 2 response to Aspergillus of ABPA. Treatment is itraconazole or voriconazole plus oral corticosteroids; a role for biologics has been suggested.';
      } else {
        fb.className = 'w-feedback no';
        fb.textContent = 'Only ' + n + ' of 4 criteria are met on these values. ABPA is characterized by a type 2 response to Aspergillus with IgE >1000 IU/mL, eosinophils >500/μL, a positive Aspergillus skin test, and specific IgE and IgG antibodies to Aspergillus.';
      }
    };

    [igeEl, eosEl, skinEl, specEl].forEach((el) => {
      if (!el) return;
      el.addEventListener('input', update);
      el.addEventListener('change', update);
    });
    update();
  }
});
