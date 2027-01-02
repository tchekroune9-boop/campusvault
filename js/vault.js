/* CampusVault: vault.js */
// 5. VAULT
function renderVault() {
  const types = ['ALL', 'EXAM', 'TD', 'TP', 'COURS', 'SUMMARY'];
  const levels = ['ALL', 'L1'];
  const curLvl = state.vaultLevel || 'ALL';
  const q = (state.vaultQuery || '').trim().toLowerCase();
  const list = state.resources.filter(r => {
    if (r.major !== state.major) return false;
    if (state.vaultType !== 'ALL' && r.type !== state.vaultType) return false;
    if (curLvl !== 'ALL') {
      const rLvl = String(r.level || 'L1').toUpperCase();
      if (rLvl !== curLvl) return false;
    }
    if (q) {
      const hay = `${r.title || ''} ${r.module || ''} ${r.type || ''} ${r.year || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const el = document.getElementById('view-vault');
  el.innerHTML = `
    <div class="sec-head">
      <div class="flex items-center gap-10">
        <div class="cv-vault-emblem" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="4" width="18" height="16" rx="3"/>
            <circle cx="12" cy="12" r="3.2"/>
            <path d="M12 8.8V7M12 17v-1.8M15.2 12H17M7 12h1.8"/>
          </svg>
        </div>
        <div>
          <h2 style="margin:0;">Vault — ${esc(state.major)} Documents</h2>
          <div class="subtle">${list.length} resource${list.length === 1 ? '' : 's'} · Browse structured folders via <button class="link-btn" data-nav="majors">Major → Level → Module</button></div>
        </div>
      </div>
      ${(state.user?.role === 'founder' || state.user?.role === 'admin') ? `<button class="btn btn-accent btn-sm" id="vaultUpBtn">+ Upload PDF</button>` : `<span class="sticker st-soft">View &amp; Save Only</span>`}
    </div>
    <div class="flex items-center gap-8 wrap mb-10">
      <input class="input" id="vaultSearchInp" value="${esc(state.vaultQuery || '')}" placeholder="Filter PDFs by title, module, or year..." style="flex:1;min-width:200px;padding:7px 12px;">
      <div class="pill-row">
        ${levels.map(lv => `<button type="button" class="chip ${curLvl === lv ? 'active' : ''}" data-vlvl="${lv}">${lv === 'ALL' ? 'All Levels' : lv}</button>`).join('')}
      </div>
    </div>
    <div class="pill-row mb-12">${types.map(t => `<button type="button" class="chip ${state.vaultType === t ? 'active' : ''}" data-vt="${t}">${t}</button>`).join('')}</div>
    <div class="stack">${list.length ? list.map(r => vaultRowHtml(r)).join('') : `<div class="card-flat muted">No documents in this filter yet. Resources will appear here as soon as PDFs are uploaded for this L1 major.</div>`}</div>
  `;
  const _vup = document.getElementById('vaultUpBtn'); if (_vup) _vup.addEventListener('click', () => openUploadModal());
  const _vs = document.getElementById('vaultSearchInp'); if (_vs) _vs.addEventListener('input', e => { state.vaultQuery = e.target.value; renderVault(); const nf = document.getElementById('vaultSearchInp'); if (nf) { nf.focus(); nf.setSelectionRange(nf.value.length, nf.value.length); } });
  el.querySelectorAll('[data-vlvl]').forEach(b => b.addEventListener('click', () => { state.vaultLevel = b.dataset.vlvl; saveState(); renderVault(); }));
  el.querySelectorAll('[data-vt]').forEach(b => b.addEventListener('click', () => { state.vaultType = b.dataset.vt; saveState(); renderVault(); }));
  bindCommon(el);
}
