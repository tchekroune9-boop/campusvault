/* CampusVault: vault.js */
/* CampusVault: vault.js */
// 5. VAULT
function renderVault() {
  const types = ['ALL', 'EXAM', 'TD', 'TP', 'COURS', 'SUMMARY'];
  const list = state.resources.filter(r => r.major === state.major && (state.vaultType === 'ALL' || r.type === state.vaultType));
  const el = document.getElementById('view-vault');
  el.innerHTML = `
    <div class="sec-head">
      <div><h2>Vault — ${esc(state.major)} Documents</h2><div class="subtle">For structured browsing, use <button class="link-btn" data-nav="majors">Major → Module → Exams</button>.</div></div>
      ${(state.user?.role === 'founder' || state.user?.role === 'admin') ? `<button class="btn btn-accent btn-sm" id="vaultUpBtn">+ Upload PDF</button>` : `<span class="sticker st-soft">View &amp; Save Only</span>`}
    </div>
    <div class="pill-row mb-12">${types.map(t => `<button class="chip ${state.vaultType === t ? 'active' : ''}" data-vt="${t}">${t}</button>`).join('')}</div>
    <div class="stack">${list.length ? list.map(r => vaultRowHtml(r)).join('') : `<div class="card-flat muted">No documents in this filter.</div>`}</div>
  `;
  const _vup = document.getElementById('vaultUpBtn'); if (_vup) _vup.addEventListener('click', () => openUploadModal());
  el.querySelectorAll('[data-vt]').forEach(b => b.addEventListener('click', () => { state.vaultType = b.dataset.vt; saveState(); renderVault(); }));
  bindCommon(el);
}
