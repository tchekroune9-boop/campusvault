/* CampusVault: majors.js */
// 2. EXPLORE MAJORS (Faculty -> Major)
function renderMajors() {
  const el = document.getElementById('view-majors');
  const curFac = state.detailFaculty || 'ALL';
  const curUniv = getUniversity(state.detailUniv || 'bejaia');
  el.innerHTML = `
    <div class="sec-head">
      <div>
        <h2>Explore Majors</h2>
        <div class="subtle">Faculty → Major → L1 → S1/S2 → Module</div>
      </div>
      <span class="sticker st-blue">L1 Programs</span>
    </div>
    <input class="input mb-10" id="majorSearchInp" placeholder="Search majors (e.g. ST, English, French, Arabic, Law, SEGC, SHS, Biology)...">
    <div class="pill-row mb-12" id="facFilterRow">
      <button type="button" class="chip ${curFac === 'ALL' ? 'active' : ''}" data-fac="ALL">All Faculties</button>
      ${FACULTIES.map(f => `<button type="button" class="chip ${curFac === f.id ? 'active' : ''}" data-fac="${f.id}">${f.icon} ${esc(f.short)}</button>`).join('')}
    </div>
    <div class="grid-3" id="majorGrid"></div>
  `;
  const draw = () => {
    const q = (document.getElementById('majorSearchInp').value || '').toLowerCase();
    const hits = Object.values(MAJORS).filter(m => {
      if (curFac !== 'ALL' && m.faculty !== curFac) return false;
      const hay = `${m.code} ${m.name.en} ${m.name.fr} ${m.name.ar || ''} ${m.desc.en} ${getFaculty(m.faculty).name}`.toLowerCase();
      return hay.includes(q);
    });
    document.getElementById('majorGrid').innerHTML = hits.map(m => {
      const fac = getFaculty(m.faculty);
      const l1Count = m.modules.filter(x => Number(x.level || 1) === 1).length;
      return `<button class="card card-click" style="display:flex;flex-direction:column;gap:10px;border-top:6px solid ${m.color};text-align:left;" data-open-major="${m.code}">
        <div class="flex items-center justify-between"><span style="font-size:26px;">${m.icon}</span><span class="sticker" style="background:${m.color};color:#fff;">${m.code}</span></div>
        <div class="subtle" style="font-size:11px;font-weight:800;">${fac.icon} ${esc(fac.short)}</div>
        <strong style="font-size:16px;">${esc(m.name[state.lang] || m.name.en)}</strong>
        <p class="muted" style="margin:0;font-size:12.5px;line-height:1.45;">${esc(m.desc[state.lang] || m.desc.en)}</p>
        <div class="flex items-center gap-6 wrap mt-8">
          <span class="sticker st-green">L1 Available</span>
          <span class="sticker st-soft">L2 Coming Soon</span>
          <span class="subtle">${l1Count ? l1Count + ' L1 modules' : 'Awaiting list'}</span>
          ${m.curriculumVerified === false ? `<span class="sticker st-amber">⏳ Awaiting verification</span>` : ''}
        </div>
      </button>`;
    }).join('') || `<div class="card-flat muted">No majors match "${esc(q)}".</div>`;
    document.querySelectorAll('[data-open-major]').forEach(b => b.addEventListener('click', () => openMajorPage(b.dataset.openMajor)));
  };
  el.querySelectorAll('[data-fac]').forEach(b => b.addEventListener('click', () => { state.detailFaculty = b.dataset.fac; saveState(); renderMajors(); }));
  document.getElementById('majorSearchInp').addEventListener('input', draw);
  draw();
}

