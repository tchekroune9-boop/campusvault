/* CampusVault: home.js */
/* CampusVault: home.js */
// 1. HOME
function renderHome() {
  const hasMaj = !!state.majorChosen;
  const m = mj(); const prog = getProgress();
  const resList = hasMaj ? state.resources.filter(r => r.major === m.code).slice(0, 4) : state.resources.slice(0, 4);
  const el = document.getElementById('view-home');
  el.innerHTML = `
    <div class="lane-row">
      <div class="flex items-center gap-12 wrap">
        <h1 class="lane-title">${hasMaj ? 'Hey! Pick your L1 lane' : 'Welcome! Choose your L1 major'}</h1>
        <div class="major-pills">
          ${Object.values(MAJORS).map(x => `<button class="mpill ${hasMaj && state.major === x.code ? 'active' : ''}" style="--m-color:${x.color}" data-pick-major="${x.code}"><span class="dot" style="background:${x.color}"></span>${x.short}</button>`).join('')}
        </div>
      </div>
      <button class="sticker st-soft" data-nav="majors">Explore all 5 majors →</button>
    </div>

    <div class="feature-strip">
      ${hasMaj ? `<div class="hero-cobalt">
        <div class="flex items-center justify-between wrap gap-8">
          <span style="font-size:11px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;">${esc(m.code)} · ${esc(m.name[state.lang])} · L1</span>
          <span class="sticker st-amber">${prog.done} / ${prog.total} chapters cleared</span>
        </div>
        <h2>Syllabus Progress — ${prog.pct}% done</h2>
        <div class="sunny-bar-wrap"><div class="sunny-bar" style="width:${prog.pct}%"></div></div>
        <div class="flex items-center gap-8 wrap">
          <button class="btn btn-white btn-sm" data-open-major="${esc(m.code)}">Open ${esc(m.code)} Modules</button>
          <button class="btn btn-outline-white btn-sm" data-nav="vault">Browse Vault</button>
        </div>
      </div>` : `<div class="hero-cobalt">
        <div class="flex items-center justify-between wrap gap-8">
          <span style="font-size:11px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;">NO MAJOR SELECTED YET · L1</span>
          <span class="sticker st-amber">Optional</span>
        </div>
        <h2>Choose your major in Settings to see your progress</h2>
        <div style="font-size:13.5px;opacity:.92;margin:6px 0 12px;">Pick your major above or inside <strong>Settings → Account</strong> to unlock your personal syllabus progress &amp; module feed. You can still browse every major freely.</div>
        <div class="flex items-center gap-8 wrap">
          <button class="btn btn-white btn-sm" data-nav="settings">Choose Major in Settings →</button>
          <button class="btn btn-outline-white btn-sm" data-nav="majors">Explore All 5 Majors</button>
        </div>
      </div>`}
      ${(() => {
        const ex = state.nextExam || { modId: 'st-ana1', title: 'Analyse 1 Midterm', date: new Date(Date.now() + 14*86400000).toISOString().slice(0,10), room: 'Amphi A · 09:00 AM' };
        const dLeft = Math.max(0, Math.ceil((new Date(ex.date + 'T09:00:00') - new Date()) / 86400000));
        return `<div class="countdown-card" style="${dLeft <= 7 ? 'border-color:#E11D48;background:#FFF1F2;' : ''}">
          <div class="flex items-center justify-between gap-8 wrap"><span class="sticker st-coral">${dLeft <= 7 ? '🚨 PANIC ZONE' : '⏳ NEXT EXAM'}</span><button type="button" class="link-btn" id="homeEditExam" style="font-size:11.5px;">✎ Set Date</button></div>
          <div><div class="days-big">${dLeft === 0 ? 'TODAY' : dLeft + ' DAY' + (dLeft > 1 ? 'S' : '')}</div><div style="font-weight:850;font-size:15px;margin-top:4px;">${esc(ex.title)}</div><div class="subtle">${esc(ex.date)} · ${esc(ex.room || 'TBA')}</div></div>
          <div class="flex gap-6">
            <button class="btn btn-accent btn-sm" style="flex:1;" id="homePanicBtn">🚨 7-Day Survival Pack</button>
            <button class="btn btn-dark btn-sm" id="homeStartFocus">▶ 25m</button>
          </div>
        </div>`;
      })()}
    </div>

    <div class="quick-row">
      <button class="qt-tile card-click" style="background:var(--green-soft);" data-nav="calc"><span class="qt-icon" style="background:var(--green);">🏆</span><div><div style="font-weight:850;">XP Shop &amp; Leaders</div><div class="subtle">Top students &amp; redeem XP</div></div></button>
      <button class="qt-tile card-click" style="background:var(--accent-soft);" data-nav="study"><span class="qt-icon" style="background:var(--accent);">⏱</span><div><div style="font-weight:850;">Study Space</div><div class="subtle">Timer, saved PDFs & YouTube</div></div></button>
      <button class="qt-tile card-click" style="background:var(--violet-soft);" data-nav="qa"><span class="qt-icon" style="background:var(--violet);">?</span><div><div style="font-weight:850;">Ask Q&amp;A</div><div class="subtle">Get unstuck on a TD</div></div></button>
      <button class="qt-tile card-click" style="background:var(--amber-soft);" data-nav="vault"><span class="qt-icon" style="background:#D97706;">📁</span><div><div style="font-weight:850;">Resource Vault</div><div class="subtle">Exams, TDs &amp; PDFs</div></div></button>
    </div>

    <div class="cv-carousel-wrap mb-12">
      <div class="flex items-center justify-between mb-8">
        <strong style="font-size:14.5px;">✨ Featured L1 Majors</strong>
        <div class="flex items-center gap-6">
          <button type="button" class="icon-btn cv-car-prev" aria-label="Previous major">‹</button>
          <button type="button" class="icon-btn cv-car-next" aria-label="Next major">›</button>
        </div>
      </div>
      <div class="cv-carousel-track">
        ${Object.values(MAJORS).map(x => `<button type="button" class="cv-car-card card card-click" data-open-major="${esc(x.code)}" style="border-top:3px solid ${x.color};text-align:left;">
          <div class="flex items-center justify-between gap-6">
            <span class="sticker st-soft" style="color:${x.color};font-weight:900;">${esc(x.short || x.code)}</span>
            <span class="subtle" style="font-size:10.5px;">L1</span>
          </div>
          <div style="font-weight:850;font-size:13.5px;margin-top:8px;line-height:1.25;">${esc(x.name[state.lang] || x.name.en)}</div>
          <div class="subtle mt-4" style="font-size:11.5px;">${(x.modules || []).length ? (x.modules.length + ' modules') : 'Awaiting list'}</div>
        </button>`).join('')}
      </div>
      <div class="cv-carousel-dots"></div>
    </div>

    ${resList.length ? `<div class="cv-carousel-wrap mb-12">
      <div class="flex items-center justify-between mb-8">
        <strong style="font-size:14.5px;">📄 Recent Exams &amp; PDFs</strong>
        <div class="flex items-center gap-6">
          <button type="button" class="icon-btn cv-car-prev" aria-label="Previous resource">‹</button>
          <button type="button" class="icon-btn cv-car-next" aria-label="Next resource">›</button>
        </div>
      </div>
      <div class="cv-carousel-track">
        ${resList.map(r => `<button type="button" class="cv-car-card card card-click" data-prev-res="${r.id}" style="text-align:left;">
          <span class="sticker st-blue" style="font-size:10px;">${esc(r.type || 'PDF')}</span>
          <div style="font-weight:850;font-size:13px;margin-top:8px;line-height:1.25;">${esc(r.title)}</div>
          <div class="subtle mt-4" style="font-size:11px;">${esc(r.major || 'L1')} · Tap to preview</div>
        </button>`).join('')}
      </div>
      <div class="cv-carousel-dots"></div>
    </div>` : ''}

    <div class="card mb-12" id="cvWhatsNewCard" style="border-inline-start:5px solid var(--accent);">
      <div class="flex items-center justify-between gap-8 wrap mb-8">
        <strong style="font-size:14.5px;">🚀 What’s New in CampusVault</strong>
        <span class="sticker st-blue" style="font-size:10.5px;">Latest Update</span>
      </div>
      <div class="stack" style="gap:5px;font-size:12.5px;line-height:1.45;">
        <div>• <strong>9 Mobile &amp; PC UI Patterns</strong> — Tab Bar badges, Bottom Sheets, Swipe Actions, Pull-to-Refresh, Carousels, Skeletons, smart Toasts, 3-Step Sign Up &amp; Speed Dial (+).</div>
        <div>• <strong>Comment GIFs &amp; Custom Stickers</strong> — Search &amp; post GIFs in comments, upload reusable stickers in Profile, and send them inside DMs.</div>
        <div>• <strong>5 New Full-Style Themes</strong> — Signal, Aero, Frontier, Soft Cyber &amp; Nostalgia — preview them anytime in Profile → Themes.</div>
        <div>• <strong>Safety &amp; Focus</strong> — Deep 50/10 &amp; 90/15 timers fixed, DM profanity filter, PDF security check (24h review), Support Tickets, &amp; Do Not Disturb mode.</div>
      </div>
    </div>

    <div class="card mb-12" id="homeUniCalCard">
      ${(() => {
        if (!Array.isArray(state.uniCalendar)) state.uniCalendar = [];
        const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'];
        const todayIdx = new Date().getDay(); // 0=Sun..4=Thu
        const todayName = DAYS[todayIdx] || 'Sun';
        if (!state.uniCalDay) state.uniCalDay = 'All';
        const TYPE_COLORS = { Cours: '#2563EB', TD: '#7C3AED', TP: '#16A34A', Exam: '#E11D48', Deadline: '#D97706' };
        const items = state.uniCalendar
          .filter(it => state.uniCalDay === 'All' || it.day === state.uniCalDay)
          .slice()
          .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || (a.time || '').localeCompare(b.time || ''));
        return `
          <div class="flex items-center justify-between wrap gap-8 mb-10">
            <div>
              <div class="flex items-center gap-8 wrap">
                <strong style="font-size:16px;">🗓 My University Calendar</strong>
                <span class="sticker st-soft">${state.uniCalendar.length} scheduled</span>
              </div>
              <div class="subtle">Add your majors, lectures (Cours), TDs, TPs, exams &amp; deadlines</div>
            </div>
            <button type="button" class="btn btn-accent btn-sm" id="btnAddUniCal">+ Add Item</button>
          </div>
          <div class="pill-row mb-10">
            ${['All', ...DAYS].map(d => `<button type="button" class="chip ${state.uniCalDay === d ? 'active' : ''}" data-cal-day="${d}">${d === todayName ? '● ' + d : d}</button>`).join('')}
          </div>
          <div class="grid-3" style="gap:8px;">
            ${items.length ? items.map(it => {
              const col = TYPE_COLORS[it.type] || '#2563EB';
              return `<div class="vault-row" style="border-inline-start:5px solid ${col};align-items:flex-start;gap:8px;padding:10px 12px;">
                <div style="flex:1;min-width:0;">
                  <div class="flex items-center gap-6 wrap mb-4">
                    <span class="sticker" style="background:${col};color:#fff;font-size:10px;padding:1px 6px;">${esc(it.type)}</span>
                    <span class="sticker st-soft" style="font-size:10px;padding:1px 6px;">${esc(it.day)} · ${esc(it.time || 'TBA')}</span>
                    ${it.major ? `<span class="subtle" style="font-size:10.5px;font-weight:800;">${esc(it.major)}</span>` : ''}
                  </div>
                  <strong style="font-size:13.5px;display:block;">${esc(it.title)}</strong>
                  ${it.room ? `<div class="subtle" style="font-size:11.5px;">📍 ${esc(it.room)}</div>` : ''}
                </div>
                <button type="button" class="btn btn-surface btn-sm" style="padding:2px 7px;font-size:11px;" data-del-cal="${esc(it.id)}" title="Remove">✕</button>
              </div>`;
            }).join('') : `<div class="card-flat subtle" style="grid-column:1/-1;text-align:center;padding:18px;">
              No classes or TDs added${state.uniCalDay !== 'All' ? ' for ' + state.uniCalDay : ''} yet — tap <strong>+ Add Item</strong> to build your personal L1 timetable!
            </div>`}
          </div>
        `;
      })()}
    </div>

    <div class="mb-12">
      <div class="sec-head"><h3>Recently Viewed Modules</h3></div>
      ${(state.recentMods || []).length ? `<div class="grid-3">
        ${state.recentMods.map(id => { const { mod, major } = findMod(id); return `<button class="card card-click" style="padding:13px;" data-open-mod="${mod.id}">
          <div class="flex items-center justify-between mb-8"><span class="sticker" style="background:${major.color};color:#fff;">${major.code} · ${semLabel(mod.sem)}</span><span class="subtle">Coef ${mod.coef}</span></div>
          <strong style="font-size:14px;">${esc(mod.name)}</strong>
        </button>`; }).join('')}
      </div>` : `<div class="card-flat subtle">No modules viewed yet — open any major to start browsing modules, Q&amp;A, and exams.</div>`}
    </div>

    <div class="home-split">
      <div>
        <div class="sec-head"><h3>${hasMaj ? 'Latest in ' + esc(m.code) : 'Latest Across All Majors'}</h3><button class="link-btn" data-nav="vault">See all →</button></div>
        <div class="stack">${resList.length ? resList.map(r => vaultRowHtml(r)).join('') : '<div class="card-flat subtle">No documents uploaded for this major yet.</div>'}</div>
      </div>
      <div>
        <div class="sec-head"><h3>👑 Founder Updates</h3><button class="link-btn" data-nav="feed">Open Feed →</button></div>
        ${(() => {
          const updates = (state.founderUpdates || []).filter(u => u.target === 'ALL' || (hasMaj && u.target === state.major));
          const founderPost = (state.posts || []).find(p => p.authorRole === 'founder' || (state.user?.role === 'founder' && p.author === state.user.name));
          let out = '';
          if (updates.length) {
            out += updates.slice(0, 2).map(u => `<div class="card" style="background:var(--amber-soft);border-color:var(--border);margin-bottom:8px;">
              <div class="flex items-center justify-between mb-6"><span class="sticker st-dark">👑 Founder News</span><span class="sticker st-soft">${esc(u.target === 'ALL' ? 'All Majors' : u.target)} · ${esc(u.time || 'Just now')}</span></div>
              <div style="font-size:14px;font-weight:700;line-height:1.45;">${esc(u.text)}</div>
            </div>`).join('');
          } else if (state.globalAnnouncement) {
            out += `<div class="card" style="background:var(--amber-soft);border-color:var(--border);margin-bottom:8px;">
              <div class="flex items-center justify-between mb-6"><span class="sticker st-dark">👑 Founder Announcement</span><span class="sticker st-soft">All Majors</span></div>
              <div style="font-size:14px;font-weight:700;line-height:1.45;">${esc(state.globalAnnouncement)}</div>
            </div>`;
          }
          if (founderPost) {
            out += `<div class="mt-8">${postCardHtml(founderPost, true)}</div>`;
          }
          if (!out) {
            out = `<div class="card-flat subtle">No founder updates or news posted for ${hasMaj ? esc(m.code) : 'your major'} yet. Check back here for announcements and latest founder posts!</div>`;
          }
          return out;
        })()}
      </div>
    </div>
  `;
  el.querySelectorAll('[data-pick-major]').forEach(b => b.addEventListener('click', () => { state.major = b.dataset.pickMajor; state.majorChosen = true; saveState(); renderAll(); }));
  el.querySelectorAll('[data-open-major]').forEach(b => b.addEventListener('click', () => openMajorPage(b.dataset.openMajor)));
  el.querySelectorAll('[data-open-mod]').forEach(b => b.addEventListener('click', () => openModulePage(b.dataset.openMod)));
  el.querySelectorAll('[data-cal-day]').forEach(b => b.addEventListener('click', () => { state.uniCalDay = b.dataset.calDay; saveState(); renderHome(); }));
  el.querySelectorAll('[data-del-cal]').forEach(b => b.addEventListener('click', () => {
    state.uniCalendar = (state.uniCalendar || []).filter(x => x.id !== b.dataset.delCal);
    saveState(); renderHome(); toast('Removed from calendar');
  }));
  const addCalBtn = document.getElementById('btnAddUniCal');
  if (addCalBtn) addCalBtn.addEventListener('click', () => {
    const defMaj = state.majorChosen ? state.major : 'ST';
    openModal(`<div class="modal-head"><h3>🗓 Add to University Calendar</h3><button class="icon-btn" id="clUniCal">×</button></div>
      <form id="uniCalForm" class="stack">
        <div><label class="field-label">Module / Title</label><input class="input" id="ucTitle" required placeholder="e.g. Analyse 1, TD Série 2 Physique"></div>
        <div class="grid-2">
          <div><label class="field-label">Type</label><select class="select" id="ucType"><option>Cours</option><option>TD</option><option>TP</option><option>Exam</option><option>Deadline</option></select></div>
          <div><label class="field-label">Major</label><select class="select" id="ucMajor">${Object.keys(MAJORS).map(k => `<option value="${k}" ${k===defMaj?'selected':''}>${k}</option>`).join('')}</select></div>
        </div>
        <div class="grid-2">
          <div><label class="field-label">Day</label><select class="select" id="ucDay"><option>Sun</option><option>Mon</option><option>Tue</option><option>Wed</option><option>Thu</option></select></div>
          <div><label class="field-label">Time</label><input class="input" id="ucTime" placeholder="e.g. 08:30 – 10:00"></div>
        </div>
        <div><label class="field-label">Room / Amphi (optional)</label><input class="input" id="ucRoom" placeholder="e.g. Amphi A, Salle 12, Lab 3"></div>
        <button class="btn btn-accent" type="submit">Add to Calendar</button>
      </form>`);
    document.getElementById('clUniCal').addEventListener('click', closeModal);
    document.getElementById('uniCalForm').addEventListener('submit', e => {
      e.preventDefault();
      if (!Array.isArray(state.uniCalendar)) state.uniCalendar = [];
      state.uniCalendar.push({
        id: 'uc' + Date.now(),
        title: document.getElementById('ucTitle').value.trim(),
        type: document.getElementById('ucType').value,
        major: document.getElementById('ucMajor').value,
        day: document.getElementById('ucDay').value,
        time: document.getElementById('ucTime').value.trim() || 'TBA',
        room: document.getElementById('ucRoom').value.trim()
      });
      saveState(); closeModal(); renderHome(); toast('Added to your University Calendar!');
    });
  });
  document.getElementById('homeStartFocus').addEventListener('click', () => { startTimer(); nav('study'); });
  const edEx = document.getElementById('homeEditExam');
  if (edEx) edEx.addEventListener('click', () => {
    const ex = state.nextExam || { modId: mj().modules[0].id, title: 'Midterm', date: new Date(Date.now() + 7*86400000).toISOString().slice(0,10), room: 'Amphi A · 09:00 AM' };
    openModal(`<div class="modal-head"><h3>⏳ Set Your Exam Date</h3><button class="icon-btn" id="clExD">×</button></div>
      <form id="exDF" class="stack">
        <select class="select" id="exModSel">${Object.values(MAJORS).flatMap(m => m.modules.map(md => `<option value="${md.id}" ${md.id===ex.modId?'selected':''}>${m.code} · ${esc(md.name)}</option>`)).join('')}</select>
        <input class="input" id="exTitleInp" required value="${esc(ex.title)}" placeholder="e.g. Analyse 1 Midterm">
        <input class="input" id="exDateInp" type="date" required value="${esc(ex.date)}">
        <input class="input" id="exRoomInp" value="${esc(ex.room || '')}" placeholder="Room & time (e.g. Amphi A · 09:00 AM)">
        <button class="btn btn-accent" type="submit">Save Countdown</button>
      </form>`);
    document.getElementById('clExD').addEventListener('click', closeModal);
    document.getElementById('exDF').addEventListener('submit', e => {
      e.preventDefault();
      state.nextExam = {
        modId: document.getElementById('exModSel').value,
        title: document.getElementById('exTitleInp').value.trim(),
        date: document.getElementById('exDateInp').value,
        room: document.getElementById('exRoomInp').value.trim()
      };
      saveState(); closeModal(); renderHome(); toast('Exam countdown updated!');
    });
  });
  const pnBtn = document.getElementById('homePanicBtn');
  if (pnBtn) pnBtn.addEventListener('click', () => {
    const ex = state.nextExam || { modId: 'st-ana1', title: 'Analyse 1 Midterm', date: '' };
    const { mod, major } = findMod(ex.modId);
    const pack = state.resources.filter(r => r.modId === mod.id);
    const savedPack = pack.filter(r => state.savedRes.includes(r.id));
    const shown = (savedPack.length ? savedPack : pack).slice(0, 6);
    openModal(`<div class="modal-head"><h3>🚨 7-Day Survival Pack</h3><button class="icon-btn" id="clPn">×</button></div>
      <div class="card-flat mb-12" style="background:#FFF1F2;border-color:#E11D48;">
        <strong>${major.code} · ${esc(mod.name)}</strong>
        <div class="subtle">${savedPack.length ? `Showing ${savedPack.length} saved file(s) for panic review` : `No saved files for this module yet — showing top ${shown.length} Vault picks!`}</div>
      </div>
      <div class="stack" style="gap:8px;max-height:280px;overflow-y:auto;">
        ${shown.map(r => `<div class="vault-row"><div><strong style="font-size:13px;">${esc(r.title)}</strong><div class="subtle">${r.type} · ${r.year}${r.hasCorrection ? ' · ✓ Correction' : ''}</div></div><button class="btn btn-accent btn-sm" data-pn-open="${r.id}">Open</button></div>`).join('') || '<div class="subtle">No resources uploaded yet for this module.</div>'}
      </div>
      <div class="flex gap-8 mt-12">
        <button class="btn btn-surface" style="flex:1;" id="pnGoMod">Open Module & Flashcards</button>
        <button class="btn btn-dark" style="flex:1;" id="pnStart25">▶ Start 25m Focus</button>
      </div>`);
    document.getElementById('clPn').addEventListener('click', closeModal);
    document.querySelectorAll('[data-pn-open]').forEach(b => b.addEventListener('click', () => { closeModal(); openResModal(b.dataset.pnOpen); }));
    document.getElementById('pnGoMod').addEventListener('click', () => { closeModal(); state.modTab = 'flashcards'; openModulePage(mod.id); });
    document.getElementById('pnStart25').addEventListener('click', () => { closeModal(); startTimer(); nav('study'); });
  });
  bindCommon(el);
}
