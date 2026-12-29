/* CampusVault: notifications.js */
/* CampusVault: notifications.js */
// 10. NOTIFICATIONS
function renderNotifications() {
  const list = state.notifs.filter(n => state.notifTab === 'all' || n.cat === state.notifTab);
  const el = document.getElementById('view-notifications');
  el.innerHTML = `
    <div class="sec-head"><h2>Notifications</h2><button class="btn btn-surface btn-sm" id="markAllRead">Mark all read</button></div>
    <div class="pill-row mb-12">${['all','social','academic','system'].map(t => `<button class="chip ${state.notifTab === t ? 'active' : ''}" data-nt="${t}">${t.toUpperCase()}</button>`).join('')}</div>
    <div class="stack">${list.map(n => `<div class="card" style="${n.read ? '' : 'background:var(--accent-soft);'}">
      <div class="flex items-center justify-between wrap gap-10">
        <div><div style="font-size:13.5px;">${n.text}</div><div class="subtle mt-8">${n.time}</div></div>
        ${n.kind === 'follow_req' && !n.handled ? `<div class="flex gap-6"><button class="btn btn-accent btn-sm" data-nf-act="${n.id}">Accept</button><button class="btn btn-surface btn-sm" data-nf-act="${n.id}">Decline</button></div>` : ''}
        ${n.kind === 'appeal' ? `<button class="btn btn-surface btn-sm" id="btnAppeal">Appeal Decision</button>` : ''}
      </div>
    </div>`).join('')}</div>
  `;
  document.getElementById('markAllRead').addEventListener('click', () => { state.notifs.forEach(n => n.read = true); saveState(); renderNav(); renderNotifications(); });
  el.querySelectorAll('[data-nt]').forEach(b => b.addEventListener('click', () => { state.notifTab = b.dataset.nt; renderNotifications(); }));
  el.querySelectorAll('[data-nf-act]').forEach(b => b.addEventListener('click', () => { const n = state.notifs.find(x => x.id === b.dataset.nfAct); if (n) { n.handled = true; n.read = true; } saveState(); renderNav(); renderNotifications(); toast('Updated'); }));
  const ap = document.getElementById('btnAppeal'); if (ap) ap.addEventListener('click', () => { openModal(`<div class="modal-head"><h3>Appeal Moderation Decision</h3><button class="icon-btn" id="clAp">×</button></div><textarea class="textarea" placeholder="Explain why this decision should be reviewed..."></textarea><button class="btn btn-accent mt-12" id="subAp">Submit Appeal</button>`); const cl = document.getElementById('clAp'); if (cl) cl.addEventListener('click', closeModal); const sb = document.getElementById('subAp'); if (sb) sb.addEventListener('click', () => { closeModal(); toast('Appeal sent to a moderator/admin'); }); });
}

// 11. SAVED COLLECTIONS
function renderCollections() {
  const el = document.getElementById('view-collections');
  el.innerHTML = `
    <div class="sec-head"><div><h2>Saved Collections</h2><div class="subtle">Organize bookmarked exams, PDFs, and posts (Private by default)</div></div><button class="btn btn-accent btn-sm" id="btnNewCol">+ New Folder</button></div>
    <div class="grid-2">${state.collections.map(col => `<div class="card">
      <div class="flex items-center justify-between mb-8"><strong style="font-size:16px;">📁 ${esc(col.name)}</strong><span class="sticker st-soft">${esc(col.privacy)}</span></div>
      <div class="subtle mb-12">${col.items.length} saved items</div>
      <div class="stack" style="gap:7px;">${col.items.map(rid => { const r = state.resources.find(x => x.id === rid); return r ? `<button class="trend-row" data-prev-res="${r.id}"><span>${esc(r.title)}</span><span class="subtle">${r.type}</span></button>` : ''; }).join('') || '<div class="subtle">Empty folder.</div>'}</div>
    </div>`).join('')}</div>
  `;
  document.getElementById('btnNewCol').addEventListener('click', () => {
    openModal(`<div class="modal-head"><h3>Create Collection</h3><button class="icon-btn" id="clCo">×</button></div><form id="colForm" class="stack"><input class="input" id="colName" required placeholder="e.g. Midterm Revision Pack"><button class="btn btn-accent" type="submit">Create Folder</button></form>`);
    const cl = document.getElementById('clCo'); if (cl) cl.addEventListener('click', closeModal);
    const cf = document.getElementById('colForm'); if (cf) cf.addEventListener('submit', e => { e.preventDefault(); state.collections.push({ id: 'col' + Date.now(), name: document.getElementById('colName').value.trim(), privacy: 'Private', items: [] }); saveState(); closeModal(); renderCollections(); toast('Folder created'); });
  });
  bindCommon(el);
}
