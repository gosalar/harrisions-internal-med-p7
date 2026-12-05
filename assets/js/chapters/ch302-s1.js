/* ch302-s1 widgets — Part 7 Airway Tree theme.
   1. Sweat chloride / genotype decision: the book's own confirmatory criteria.
   2. CFTR variant classifier: classes and modulator logic from the book. */
Site.ready(() => {
  /* ------------------------------------------------------------------ */
  /* 1. Sweat chloride / genotype decision                              */
  /* ------------------------------------------------------------------ */
  const sweatRoot = document.querySelector('#w-sweat .w-body');
  if (sweatRoot) {
    sweatRoot.innerHTML = `
      <div class="w-grid">
        <div>
          <div class="w-row">
            <label for="w-sweat-val">Sweat chloride</label>
            <output id="w-sweat-out" for="w-sweat-val">45 mEq/L</output>
            <input id="w-sweat-val" type="range" min="0" max="120" step="1" value="45" aria-describedby="w-sweat-help">
          </div>
          <div class="breath-scale"><span>0</span><span>sweat chloride, mEq/L</span><span>120</span></div>
          <label class="w-check"><input type="checkbox" id="w-sweat-geno"> Disease-causing variants on both CFTR alleles</label>
          <label class="w-check"><input type="checkbox" id="w-sweat-mani"> Characteristic respiratory or other exocrine manifestations</label>
          <p class="w-note" id="w-sweat-help">The book confirms CF with disease-causing variants on both CFTR alleles and/or sweat chloride ≥60 mEq/L, together with characteristic respiratory or other exocrine manifestations.</p>
        </div>
        <div>
          <div class="w-out">
            <div class="w-big" id="w-sweat-band">Not confirmed</div>
            <p class="w-note" id="w-sweat-sub">Tick the findings the patient has.</p>
          </div>
          <div class="breath-meter" id="w-sweat-meter" style="--v:38%"><i></i></div>
          <div class="breath-scale"><span>0</span><span>60 = book threshold</span><span>120</span></div>
          <div class="w-feedback" id="w-sweat-fb" aria-live="polite"></div>
        </div>
      </div>`;

    const slider = sweatRoot.querySelector('#w-sweat-val');
    const out = sweatRoot.querySelector('#w-sweat-out');
    const geno = sweatRoot.querySelector('#w-sweat-geno');
    const mani = sweatRoot.querySelector('#w-sweat-mani');
    const band = sweatRoot.querySelector('#w-sweat-band');
    const sub = sweatRoot.querySelector('#w-sweat-sub');
    const meter = sweatRoot.querySelector('#w-sweat-meter');
    const fb = sweatRoot.querySelector('#w-sweat-fb');
    if (slider && out && geno && mani && band && sub && meter && fb) {
      const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
      const update = () => {
        const v = clamp(Math.round(Number(slider.value) || 0), 0, 120);
        out.textContent = v + ' mEq/L';
        meter.style.setProperty('--v', Math.round((v / 120) * 100) + '%');
        const twoVariants = geno.checked;
        const hasMani = mani.checked;
        if (hasMani && (twoVariants || v >= 60)) {
          band.textContent = 'CF confirmed';
          sub.textContent = 'The book’s confirmatory criteria are met.';
          fb.className = 'w-feedback ok';
          fb.textContent = 'With characteristic respiratory or other exocrine manifestations, ' + (twoVariants ? 'disease-causing variants on both CFTR alleles' : 'a sweat chloride of ≥60 mEq/L') + ' is sufficient to confirm CF. The sweat test is highly specific and was a mainstay of diagnosis for decades before CFTR genotyping.';
        } else {
          band.textContent = 'Not confirmed';
          fb.className = 'w-feedback';
          if (!hasMani) {
            sub.textContent = 'Characteristic manifestations are missing.';
            fb.textContent = 'The book’s sentence requires characteristic respiratory or other exocrine manifestations, together with the genotype and/or the sweat chloride result. Without them, these findings do not confirm CF.';
          } else if (!twoVariants && v < 60) {
            sub.textContent = 'Below the ≥60 mEq/L threshold and no second variant.';
            fb.textContent = 'Sweat chloride is below the ≥60 mEq/L the book uses to confirm the diagnosis, and disease-causing variants on both alleles are not present. Does that exclude CF? The book does not say so — the diagnosis then rests on genotype and the clinical picture.';
          } else {
            sub.textContent = 'Criteria not met.';
            fb.textContent = 'The book’s confirmatory criteria are not met by these findings.';
          }
        }
      };
      slider.addEventListener('input', update);
      geno.addEventListener('change', update);
      mani.addEventListener('change', update);
      update();
    }
  }

  /* ------------------------------------------------------------------ */
  /* 2. CFTR variant: class and drug                                    */
  /* ------------------------------------------------------------------ */
  const varRoot = document.querySelector('#w-variant .w-body');
  if (varRoot) {
    const variants = [
      {
        n: 'F508del',
        cls: 'Class II · defective maturation',
        mech: 'Omission of phenylalanine at position 508 produces a folding abnormality recognised by quality control. Maturation arrests in the endoplasmic reticulum, and the misrouted protein is degraded via the proteasome. It retains partial ion channel function but never reaches the membrane.',
        drug: 'Correctors lumacaftor and tezacaftor partially overcome the biogenesis defect. Elexacaftor, a corrector with a distinct mechanism, is approved with tezacaftor and ivacaftor (triple combination therapy) for patients with at least one F508del.',
        note: 'F508del accounts for about 85% of defective CFTR alleles in the United States.'
      },
      {
        n: 'G551D',
        cls: 'Class III · disordered gating',
        mech: 'Glycine is replaced by aspartic acid at position 551. The channel is properly trafficked to the apical surface but cannot open and/or gate, so transport of chloride and bicarbonate is abolished.',
        drug: 'Ivacaftor potentiates channel opening. It overcomes the G551D gating defect and is designated highly effective modulator therapy (HEMT) for G551D-related CF, with pronounced improvement in lung function, fewer admissions for exacerbation, weight gain and a substantial fall in sweat chloride.',
        note: 'About 4% of patients with CF have at least one G551D allele.'
      },
      {
        n: 'G542X',
        cls: 'Class I · absence of synthesis',
        mech: 'A premature termination codon replaces glycine at position 542, so no full-length protein is synthesised. Large deletions and other major gene disruptions also produce class I defects.',
        drug: 'No full-length protein is made, so there is nothing at the membrane for a potentiator or corrector to act on; the book singles out premature truncation codons as an urgent target for genetic correction.',
        note: 'One of the common class I nonsense mutations, with R553X and W1282X.'
      },
      {
        n: 'R553X',
        cls: 'Class I · absence of synthesis',
        mech: 'A premature termination codon replaces arginine at position 553. Protein synthesis is cut short.',
        drug: 'Like other class I defects, it is not addressed by a potentiator or corrector; genetic manipulation and gene transfer are the experimental strategies aimed at this class.',
        note: 'Nonsense alleles such as R553X are among the common class I defects.'
      },
      {
        n: 'W1282X',
        cls: 'Class I · absence of synthesis',
        mech: 'A premature termination codon replaces tryptophan at position 1282.',
        drug: 'As for other class I defects: no CFTR protein to potentiate or correct, so nucleotide-based correction is the strategy under study.',
        note: 'Prevalent among individuals of Ashkenazi descent and a predominant CF genotype in Israel.'
      },
      {
        n: 'Class IV pore defect',
        cls: 'Class IV · defective conductance',
        mech: 'The channel reaches the apical surface and opens, but ion flow through the pore is defective.',
        drug: 'The book classifies it by mechanism rather than naming a drug; modulator benefit is variant-specific, which is why grouping CFTR mutations into molecular categories matters.',
        note: 'Defective conductance through the ion channel pore.'
      },
      {
        n: 'Class V splicing abnormality',
        cls: 'Class V · reduced transcripts',
        mech: 'A promoter or splicing abnormality reduces the number of CFTR transcripts, so less protein is produced.',
        drug: 'The defect reduces protein quantity rather than folding or gating; the book treats the class as part of the mechanistic spectrum used to tailor treatment.',
        note: 'Reduced number of CFTR transcripts due to a promoter or splicing abnormality.'
      },
      {
        n: 'Class VI accelerated turnover',
        cls: 'Class VI · accelerated turnover',
        mech: 'CFTR reaches the cell surface but is turned over too rapidly, so the number of channels at the membrane falls.',
        drug: 'The book classifies it by the accelerated turnover from the cell surface: CFTR reaches the surface but is lost too quickly, so fewer channels remain at the membrane.',
        note: 'Increased plasma membrane turnover.'
      }
    ];

    const opts = variants.map((v, i) => '<option value="' + i + '">' + Site.esc(v.n) + '</option>').join('');
    varRoot.innerHTML = `
      <div class="w-grid">
        <div>
          <label class="w-note" for="w-variant-pick">CFTR variant or class</label>
          <select class="w-select" id="w-variant-pick" style="display:block;width:100%;margin:6px 0 12px">${opts}</select>
          <div class="w-out">
            <p class="w-note" style="margin:0 0 4px"><b>Molecular class</b></p>
            <p id="w-variant-class" style="margin:0">—</p>
          </div>
          <p class="w-note" id="w-variant-note" style="margin-top:10px">—</p>
        </div>
        <div>
          <div class="w-out" style="margin-bottom:10px">
            <p class="w-note" style="margin:0 0 4px"><b>What fails</b></p>
            <p id="w-variant-mech" style="margin:0">—</p>
          </div>
          <div class="w-feedback" id="w-variant-drug">—</div>
        </div>
      </div>
      <p class="w-note" style="margin-top:10px">Many CFTR variants exhibit more than one molecular abnormality, and modulator compounds can benefit across subcategories — so a class label is a guide, not a complete personal prescription. A subset of individuals with F508del respond poorly to triple combination therapy.</p>`;

    const pick = varRoot.querySelector('#w-variant-pick');
    const cls = varRoot.querySelector('#w-variant-class');
    const mech = varRoot.querySelector('#w-variant-mech');
    const drug = varRoot.querySelector('#w-variant-drug');
    const note = varRoot.querySelector('#w-variant-note');
    if (pick && cls && mech && drug && note) {
      const paint = () => {
        const i = Math.min(variants.length - 1, Math.max(0, Number(pick.value) || 0));
        const v = variants[i];
        cls.textContent = v.cls;
        mech.textContent = v.mech;
        drug.textContent = v.drug;
        drug.className = 'w-feedback ' + (i <= 1 ? 'ok' : '');
        note.textContent = v.note;
      };
      pick.addEventListener('change', paint);
      paint();
    }
  }
});
