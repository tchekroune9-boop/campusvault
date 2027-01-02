/* CampusVault: notifications.js */
/* CampusVault: notifications.js */
// 10. NOTIFICATIONS
function renderNotifications() {
  const list = state.notifs.filter(n => state.notifTab === 'all' || n.cat === state.notifTab);
  const el = document.getElementById('view-notifications');
  el.innerHTML = `
    <div class="sec-head"><h2>Notifications</h2><button class="btn btn-surface btn-sm" id="markAllRead">Mark all read</button></div>
    <div class="pill-row mb-12">${['all','social','academic','system'].map(t => `<button class="chip ${state.notifTab === t ? 'active' : ''}" data-nt="${t}">${t.toUpperCase()}</button>`).join('')}</div>
    <div class="subtle mb-8" style="font-size:11.5px;">Tip: Swipe a notification left on mobile (or use the button) to toggle read status.</div>
    <div class="stack">${list.length ? list.map(n => `<div class="cv-swipe-wrap">
      <div class="cv-swipe-actions">
        <button type="button" class="cv-sw-btn cv-sw-read" data-nf-toggle="${n.id}" aria-label="${n.read ? 'Mark unread' : 'Mark read'}">${n.read ? '● Unread' : '✓ Read'}</button>
      </div>
      <div class="cv-swipe-fg card" style="${n.read ? '' : 'background:var(--accent-soft);'}">
        <div class="flex items-center justify-between wrap gap-10">
          <div style="flex:1;min-width:160px;"><div style="font-size:13.5px;">${n.text}</div><div class="subtle mt-8">${n.time}</div></div>
          <div class="flex items-center gap-6 wrap">
            ${n.kind === 'follow_req' && !n.handled ? `<button class="btn btn-accent btn-sm" data-nf-act="${n.id}">Accept</button><button class="btn btn-surface btn-sm" data-nf-act="${n.id}">Decline</button>` : ''}
            ${n.kind === 'appeal' ? `<button class="btn btn-surface btn-sm" id="btnAppeal">Appeal Decision</button>` : ''}
            <button type="button" class="btn btn-surface btn-sm" data-nf-toggle="${n.id}" title="${n.read ? 'Mark unread' : 'Mark read'}">${n.read ? 'Unread' : '✓ Read'}</button>
          </div>
        </div>
      </div>
    </div>`).join('') : '<div class="card subtle" style="text-align:center;padding:24px;">All caught up — no notifications here yet.</div>'}</div>
  `;
  document.getElementById('markAllRead').addEventListener('click', () => { state.notifs.forEach(n => n.read = true); saveState(); renderNav(); renderNotifications(); });
  el.querySelectorAll('[data-nt]').forEach(b => b.addEventListener('click', () => { state.notifTab = b.dataset.nt; renderNotifications(); }));
  el.querySelectorAll('[data-nf-act]').forEach(b => b.addEventListener('click', () => { const n = state.notifs.find(x => x.id === b.dataset.nfAct); if (n) { n.handled = true; n.read = true; } saveState(); renderNav(); renderNotifications(); toast('Updated'); }));
  el.querySelectorAll('[data-nf-toggle]').forEach(b => b.addEventListener('click', () => {
    const n = state.notifs.find(x => x.id === b.dataset.nfToggle);
    if (!n) return;
    n.read = !n.read; saveState(); renderNav(); renderNotifications();
    toast(n.read ? 'Marked as read' : 'Marked as unread', 'info');
  }));
  if (typeof cvBindSwipeActions === 'function') cvBindSwipeActions(el);
  const ap = document.getElementById('btnAppeal'); if (ap) ap.addEventListener('click', () => { openModal(`<div class="modal-head"><h3>Appeal Moderation Decision</h3><button class="icon-btn" id="clAp">×</button></div><textarea class="textarea" placeholder="Explain why this decision should be reviewed..."></textarea><button class="btn btn-accent mt-12" id="subAp">Submit Appeal</button>`); const cl = document.getElementById('clAp'); if (cl) cl.addEventListener('click', closeModal); const sb = document.getElementById('subAp'); if (sb) sb.addEventListener('click', () => { closeModal(); toast('Appeal sent to a moderator/admin'); }); });
}