// 3. DEDICATED MAJOR PAGE (University -> Faculty -> Major -> L1 / L2 -> S1/S2 -> Module)
function renderMajorDetail() {
  const m = mj(state.detailMajor);
  const fac = getFaculty(m.faculty);
  const univ = getUniversity(m.univ || 'bejaia');
  const lvl = Number(state.detailLevel || 1) === 2 ? 2 : 1;
  const list = lvl === 1 ? m.modules.filter(x => Number(x.level || 1) === 1 && (x.sem === state.sem || x.sem === 0)) : [];
  const el = document.getElementById('view-major-detail');

  let levelContent = '';
  if (lvl === 2) {
    levelContent = `
      <div class="card" style="text-align:center;padding:42px 24px;border-style:dashed;">
        <div style="font-size:40px;margin-bottom:10px;">⏳</div>
        <h3 style="margin:0 0 8px;">L2 – Second Year · Coming Soon</h3>
        <p class="muted" style="max-width:480px;margin:0 auto 16px;font-size:14px;line-height:1.6;">
          L2 academic resources are coming soon. We are currently preparing the modules for this level.
        </p>
        <button type="button" class="btn btn-accent btn-sm" data-dlvl="1">← Back to L1 Modules</button>
      </div>`;
  } else {
    levelContent = `
      ${m.curriculumVerified === false ? `
        <div class="card-flat mb-12 flex items-center gap-10" style="border-inline-start:4px solid #D97706;">
          <span style="font-size:18px;">⏳</span>
          <div style="font-size:12.5px;line-height:1.45;">
            <strong>Awaiting official verification</strong> — ${esc(m.curriculumNote || 'We are confirming the exact official L1 module list for this major.')}
          </div>
        </div>` : (m.curriculumNote ? `<div class="subtle mb-10" style="font-size:12px;">✓ ${esc(m.curriculumNote)}</div>` : '')}
      <div class="sec-head">
        <h3>L1 – Semester ${state.sem} Modules</h3>
        <div class="pill-row">
          <button type="button" class="chip ${state.sem === 1 ? 'active' : ''}" data-dsem="1">Semester 1 (S1)</button>
          <button type="button" class="chip ${state.sem === 2 ? 'active' : ''}" data-dsem="2">Semester 2 (S2)</button>
        </div>
      </div>
      ${list.length ? `<div class="grid-3">
        ${list.map(mod => {
          const done = mod.chapters.filter((_, i) => state.checked[`${mod.id}:${i}`]).length;
          const pct = mod.chapters.length ? Math.round((done / mod.chapters.length) * 100) : 0;
          return `<button type="button" class="card card-click" style="display:flex;flex-direction:column;gap:8px;border-inline-start:5px solid ${m.color};text-align:left;" data-open-mod="${mod.id}">
            <div class="flex items-center justify-between"><span class="sticker st-soft">${semLabel(mod.sem)}</span><span class="subtle">Coef ${mod.coef}</span></div>
            <strong style="font-size:15px;">${esc(mod.name)}</strong>
            <div class="subtle">${creditText(mod)} · ${mod.td ? 'TD' : 'No TD'}${mod.tp ? ' · TP' : ''}</div>
            <div class="progress mt-8"><span style="width:${pct}%;"></span></div>
            <div class="subtle">${pct}% complete</div>
          </button>`;
        }).join('')}
      </div>` : `<div class="card-flat muted" style="text-align:center;padding:28px;">
        <strong>Module list awaiting verification</strong><br>
        <span class="subtle">We will publish the official L1 S${state.sem} modules here as soon as they are verified.</span>
      </div>`}`;
  }

  el.innerHTML = `
    <div class="crumb">
      <button data-nav="majors">Majors</button> ›
      <button data-go-fac="${m.faculty}">${esc(fac.short)}</button> ›
      <span>${esc(m.code)}</span> ›
      <span>L${lvl}</span>
    </div>
    <div class="card mb-12" style="background:${m.color};color:#fff;border-color:#1A1816;">
      <div class="flex items-center justify-between wrap gap-10">
        <div>
          <div style="font-size:12px;font-weight:850;opacity:.92;">${m.icon} ${esc(fac.name)}</div>
          <h2 style="margin:4px 0;">${esc(m.name[state.lang] || m.name.en)}</h2>
          <p style="margin:0;opacity:.92;font-size:13.5px;">${esc(m.desc[state.lang] || m.desc.en)}</p>
        </div>
        <div class="flex gap-6 wrap">
          <span class="sticker st-green">L1 Available</span>
          <span class="sticker st-soft" style="opacity:.9;">L2 Coming Soon</span>
        </div>
      </div>
    </div>

    <div class="pill-row mb-12">
      <button type="button" class="chip ${lvl === 1 ? 'active' : ''}" data-dlvl="1">L1 – First Year (Available)</button>
      <button type="button" class="chip ${lvl === 2 ? 'active' : ''}" data-dlvl="2">L2 – Second Year (Coming Soon)</button>
    </div>

    ${levelContent}
  `;
  el.querySelectorAll('[data-go-fac]').forEach(b => b.addEventListener('click', () => { state.detailFaculty = b.dataset.goFac; saveState(); nav('majors'); }));
  el.querySelectorAll('[data-dlvl]').forEach(b => b.addEventListener('click', () => { state.detailLevel = Number(b.dataset.dlvl); saveState(); renderMajorDetail(); }));
  el.querySelectorAll('[data-dsem]').forEach(b => b.addEventListener('click', () => { state.sem = Number(b.dataset.dsem); saveState(); renderMajorDetail(); }));
  el.querySelectorAll('[data-open-mod]').forEach(b => b.addEventListener('click', () => openModulePage(b.dataset.openMod, 'courses')));
}

