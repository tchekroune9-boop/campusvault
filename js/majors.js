/* CampusVault: majors.js */
/* CampusVault: majors.js */
// 2. EXPLORE MAJORS
function renderMajors() {
  const el = document.getElementById('view-majors');
  el.innerHTML = `
    <div class="sec-head">
      <div><h2>Explore Majors</h2><div class="subtle">Step 1: Choose your major → Level → Semester → Module → Courses & Exams</div></div>
    </div>
    <input class="input mb-12" id="majorSearchInp" placeholder="Search majors (e.g. ST, Biology, Medicine, Informatique)...">
    <div class="grid-3" id="majorGrid"></div>
  `;
  const draw = () => {
    const q = (document.getElementById('majorSearchInp').value || '').toLowerCase();
    const hits = Object.values(MAJORS).filter(m => (m.code + ' ' + m.name.en + ' ' + m.name.fr + ' ' + m.desc.en).toLowerCase().includes(q));
    document.getElementById('majorGrid').innerHTML = hits.map(m => `<button class="card card-click" style="display:flex;flex-direction:column;gap:10px;border-top:6px solid ${m.color};" data-open-major="${m.code}">
      <div class="flex items-center justify-between"><span style="font-size:26px;">${m.icon}</span><span class="sticker" style="background:${m.color};color:#fff;">${m.code}</span></div>
      <strong style="font-size:17px;">${esc(m.name[state.lang])}</strong>
      <p class="muted" style="margin:0;font-size:13px;">${esc(m.desc[state.lang])}</p>
      <div class="flex items-center gap-6 wrap mt-8">
        <span class="sticker st-green">L1 Active</span>
        <span class="sticker st-soft">L2 · L3 Soon</span>
        <span class="subtle">${m.modules.length} modules</span>
      </div>
    </button>`).join('') || `<div class="card-flat muted">No majors match "${esc(q)}".</div>`;
    document.querySelectorAll('[data-open-major]').forEach(b => b.addEventListener('click', () => openMajorPage(b.dataset.openMajor)));
  };
  document.getElementById('majorSearchInp').addEventListener('input', draw);
  draw();
}

// 3. DEDICATED MAJOR PAGE
function renderMajorDetail() {
  const m = mj(state.detailMajor);
  const list = m.modules.filter(x => (x.sem === state.sem || x.sem === 0));
  const el = document.getElementById('view-major-detail');
  el.innerHTML = `
    <div class="crumb"><button data-nav="majors">Explore Majors</button> › <span>${esc(m.code)}</span> › <span>L1</span></div>
    <div class="card mb-12" style="background:${m.color};color:#fff;border-color:#1A1816;">
      <div class="flex items-center justify-between wrap gap-10">
        <div>
          <div style="font-size:12px;font-weight:850;opacity:.9;">${m.icon} ${esc(m.code)} · ACADEMIC DIRECTORY</div>
          <h2 style="margin:4px 0;">${esc(m.name[state.lang])}</h2>
          <p style="margin:0;opacity:.92;font-size:13.5px;">${esc(m.desc[state.lang])}</p>
        </div>
        <div class="flex gap-6 wrap">
          <span class="sticker st-amber">L1 Active</span>
          <span class="sticker st-soft" style="opacity:.85;">L2 Soon</span>
          <span class="sticker st-soft" style="opacity:.85;">L3 Soon</span>
        </div>
      </div>
    </div>

    <div class="sec-head">
      <h3>Select Semester & Module</h3>
      <div class="pill-row">
        <button class="chip ${state.sem === 1 ? 'active' : ''}" data-dsem="1">Semester 1 (S1)</button>
        <button class="chip ${state.sem === 2 ? 'active' : ''}" data-dsem="2">Semester 2 (S2)</button>
      </div>
    </div>

    <div class="grid-3">
      ${list.map(mod => {
        const done = mod.chapters.filter((_, i) => state.checked[`${mod.id}:${i}`]).length;
        const pct = Math.round((done / mod.chapters.length) * 100);
        const examCount = state.resources.filter(r => r.modId === mod.id && r.type === 'EXAM').length;
        const resCount = state.resources.filter(r => r.modId === mod.id).length;
        return `<button class="card card-click" style="display:flex;flex-direction:column;gap:9px;" data-open-mod="${mod.id}">
          <div class="flex items-center justify-between"><span class="sticker st-blue">Coef ${mod.coef}</span><span class="subtle">${creditText(mod)}</span></div>
          <strong style="font-size:15.5px;">${esc(mod.name)}</strong>
          <div class="flex gap-6 wrap">${mod.td ? '<span class="sticker st-soft">TD</span>' : ''}${mod.tp ? '<span class="sticker st-soft">TP</span>' : ''}<span class="sticker st-soft">${examCount} Exams · ${resCount} files</span></div>
          ${(state.majorChosen && m.code === state.major) ? `<div class="progress-wrap"><div class="progress-bar" style="width:${pct}%;background:${m.color};"></div></div>
          <div class="subtle">${done}/${mod.chapters.length} chapters · Open Courses & Exams →</div>` : `<div class="subtle">Open Modules, Q&amp;A &amp; Exams →</div>`}
        </button>`;
      }).join('')}
    </div>
  `;
  el.querySelectorAll('[data-dsem]').forEach(b => b.addEventListener('click', () => { state.sem = Number(b.dataset.dsem); saveState(); renderMajorDetail(); }));
  el.querySelectorAll('[data-open-mod]').forEach(b => b.addEventListener('click', () => openModulePage(b.dataset.openMod, 'courses')));
}