// 11. SAVED COLLECTIONS
function renderCollections() {
  const el = document.getElementById('view-collections');
  if (!state.psTab) state.psTab = 'saved';
  if (!Array.isArray(state.personalNotes)) state.personalNotes = [];
  if (!Array.isArray(state.personalTasks)) state.personalTasks = [];
  if (!Array.isArray(state.personalReminders)) state.personalReminders = [];
  if (!state.psBoard || !Array.isArray(state.psBoard.cards)) {
    state.psBoard = {
      cards: [
        { id: 'c1', kind: 'topic', title: state.major + ' · Semester 1', text: 'Main study board', x: 40, y: 36 },
        { id: 'c2', kind: 'sub', title: 'Analyse 1', text: 'Limits, Derivatives, Integrals', x: 280, y: 36 },
        { id: 'c3', kind: 'note', title: 'Quick tip', text: 'Review TD3 before Sunday!', x: 280, y: 155 }
      ],
      links: [{ a: 'c1', b: 'c2' }]
    };
  }
  const doneCnt = state.personalTasks.filter(t => t.done).length;
  const pct = state.personalTasks.length ? Math.round((doneCnt / state.personalTasks.length) * 100) : 0;
  const noteQ = String(state.psNoteSearch || '').trim().toLowerCase();
  const filteredNotes = state.personalNotes
    .map((nt, i) => ({ ...nt, _i: i }))
    .filter(nt => !noteQ || (nt.title || '').toLowerCase().includes(noteQ) || (nt.body || '').toLowerCase().includes(noteQ) || (nt.tag || '').toLowerCase().includes(noteQ))
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  let bodyHtml = '';
  if (state.psTab === 'saved') {
    bodyHtml = `
      <div class="flex justify-end mb-10"><button class="btn btn-accent btn-sm" id="btnNewCol">+ New Folder</button></div>
      <div class="grid-2">${state.collections.map(col => `<div class="card">
        <div class="flex items-center justify-between mb-8"><strong style="font-size:15px;">📁 ${esc(col.name)}</strong><span class="sticker st-soft">${esc(col.privacy)}</span></div>
        <div class="subtle mb-10">${col.items.length} saved items</div>
        <div class="stack" style="gap:7px;">${col.items.map(rid => { const r = state.resources.find(x => x.id === rid); return r ? `<button class="trend-row" data-prev-res="${r.id}"><span>${esc(r.title)}</span><span class="subtle">${r.type}</span></button>` : ''; }).join('') || '<div class="subtle">Empty folder.</div>'}</div>
      </div>`).join('')}</div>
      <div class="card mt-16">
        <strong style="font-size:15px;">📄 All Saved PDFs (${(state.savedRes || []).length})</strong>
        <div class="stack mt-10" style="gap:7px;">
          ${(state.savedRes || []).map(rid => { const r = state.resources.find(x => x.id === rid); return r ? `<div class="cv-swipe-wrap"><div class="cv-swipe-actions"><button type="button" class="cv-sw-btn cv-sw-del" data-unsave-res="${r.id}">🗑 Remove</button></div><div class="cv-swipe-fg trend-row" style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;"><button type="button" style="flex:1;background:none;border:0;text-align:left;cursor:pointer;color:inherit;font:inherit;padding:0;" data-prev-res="${r.id}">${esc(r.title)}</button><span class="flex items-center gap-6"><span class="subtle">${esc(r.major)}</span><button type="button" class="icon-btn" style="width:24px;height:24px;font-size:12px;" data-unsave-res="${r.id}" title="Remove from saved" aria-label="Remove from saved">×</button></span></div></div>` : ''; }).join('') || '<div class="subtle">No saved PDFs yet — save any file from the Vault!</div>'}
        </div>
      </div>`;
  } else if (state.psTab === 'notes') {
    bodyHtml = `
      <div class="grid-2">
        <div class="card stack">
          <div class="flex items-center justify-between gap-8 wrap">
            <strong>📝 Study Notes (${state.personalNotes.length})</strong>
            <input class="input" id="psNoteSearch" value="${esc(state.psNoteSearch || '')}" placeholder="🔍 Filter notes..." style="width:155px;padding:5px 10px;font-size:12px;">
          </div>
          <form id="psNoteForm" class="stack" style="gap:8px;">
            <div class="flex gap-6">
              <input class="input" id="psNoteTitle" style="flex:1;" required placeholder="Note title...">
              <select class="select" id="psNoteTag" style="width:110px;">
                <option value="Cours">Cours</option><option value="TD">TD</option><option value="Exam">Exam</option><option value="Idea">Idea</option>
              </select>
            </div>
            <textarea class="input" id="psNoteBody" rows="3" placeholder="Write formulas, summaries, or links..."></textarea>
            <button class="btn btn-accent btn-sm" type="submit">+ Save Note</button>
          </form>
          <div class="stack" style="gap:8px;">
            ${filteredNotes.map(nt => `<div class="card-flat" style="${nt.pinned ? 'border-color:var(--accent);background:var(--accent-soft);' : ''}">
              <div class="flex items-center justify-between gap-6">
                <div class="flex items-center gap-6 wrap"><strong>${nt.pinned ? '📌 ' : ''}${esc(nt.title)}</strong><span class="sticker st-soft" style="font-size:10px;">${esc(nt.tag || 'Cours')}</span></div>
                <div class="flex gap-4">
                  <button type="button" class="icon-btn" style="width:24px;height:24px;font-size:11px;" data-ps-pinnote="${nt._i}" title="Pin / Unpin">📌</button>
                  <button type="button" class="icon-btn" style="width:24px;height:24px;font-size:12px;" data-ps-delnote="${nt._i}">×</button>
                </div>
              </div>
              <div class="subtle" style="white-space:pre-wrap;margin-top:4px;">${esc(nt.body || '')}</div>
            </div>`).join('') || '<div class="subtle">No notes match yet.</div>'}
          </div>
        </div>
        <div class="card stack">
          <div class="flex items-center justify-between"><strong>✅ Study Tracker</strong><span class="sticker st-blue">${doneCnt}/${state.personalTasks.length} · ${pct}%</span></div>
          <div style="height:10px;border-radius:99px;background:var(--soft);overflow:hidden;border:1.5px solid var(--border);"><div style="height:100%;width:${pct}%;background:linear-gradient(90deg,var(--accent),#22C55E);transition:width .25s;"></div></div>
          <form id="psTaskForm" class="flex gap-6">
            <input class="input" id="psTaskInp" style="flex:1;" required placeholder="Add goal (e.g. Finish TD2 Physique)">
            <button class="btn btn-accent btn-sm" type="submit">Add</button>
          </form>
          <div class="stack" style="gap:6px;">
            ${state.personalTasks.map((tk, i) => `<div class="vault-row" style="gap:8px;">
              <label class="flex items-center gap-8" style="flex:1;cursor:pointer;"><input type="checkbox" data-ps-tk="${i}" ${tk.done ? 'checked' : ''}><span style="${tk.done ? 'text-decoration:line-through;opacity:.6;' : ''}">${esc(tk.text)}</span></label>
              <button type="button" class="icon-btn" style="width:24px;height:24px;font-size:12px;" data-ps-deltk="${i}">×</button>
            </div>`).join('') || '<div class="subtle">Add your first study goal above!</div>'}
          </div>
          ${doneCnt > 0 ? `<button type="button" class="btn btn-surface btn-sm" id="btnPsClearDone">🧹 Clear Completed (${doneCnt})</button>` : ''}
        </div>
      </div>`;
  } else if (state.psTab === 'calendar') {
    const todayIso = new Date().toISOString().slice(0, 10);
    const sorted = [...state.personalReminders].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    const upCnt = sorted.filter(r => !r.done).length;
    const overdueCnt = sorted.filter(r => !r.done && r.date && r.date < todayIso).length;
    bodyHtml = `
      <div class="stack" style="gap:12px;">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;">
          <div class="card-flat" style="text-align:center;"><strong style="font-size:20px;">${upCnt}</strong><div class="subtle">Upcoming</div></div>
          <div class="card-flat" style="text-align:center;"><strong style="font-size:20px;color:#E11D48;">${overdueCnt}</strong><div class="subtle">Overdue</div></div>
          <div class="card-flat" style="text-align:center;"><strong style="font-size:20px;color:#16A34A;">${sorted.length - upCnt}</strong><div class="subtle">Completed</div></div>
        </div>
        <div class="card stack">
          <strong>📅 Add Reminder</strong>
          <form id="psRemForm" class="flex gap-8 wrap">
            <input class="input" id="psRemTitle" style="flex:1;min-width:170px;" required placeholder="Exam / TD / Deadline...">
            <input class="input" id="psRemDate" type="date" required style="width:155px;">
            <input class="input" id="psRemTime" type="time" style="width:115px;">
            <select class="select" id="psRemCat" style="width:115px;"><option>Exam</option><option>TD</option><option>TP</option><option>Personal</option></select>
            <select class="select" id="psRemPri" style="width:105px;"><option value="high">🔴 High</option><option value="normal" selected>🟡 Normal</option><option value="low">🟢 Low</option></select>
            <button class="btn btn-accent btn-sm" type="submit">+ Add</button>
          </form>
        </div>
        <div class="stack" style="gap:8px;">
          ${sorted.map(rm => {
            const isOver = !rm.done && rm.date && rm.date < todayIso;
            const pCol = rm.pri === 'high' ? '#E11D48' : (rm.pri === 'low' ? '#16A34A' : '#F59E0B');
            return `<div class="card" style="padding:12px 14px;border-left:4px solid ${rm.done ? '#16A34A' : pCol};">
              <div class="flex items-center justify-between gap-8 wrap">
                <div class="flex items-center gap-8 wrap">
                  <span class="sticker ${rm.done ? 'st-green' : (isOver ? 'st-coral' : 'st-amber')}">${isOver ? '⚠ Overdue · ' : ''}${esc(rm.date)}${rm.time ? ' ' + esc(rm.time) : ''}</span>
                  <span class="sticker st-soft" style="font-size:10.5px;">${esc(rm.cat || 'Study')}</span>
                  <strong style="${rm.done ? 'text-decoration:line-through;opacity:.6;' : ''}">${esc(rm.title)}</strong>
                </div>
                <div class="flex gap-6">
                  <button type="button" class="btn btn-surface btn-sm" data-ps-donerem="${esc(rm.id)}">${rm.done ? 'Undo' : '✓ Done'}</button>
                  <button type="button" class="icon-btn" style="width:28px;height:28px;" data-ps-delrem="${esc(rm.id)}">×</button>
                </div>
              </div>
            </div>`;
          }).join('') || '<div class="card-flat subtle" style="text-align:center;padding:24px;">No reminders yet — add your next Exam or TD above!</div>'}
        </div>
      </div>`;
  } else if (state.psTab === 'map') {
    bodyHtml = `
      <div class="card stack">
        <div class="flex items-center justify-between wrap gap-8">
          <div>
            <strong>🧠 Mind Map</strong>
            <div class="subtle">Pick a card type — click it on the board to pop up &amp; type right inside it. Drag anywhere or connect cards.</div>
          </div>
          <div class="flex gap-6 wrap">
            <button type="button" class="btn btn-accent btn-sm" data-pb-new="topic">📘 + Main Topic</button>
            <button type="button" class="btn btn-surface btn-sm" data-pb-new="sub">🏷 + Sub-title</button>
            <button type="button" class="btn btn-surface btn-sm" data-pb-new="note">📝 + Note Card</button>
            <button type="button" class="btn ${state.pbLinkMode ? 'btn-dark' : 'btn-surface'} btn-sm" id="btnPbLink">${state.pbLinkMode ? 'Pick 2 cards...' : '🔗 Connect'}</button>
          </div>
        </div>
        <div class="cv-study-board" id="pbWrap">
          <svg id="pbSvg" class="cv-mindmap-svg"></svg>
          ${state.psBoard.cards.map(cd => `<div class="cv-sb-card kind-${esc(cd.kind || 'note')}" data-pb-id="${esc(cd.id)}" style="left:${cd.x}px;top:${cd.y}px;">
            <div class="flex items-center justify-between gap-6">
              <strong style="font-size:12.5px;">${esc(cd.title || 'Click to type...')}</strong>
              <button type="button" data-pb-del="${esc(cd.id)}" style="border:0;background:none;color:var(--subtle);cursor:pointer;font-weight:900;padding:0;">×</button>
            </div>
            ${cd.text ? `<div class="subtle" style="font-size:11.5px;margin-top:4px;line-height:1.35;">${esc(cd.text)}</div>` : `<div class="subtle" style="font-size:11px;margin-top:4px;opacity:.65;">Tap to edit</div>`}
          </div>`).join('')}
        </div>
      </div>`;
  }

  el.innerHTML = `
    <div class="sec-head"><div><h2>Personal Space</h2><div class="subtle">Saved PDFs, study notes, tracker, calendar reminders &amp; Mind Map</div></div></div>
    <div class="pill-row mb-12">
      <button type="button" class="chip ${state.psTab === 'saved' ? 'active' : ''}" data-pstab="saved">📄 Saved PDFs</button>
      <button type="button" class="chip ${state.psTab === 'notes' ? 'active' : ''}" data-pstab="notes">📝 Notes &amp; Tracker</button>
      <button type="button" class="chip ${state.psTab === 'calendar' ? 'active' : ''}" data-pstab="calendar">📅 Reminders</button>
      <button type="button" class="chip ${state.psTab === 'map' ? 'active' : ''}" data-pstab="map">🧠 Mind Map</button>
    </div>
    ${bodyHtml}
  `;

  el.querySelectorAll('[data-pstab]').forEach(b => b.addEventListener('click', () => { state.psTab = b.dataset.pstab; saveState(); renderCollections(); }));
  const nc = document.getElementById('btnNewCol');
  if (nc) nc.addEventListener('click', () => {
    openModal(`<div class="modal-head"><h3>Create Collection</h3><button class="icon-btn" id="clCo">×</button></div><form id="colForm" class="stack"><input class="input" id="colName" required placeholder="e.g. Midterm Revision Pack"><button class="btn btn-accent" type="submit">Create Folder</button></form>`);
    document.getElementById('clCo').addEventListener('click', closeModal);
    document.getElementById('colForm').addEventListener('submit', e => { e.preventDefault(); state.collections.push({ id: 'col' + Date.now(), name: document.getElementById('colName').value.trim(), privacy: 'Private', items: [] }); saveState(); closeModal(); renderCollections(); toast('Folder created'); });
  });
  const nsInp = document.getElementById('psNoteSearch');
  if (nsInp) nsInp.addEventListener('input', e => { state.psNoteSearch = e.target.value; renderCollections(); });
  const nf = document.getElementById('psNoteForm');
  if (nf) nf.addEventListener('submit', e => {
    e.preventDefault();
    state.personalNotes.unshift({ title: document.getElementById('psNoteTitle').value.trim(), tag: document.getElementById('psNoteTag').value, body: document.getElementById('psNoteBody').value.trim(), pinned: false });
    saveState(); renderCollections(); toast('Note saved!');
  });
  el.querySelectorAll('[data-ps-pinnote]').forEach(b => b.addEventListener('click', () => { const n = state.personalNotes[Number(b.dataset.psPinnote)]; if (n) n.pinned = !n.pinned; saveState(); renderCollections(); }));
  el.querySelectorAll('[data-ps-delnote]').forEach(b => b.addEventListener('click', () => { state.personalNotes.splice(Number(b.dataset.psDelnote), 1); saveState(); renderCollections(); }));
  const tf = document.getElementById('psTaskForm');
  if (tf) tf.addEventListener('submit', e => { e.preventDefault(); state.personalTasks.push({ text: document.getElementById('psTaskInp').value.trim(), done: false }); saveState(); renderCollections(); });
  el.querySelectorAll('[data-ps-tk]').forEach(cb => cb.addEventListener('change', () => { state.personalTasks[Number(cb.dataset.psTk)].done = cb.checked; saveState(); renderCollections(); }));
  el.querySelectorAll('[data-ps-deltk]').forEach(b => b.addEventListener('click', () => { state.personalTasks.splice(Number(b.dataset.psDeltk), 1); saveState(); renderCollections(); }));
  const cdBtn = document.getElementById('btnPsClearDone');
  if (cdBtn) cdBtn.addEventListener('click', () => { state.personalTasks = state.personalTasks.filter(t => !t.done); saveState(); renderCollections(); });
  const rf = document.getElementById('psRemForm');
  if (rf) rf.addEventListener('submit', e => {
    e.preventDefault();
    state.personalReminders.push({
      id: 'r' + Date.now(),
      title: document.getElementById('psRemTitle').value.trim(),
      date: document.getElementById('psRemDate').value,
      time: document.getElementById('psRemTime').value || '',
      cat: document.getElementById('psRemCat').value,
      pri: document.getElementById('psRemPri').value,
      done: false
    });
    saveState(); renderCollections(); toast('Reminder added!');
  });
  el.querySelectorAll('[data-ps-donerem]').forEach(b => b.addEventListener('click', () => { const r = state.personalReminders.find(x => x.id === b.dataset.psDonerem); if (r) r.done = !r.done; saveState(); renderCollections(); }));
  el.querySelectorAll('[data-ps-delrem]').forEach(b => b.addEventListener('click', () => { state.personalReminders = state.personalReminders.filter(x => x.id !== b.dataset.psDelrem); saveState(); renderCollections(); }));

  const pbWrap = document.getElementById('pbWrap');
  if (pbWrap) {
    const svg = document.getElementById('pbSvg');
    const drawLinks = () => {
      svg.innerHTML = (state.psBoard.links || []).map(lk => {
        const a = state.psBoard.cards.find(n => n.id === lk.a);
        const b = state.psBoard.cards.find(n => n.id === lk.b);
        if (!a || !b) return '';
        const x1 = a.x + 90, y1 = a.y + 30, x2 = b.x + 90, y2 = b.y + 30;
        const cx = (x1 + x2) / 2;
        return `<path d="M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-opacity="0.7" />`;
      }).join('');
    };
    drawLinks();
    const openPbEditModal = (card) => {
      const label = card.kind === 'topic' ? '📘 Main Topic' : card.kind === 'sub' ? '🏷 Sub-title' : '📝 Note Card';
      openModal(`
        <div class="modal-head"><h3>${label}</h3><button type="button" class="icon-btn" id="clPbEd">×</button></div>
        <form id="pbEdForm" class="stack">
          <div><label class="field-label">Title</label><input class="input" id="pbEdTitle" value="${esc(card.title === 'New ' + (card.kind === 'topic' ? 'Topic' : card.kind === 'sub' ? 'Sub-title' : 'Note') ? '' : (card.title || ''))}" placeholder="Type title here..." required autofocus></div>
          <div><label class="field-label">Details (optional)</label><textarea class="textarea" id="pbEdText" rows="3" placeholder="Add notes, formulas, or ideas...">${esc(card.text || '')}</textarea></div>
          <div class="flex gap-8 justify-between">
            <button type="button" class="btn btn-surface btn-sm" id="pbEdDel" style="color:#E11D48;">Delete Card</button>
            <button type="submit" class="btn btn-accent">Save Card</button>
          </div>
        </form>
      `);
      document.getElementById('clPbEd').addEventListener('click', closeModal);
      document.getElementById('pbEdDel').addEventListener('click', () => {
        state.psBoard.cards = state.psBoard.cards.filter(c => c.id !== card.id);
        state.psBoard.links = state.psBoard.links.filter(l => l.a !== card.id && l.b !== card.id);
        saveState(); closeModal(); renderCollections();
      });
      document.getElementById('pbEdForm').addEventListener('submit', ev => {
        ev.preventDefault();
        card.title = (document.getElementById('pbEdTitle').value || '').trim().slice(0, 60) || 'Untitled';
        card.text = (document.getElementById('pbEdText').value || '').trim().slice(0, 220);
        saveState(); closeModal(); renderCollections();
      });
      setTimeout(() => { const t = document.getElementById('pbEdTitle'); if (t) t.focus(); }, 30);
    };
    el.querySelectorAll('[data-pb-new]').forEach(btn => btn.addEventListener('click', () => {
      const kind = btn.dataset.pbNew;
      const defaultTitle = kind === 'topic' ? 'New Topic' : kind === 'sub' ? 'New Sub-title' : 'New Note';
      const card = { id: 'c' + Date.now(), kind, title: defaultTitle, text: '', x: 30 + Math.floor(Math.random() * 220), y: 30 + Math.floor(Math.random() * 190) };
      state.psBoard.cards.push(card);
      saveState(); renderCollections();
      openPbEditModal(card);
    }));
    document.getElementById('btnPbLink').addEventListener('click', () => { state.pbLinkMode = !state.pbLinkMode; renderCollections(); });
    pbWrap.querySelectorAll('[data-pb-del]').forEach(db => db.addEventListener('click', e => {
      e.stopPropagation();
      const id = db.dataset.pbDel;
      state.psBoard.cards = state.psBoard.cards.filter(c => c.id !== id);
      state.psBoard.links = state.psBoard.links.filter(l => l.a !== id && l.b !== id);
      saveState(); renderCollections();
    }));
    let linkFirst = null;
    pbWrap.querySelectorAll('.cv-sb-card').forEach(cardEl => {
      const id = cardEl.dataset.pbId;
      const cd = state.psBoard.cards.find(n => n.id === id);
      let moved = false;
      cardEl.addEventListener('click', e => {
        if (e.target.closest('[data-pb-del]')) return;
        if (!state.pbLinkMode) { if (!moved) openPbEditModal(cd); return; }
        if (!linkFirst) { linkFirst = id; cardEl.style.outline = '2.5px solid var(--accent)'; return; }
        if (linkFirst !== id && !state.psBoard.links.some(l => (l.a === linkFirst && l.b === id) || (l.a === id && l.b === linkFirst))) {
          state.psBoard.links.push({ a: linkFirst, b: id });
          saveState();
        }
        linkFirst = null; state.pbLinkMode = false; renderCollections();
      });
      let dragging = false, ox = 0, oy = 0;
      cardEl.addEventListener('pointerdown', e => {
        if (state.pbLinkMode || e.target.closest('[data-pb-del]')) return;
        dragging = true; moved = false; ox = e.clientX - cd.x; oy = e.clientY - cd.y;
        cardEl.setPointerCapture(e.pointerId);
      });
      cardEl.addEventListener('pointermove', e => {
        if (!dragging) return;
        moved = true;
        cd.x = Math.max(8, Math.min(pbWrap.clientWidth - 190, e.clientX - ox));
        cd.y = Math.max(8, Math.min(pbWrap.clientHeight - 70, e.clientY - oy));
        cardEl.style.left = cd.x + 'px'; cardEl.style.top = cd.y + 'px';
        drawLinks();
      });
      cardEl.addEventListener('pointerup', () => { if (dragging) { dragging = false; saveState(); } });
    });
  }
  bindCommon(el);
}