// 4. DEDICATED MODULE PAGE (University -> Faculty -> Major -> L1 -> S1/S2 -> Module)
const FLASHCARDS = {
  'st-ana1': [
    { q: "Rolle's Theorem: What 3 conditions are required on [a, b]?", a: "1) Continuous on [a,b]  2) Differentiable on (a,b)  3) f(a) = f(b). Then ∃c ∈ (a,b) with f′(c) = 0." },
    { q: "TVI (Intermediate Value Theorem) vs Rolle?", a: "Use TVI + strict monotonicity to prove a unique root f(x)=0. Use Rolle between two roots for f′(c)=0." },
    { q: "Standard limit: lim (x→0) sin(x) / x ?", a: "Equals 1! (Also lim (e^x - 1)/x = 1 and lim ln(1+x)/x = 1.)" }
  ],
  'st-phy1': [
    { q: "Polar coordinates velocity vector v⃗ ?", a: "v⃗ = ṙ u⃗ᵣ + rθ̇ u⃗_θ" },
    { q: "Work-Energy Theorem formula?", a: "ΔE_c = E_c(B) − E_c(A) = Σ W(F⃗_ext)" }
  ],
  'inf-asd1': [
    { q: "Pass by Value vs Pass by Reference (VAR)?", a: "Value sends a copy (caller unchanged). Reference (VAR) passes the address (caller variable updates)." },
    { q: "Time complexity of linear search in an array of n items?", a: "O(n) worst case, O(1) best case." }
  ],
  'med-ana1': [
    { q: "Which bone forms the lateral side of the forearm?", a: "The Radius (thumb side). The Ulna is medial." },
    { q: "How many carpal bones are in the human wrist?", a: "8 carpal bones arranged in 2 rows (proximal & distal)." }
  ]
};
let fcState = { modId: '', idx: 0, flipped: false, known: 0, review: 0 };