// 4. DEDICATED MODULE PAGE (Major → Level → Semester → Module → Courses/TD/TP/Exams/Summaries)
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
  const tabs = [
    { id: 'courses', label: 'Courses & Chapters' },
    { id: 'td', label: 'TD' },
    ...(mod.tp ? [{ id: 'tp', label: 'TP' }] : []),
    { id: 'exams', label: 'Exams & Corrections' },
    { id: 'summaries', label: 'Summaries' },
    { id: 'flashcards', label: '🃏 Flashcards' },
    { id: 'notes', label: 'My Notes' }
  ];
  const modRes = state.resources.filter(r => r.modId === mod.id);
  const exams = modRes.filter(r => r.type === 'EXAM' &&
    (state.examYearFilter === 'All' || String(r.year) === state.examYearFilter) &&
    (state.examTypeFilter === 'All' || (r.examType || 'Exam') === state.examTypeFilter));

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
          <div class="sec-head" style="margin:0;"><h3>Course PDFs</h3>${(state.user?.role === 'founder' || state.user?.role === 'admin') ? `<button class="btn btn-accent btn-sm" id="modUploadBtn">+ Upload</button>` : ''}</div>
          ${coursDocs.length ? coursDocs.map(r => vaultRowHtml(r)).join('') : `<div class="card-flat muted">No Course PDFs yet for this module.</div>`}
        </div>
      </div>`;
  } else if (state.modTab === 'td' || state.modTab === 'tp' || state.modTab === 'summaries') {
    const typeKey = state.modTab === 'td' ? 'TD' : state.modTab === 'tp' ? 'TP' : 'SUMMARY';
    const items = modRes.filter(r => r.type === typeKey);
    bodyHtml = `<div class="sec-head"><h3>${typeKey === 'SUMMARY' ? 'Revision Sheets & Summaries' : typeKey + ' Documents'}</h3>${(state.user?.role === 'founder' || state.user?.role === 'admin') ? `<button class="btn btn-accent btn-sm" id="modUploadBtn">+ Upload ${typeKey}</button>` : ''}</div>
      <div class="stack">${items.length ? items.map(r => vaultRowHtml(r)).join('') : `<div class="card-flat muted">No ${typeKey} files uploaded yet. Be the first!</div>`}</div>`;
  } else if (state.modTab === 'exams') {
    bodyHtml = `
      <div class="card mb-12 flex items-center justify-between wrap gap-10">
        <div class="flex items-center gap-8 wrap">
          <select class="select" id="exYearSel" style="width:auto;"><option value="All">All Years</option>${yearOptions()}</select>
          <select class="select" id="exTypeSel" style="width:auto;"><option value="All">All Types</option><option>EMD</option><option>Exam</option><option>Resit</option></select>
        </div>
        ${(state.user?.role === 'founder' || state.user?.role === 'admin') ? `<button class="btn btn-accent btn-sm" id="modUploadBtn">+ Upload Exam</button>` : ''}
      </div>
      <div class="stack">${exams.length ? exams.map(r => vaultRowHtml(r)).join('') : `<div class="card-flat muted">No exams match these filters yet.</div>`}</div>`;
  } else if (state.modTab === 'flashcards') {
    const deck = FLASHCARDS[mod.id] || [
      { q: `Core concept #1 in ${mod.name}: what chapter carries the biggest exam weight?`, a: `Focus first on "${mod.chapters[0] || 'Chapter 1'}" and its solved TD exercises.` },
      { q: `Study drill for ${mod.name}: how do you test mastery before the EMD?`, a: `Close the course PDF, solve 2 past exam questions timed, then verify with the correction.` },
      { q: `Module formula check: Coef & Credits for ${mod.name}?`, a: `Coef ${mod.coef} · ${creditText(mod)} · Semester ${mod.sem}.` }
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
    <div class="crumb"><button data-nav="majors">Explore Majors</button> › <button data-open-major="${major.code}">${major.code}</button> › <span>L1</span> › <span>${semLabel(mod.sem)}</span> › <span>${esc(mod.name)}</span></div>
    <div class="card mb-12 flex items-center justify-between wrap gap-10" style="border-inline-start:6px solid ${major.color};">
      <div>
        <h2 style="margin:0;">${esc(mod.name)}</h2>
        <div class="flex gap-6 wrap mt-8"><span class="sticker" style="background:${major.color};color:#fff;">${major.code} · ${semLabel(mod.sem)}</span><span class="sticker st-soft">Coef ${mod.coef}</span><span class="sticker st-soft">${creditText(mod)}</span></div>
      </div>
      <button class="btn btn-surface btn-sm" data-nav="calc">Open Calculator</button>
    </div>
    <div class="pill-row mb-12">${tabs.map(t => `<button class="chip ${state.modTab === t.id ? 'active' : ''}" data-mtab="${t.id}">${t.label}</button>`).join('')}</div>
    ${bodyHtml}
  `;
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