function renderModuleDetail() {
  const { mod, major } = findMod(state.detailMod);
  const fac = getFaculty(major.faculty);
  const univ = getUniversity(major.univ || 'bejaia');
  const tabs = [
    { id: 'courses', label: 'Courses (Cours)' },
    { id: 'td', label: 'TDs' },
    ...(mod.tp ? [{ id: 'tp', label: 'TPs' }] : []),
    { id: 'exams', label: 'Previous Exams (EMD)' },
    { id: 'corrections', label: 'Exam Corrections' },
    { id: 'summaries', label: 'Summaries' },
    { id: 'pdfs', label: 'PDF Resources' },
    { id: 'uploads', label: 'Student Uploads' },
    { id: 'flashcards', label: '🃏 Flashcards' },
    { id: 'notes', label: 'My Notes' }
  ];
  const modRes = state.resources.filter(r => r.modId === mod.id);
  const canUp = state.user?.role === 'founder' || state.user?.role === 'admin';
  const emptyRes = msg => `<div class="card-flat muted" style="text-align:center;padding:24px;">${msg}<br><span class="subtle">Resources will be added here later.</span></div>`;

  const el = document.getElementById('view-module-detail');
  let bodyHtml = '';
  if (state.modTab === 'courses') {
    const coursDocs = modRes.filter(r => r.type === 'COURS');
    bodyHtml = `
      <div class="grid-2">
        <div class="card">
          <strong style="font-size:15px;">Chapter Checklist</strong>
          <div class="stack mt-12">
            ${mod.chapters.map((ch, i) => { const k = `${mod.id}:${i}`; const ck = !!state.checked[k]; return `<label class="check-item ${ck ? 'done' : ''}"><input type="checkbox" ${ck ? 'checked' : ''} data-ck="${k}"><span>${esc(ch)}</span></label>`; }).join('')}
          </div>
        </div>
        <div class="stack">
          <div class="sec-head" style="margin:0;"><h3>Course PDFs</h3>${canUp ? `<button class="btn btn-accent btn-sm" id="modUploadBtn">+ Upload</button>` : ''}</div>
          ${coursDocs.length ? coursDocs.map(r => vaultRowHtml(r)).join('') : emptyRes('No Course PDFs yet for this module.')}
        </div>
      </div>`;
  } else if (state.modTab === 'td' || state.modTab === 'tp' || state.modTab === 'summaries') {
    const typeKey = state.modTab === 'td' ? 'TD' : state.modTab === 'tp' ? 'TP' : 'SUMMARY';
    const items = modRes.filter(r => r.type === typeKey);
    const title = typeKey === 'SUMMARY' ? 'Summaries & Revision Sheets' : typeKey + 's';
    bodyHtml = `<div class="sec-head"><h3>${title}</h3>${canUp ? `<button class="btn btn-accent btn-sm" id="modUploadBtn">+ Upload ${typeKey}</button>` : ''}</div>
      <div class="stack">${items.length ? items.map(r => vaultRowHtml(r)).join('') : emptyRes(`No ${title} available yet.`)}</div>`;
  } else if (state.modTab === 'exams') {
    const exams = modRes.filter(r => r.type === 'EXAM' &&
      (state.examYearFilter === 'All' || String(r.year) === state.examYearFilter) &&
      (state.examTypeFilter === 'All' || (r.examType || 'Exam') === state.examTypeFilter));
    bodyHtml = `
      <div class="card mb-12 flex items-center justify-between wrap gap-10">
        <div class="flex items-center gap-8 wrap">
          <select class="select" id="exYearSel" style="width:auto;"><option value="All">All Years</option>${yearOptions()}</select>
          <select class="select" id="exTypeSel" style="width:auto;"><option value="All">All Types</option><option>EMD</option><option>Exam</option><option>Resit</option></select>
        </div>
        ${canUp ? `<button class="btn btn-accent btn-sm" id="modUploadBtn">+ Upload Exam</button>` : ''}
      </div>
      <div class="stack">${exams.length ? exams.map(r => vaultRowHtml(r)).join('') : emptyRes('No previous exams (EMD) uploaded yet.')}</div>`;
  } else if (state.modTab === 'corrections') {
    const corr = modRes.filter(r => r.type === 'EXAM' && r.hasCorrection);
    bodyHtml = `<div class="sec-head"><h3>Exam Corrections</h3>${canUp ? `<button class="btn btn-accent btn-sm" id="modUploadBtn">+ Upload Correction</button>` : ''}</div>
      <div class="stack">${corr.length ? corr.map(r => vaultRowHtml(r)).join('') : emptyRes('No exam corrections uploaded yet.')}</div>`;
  } else if (state.modTab === 'pdfs') {
    bodyHtml = `<div class="sec-head"><h3>All PDF Resources</h3>${canUp ? `<button class="btn btn-accent btn-sm" id="modUploadBtn">+ Upload PDF</button>` : ''}</div>
      <div class="stack">${modRes.length ? modRes.map(r => vaultRowHtml(r)).join('') : emptyRes('No PDF resources uploaded yet for this module.')}</div>`;
  } else if (state.modTab === 'uploads') {
    const stUps = modRes.filter(r => r.studentUpload || r.uploadedByRole === 'student');
    bodyHtml = `<div class="sec-head"><h3>Student Uploads</h3>${state.user ? `<button class="btn btn-accent btn-sm" id="modUploadBtn">+ Share Notes</button>` : ''}</div>
      <div class="stack">${stUps.length ? stUps.map(r => vaultRowHtml(r)).join('') : emptyRes('No student uploads yet for this module.')}</div>`;
  } else if (state.modTab === 'flashcards') {
    const deck = FLASHCARDS[mod.id] || [
      { q: `Core concept #1 in ${mod.name}: what chapter carries the biggest exam weight?`, a: `Focus first on "${mod.chapters[0] || 'Chapter 1'}" and its solved TD exercises.` },
      { q: `Study drill for ${mod.name}: how do you test mastery before the EMD?`, a: `Close the course PDF, solve 2 past exam questions timed, then verify with the correction.` },
      { q: `Module formula check: Coef & Credits for ${mod.name}?`, a: `Coef ${mod.coef} · ${creditText(mod)} · ${semLabel(mod.sem)}.` }
    ];
    if (fcState.modId !== mod.id) fcState = { modId: mod.id, idx: 0, flipped: false, known: 0, review: 0 };
    const done = fcState.idx >= deck.length;
    const cur = deck[fcState.idx];
    bodyHtml = `<div class="fc-stage stack" style="gap:12px;">
      <div class="flex items-center justify-between"><span class="sticker st-soft">Card ${Math.min(fcState.idx + 1, deck.length)} / ${deck.length}</span><div class="flex gap-6"><span class="sticker st-green">✓ Know: ${fcState.known}</span><span class="sticker st-amber">↻ Review: ${fcState.review}</span></div></div>
      <div class="theme-prog" style="height:8px;"><span style="width:${Math.round((fcState.idx/deck.length)*100)}%;"></span></div>
      ${done ? `<div class="card" style="text-align:center;padding:30px;">
        <div style="font-size:32px;margin-bottom:6px;">🎉</div>
        <h3 style="margin:0 0 6px;">Deck Complete!</h3>
        <p class="muted" style="margin:0 0 14px;">You nailed <strong>${fcState.known}</strong> and flagged <strong>${fcState.review}</strong> to review again.</p>
        <button class="btn btn-accent" id="fcRestart">↻ Restart Deck</button>
      </div>` : `
        <div class="fc-card ${fcState.flipped ? 'flipped' : ''}" id="fcFlipCard">
          <span class="sticker ${fcState.flipped ? 'st-blue' : 'st-dark'} mb-8">${fcState.flipped ? 'ANSWER' : 'QUESTION'}</span>
          <div style="font-size:18px;font-weight:850;line-height:1.4;">${esc(fcState.flipped ? cur.a : cur.q)}</div>
          <div class="subtle mt-12">Tap card to ${fcState.flipped ? 'show question' : 'reveal answer'}</div>
        </div>
        <div class="flex gap-10">
          <button class="btn btn-surface" style="flex:1;border-color:#D97706;" id="fcReview">← Review again</button>
          <button class="btn btn-accent" style="flex:1;" id="fcKnow">Know it →</button>
        </div>`}
    </div>`;
  } else if (state.modTab === 'notes') {
    bodyHtml = `<div class="card"><label class="field-label" for="modNotesArea">Personal notes for ${esc(mod.name)}</label><textarea class="textarea" id="modNotesArea" style="min-height:180px;" placeholder="Formulas, exam hints, or questions...">${esc(state.notes[mod.id] || '')}</textarea></div>`;
  }

  el.innerHTML = `
    <div class="crumb">
      <button data-nav="majors">Majors</button> ›
      <button data-go-fac="${major.faculty}">${esc(fac.short)}</button> ›
      <button data-open-major="${major.code}">${major.code}</button> ›
      <span>L1</span> ›
      <span>${semLabel(mod.sem)}</span> ›
      <span>${esc(mod.name)}</span>
    </div>
    <div class="card mb-12 flex items-center justify-between wrap gap-10" style="border-inline-start:6px solid ${major.color};">
      <div>
        <h2 style="margin:0;">${esc(mod.name)}</h2>
        <div class="flex gap-6 wrap mt-8"><span class="sticker" style="background:${major.color};color:#fff;">${major.code} · L1 · ${semLabel(mod.sem)}</span><span class="sticker st-soft">Coef ${mod.coef}</span><span class="sticker st-soft">${creditText(mod)}</span></div>
      </div>
      <button class="btn btn-surface btn-sm" data-nav="calc">Open Calculator</button>
    </div>
    <div class="pill-row mb-12">${tabs.map(t => `<button type="button" class="chip ${state.modTab === t.id ? 'active' : ''}" data-mtab="${t.id}">${t.label}</button>`).join('')}</div>
    ${bodyHtml}
  `;
  el.querySelectorAll('[data-go-fac]').forEach(b => b.addEventListener('click', () => { state.detailFaculty = b.dataset.goFac; saveState(); nav('majors'); }));
  el.querySelectorAll('[data-open-major]').forEach(b => b.addEventListener('click', () => openMajorPage(b.dataset.openMajor)));
  el.querySelectorAll('[data-mtab]').forEach(b => b.addEventListener('click', () => { state.modTab = b.dataset.mtab; saveState(); renderModuleDetail(); }));
  el.querySelectorAll('[data-ck]').forEach(cb => cb.addEventListener('change', () => { state.checked[cb.dataset.ck] = cb.checked; cb.closest('.check-item').classList.toggle('done', cb.checked); saveState(); }));
  const ys = document.getElementById('exYearSel'); if (ys) { ys.value = state.examYearFilter; ys.addEventListener('change', () => { state.examYearFilter = ys.value; renderModuleDetail(); }); }
  const ts = document.getElementById('exTypeSel'); if (ts) { ts.value = state.examTypeFilter; ts.addEventListener('change', () => { state.examTypeFilter = ts.value; renderModuleDetail(); }); }
  const up = document.getElementById('modUploadBtn'); if (up) up.addEventListener('click', () => openUploadModal(mod.id));
  const fcFlip = document.getElementById('fcFlipCard'); if (fcFlip) fcFlip.addEventListener('click', () => { fcState.flipped = !fcState.flipped; renderModuleDetail(); });
  const fcRev = document.getElementById('fcReview'); if (fcRev) fcRev.addEventListener('click', () => { fcState.review++; fcState.idx++; fcState.flipped = false; renderModuleDetail(); toast('Saved to review pile!'); });
  const fcKn = document.getElementById('fcKnow'); if (fcKn) fcKn.addEventListener('click', () => { fcState.known++; fcState.idx++; fcState.flipped = false; renderModuleDetail(); toast('Nice! Marked as known'); });
  const fcRs = document.getElementById('fcRestart'); if (fcRs) fcRs.addEventListener('click', () => { fcState = { modId: mod.id, idx: 0, flipped: false, known: 0, review: 0 }; renderModuleDetail(); });
  const na = document.getElementById('modNotesArea'); if (na) na.addEventListener('input', () => { state.notes[mod.id] = na.value; saveState(); });
  bindCommon(el);
}

function vaultRowHtml(r) {
  const saved = state.savedRes.includes(r.id);
  const { mod } = findMod(r.modId);
  const cls = r.type === 'EXAM' ? 'st-blue' : r.type === 'TD' ? 'st-violet' : r.type === 'COURS' ? 'st-green' : r.type === 'SUMMARY' ? 'st-amber' : 'st-soft';
  return `<div class="vault-row">
    <div class="vault-row-left" data-prev-res="${esc(r.id)}">
      <span class="sticker ${cls}">${esc(r.type)}</span>
      <div style="min-width:0;">
        <div class="vault-row-title">${esc(r.title)}</div>
        <div class="subtle">${esc(r.major)} · ${esc(mod.name)} · ${r.year}${r.hasCorrection ? ' · ✓ Correction' : ''} · ★ ${r.rating}</div>
      </div>
    </div>
    <div class="flex gap-6">
      <button class="icon-btn" style="width:32px;height:32px;" data-add-col="${esc(r.id)}" title="Add to Collection">📁</button>
      <button class="icon-btn" style="width:32px;height:32px;background:${saved ? 'var(--amber-soft)' : 'var(--surface)'}" data-save-res="${esc(r.id)}" title="Bookmark">🔖</button>
    </div>
  </div>`;
}
