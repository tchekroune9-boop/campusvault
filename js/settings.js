/* CampusVault: settings.js */
/* CampusVault: settings.js */
// 13. SETTINGS
function renderFounderStudio() {
  const el = document.getElementById('view-founder');
  if (!el) return;
  if (state.user?.role !== 'founder') {
    el.innerHTML = `<div class="card" style="text-align:center;padding:40px;"><div style="font-size:32px;">🔒</div><h3 style="margin:8px 0 4px;">Founder Only</h3><p class="muted" style="margin:0;">This page is locked strictly to the CampusVault Owner.</p></div>`;
    return;
  }
  const allMods = Object.values(MAJORS).flatMap(m => m.modules.map(md => ({ ...md, majCode: m.code, majColor: m.color })));
  const majOpts = Object.values(MAJORS).map(m => `<option value="${m.code}">${m.icon} ${m.code} — ${esc(m.name.en)}</option>`).join('');
  el.innerHTML = `
    <div class="sec-head">
      <div>
        <span class="sticker st-dark mb-8">👑 Owner-Only Workspace</span>
        <h2 style="margin:2px 0;">Founder Studio</h2>
        <div class="subtle">Publish Cours, TDs, TPs, Exams & Corrections straight into any Major · Only you can see this page</div>
      </div>
      <div class="flex gap-8 wrap">
        <button class="btn btn-surface btn-sm" id="fsOpenCmd">⌘ Ctrl+Shift+Z</button>
        <button class="btn btn-dark btn-sm" data-nav="settings">← Founder Panel</button>
      </div>
    </div>

    <div class="grid-2">
      <div class="card stack" style="gap:10px;">
        <strong style="font-size:15.5px;">📤 Publish Resource to a Major</strong>
        <form id="fsPubForm" class="stack" style="gap:9px;">
          <div class="grid-2">
            <select class="select" id="fsMaj">${majOpts}</select>
            <select class="select" id="fsSem"><option value="1">Semester 1 (S1)</option><option value="2">Semester 2 (S2)</option></select>
          </div>
          <select class="select" id="fsMod">${allMods.map(md => `<option value="${md.id}">${md.majCode} · ${semLabel(md.sem)} · ${esc(md.name)}</option>`).join('')}</select>
          <div class="grid-2">
            <select class="select" id="fsType"><option>COURS</option><option>TD</option><option>TP</option><option>EXAM</option><option>SUMMARY</option></select>
            <select class="select" id="fsYear">${yearOptions()}</select>
          </div>
          <input class="input" id="fsTitle" required placeholder="Title (e.g. Analyse 1 Final Exam + Full Solution)">
          <textarea class="textarea" id="fsDesc" style="min-height:70px;" placeholder="Short note for students (chapters covered, tips...)"></textarea>
          <div class="flex items-center justify-between wrap gap-8">
            <label class="flex items-center gap-6" style="font-size:13px;cursor:pointer;"><input type="checkbox" id="fsCorr" checked> Includes Correction PDF</label>
            <label class="btn btn-surface btn-sm" style="cursor:pointer;">📄 Pick PDF<input type="file" id="fsPdfFile" accept="application/pdf" hidden></label>
          </div>
          <div class="subtle" id="fsFileLbl">Save-only / View-only (no downloads enabled)</div>
          <button class="btn btn-accent" type="submit">Save to Library (this device)</button>
        </form>
      </div>

      <div class="stack" style="gap:12px;">
        <div class="card stack" style="gap:8px;background:var(--amber-soft);">
          <strong style="font-size:15px;">⚡ Live Site Controls (Founder Only)</strong>
          <div class="subtle">Changes here are saved on this device only. Other students do not see them yet.</div>
          <button class="btn btn-dark btn-sm" id="fsBrdBtn">📢 Send Broadcast Pop-Up</button>
          <form id="fsAnnF" class="flex gap-8"><input class="input" id="fsAnnInp" value="${esc(state.globalAnnouncement||'')}" placeholder="Pin banner on Feed..."><button class="btn btn-accent btn-sm" type="submit">Pin</button></form>
          <hr style="border:0;border-top:1px dashed var(--border);margin:4px 0;">
          <strong style="font-size:13px;">📣 Post News to Home (Choose Major)</strong>
          <form id="fsNewsF" class="stack" style="gap:6px;">
            <select class="select" id="fsNewsTarget">
              <option value="ALL">All Majors</option>
              ${Object.values(MAJORS).map(x => `<option value="${x.code}">${x.code} only</option>`).join('')}
            </select>
            <div class="flex gap-8">
              <input class="input" id="fsNewsInp" required placeholder="Write news/update for Home page...">
              <button class="btn btn-accent btn-sm" type="submit">Post</button>
            </div>
          </form>
        </div>
        <div class="card stack" style="gap:10px;">
          ${(() => {
            const st = window._cvLiveStats || {};
            const livePosts = st.posts != null ? st.posts : (state.posts||[]).length;
            const liveComments = st.comments != null ? st.comments : (state.posts||[]).reduce((s,p)=>s+((p.comments||[]).length),0);
            const liveStories = st.stories != null ? st.stories : (state.stories||[]).length;
            const liveOnline = window._cvOnlineCount || 1;
            return `<div class="flex items-center justify-between wrap gap-8">
              <div><strong style="font-size:15px;">📊 Real Live Analytics</strong><div class="subtle" style="font-size:11px;">Unique 1/device · updated ${esc(st.updatedAt || 'just now')}</div></div>
              <div class="flex gap-6 items-center">
                <button type="button" class="btn btn-surface btn-sm" id="btnRefreshAnalytics">↻ Refresh</button>
                <span class="sticker st-green">● Live</span>
              </div>
            </div>
            <div class="grid-3" style="gap:8px;">
              <div class="card-flat" style="border-color:#23A559;"><strong style="font-size:19px;color:#16A34A;" id="fsOnlineNow">${liveOnline}</strong><div class="subtle">Online Right Now</div></div>
              <div class="card-flat"><strong style="font-size:19px;">${st.uniqueVisitors != null ? st.uniqueVisitors : '—'}</strong><div class="subtle">Unique Devices</div></div>
              <div class="card-flat"><strong style="font-size:19px;">${st.accounts != null ? st.accounts : '—'}</strong><div class="subtle">Accounts</div></div>
              <div class="card-flat"><strong style="font-size:19px;">${livePosts}</strong><div class="subtle">Live Posts</div></div>
              <div class="card-flat"><strong style="font-size:19px;">${liveComments}</strong><div class="subtle">Comments</div></div>
              <div class="card-flat"><strong style="font-size:19px;">${liveStories}</strong><div class="subtle">Stories (24h)</div></div>
              <div class="card-flat"><strong style="font-size:19px;">${st.dms != null ? st.dms : '—'}</strong><div class="subtle">DMs Sent</div></div>
              <div class="card-flat"><strong style="font-size:19px;">${st.openTickets != null ? st.openTickets : (state.tickets||[]).filter(x=>x.status!=='Resolved').length}</strong><div class="subtle">Open Tickets</div></div>
              <div class="card-flat"><strong style="font-size:19px;">${state.resources.length}</strong><div class="subtle">Resources</div></div>
            </div>`;
          })()}
          <div class="stack" style="gap:5px;">
            <strong style="font-size:12.5px;">Resources by Major</strong>
            ${Object.values(MAJORS).map(mjItem => {
              const cnt = state.resources.filter(r => r.major === mjItem.code).length;
              const pct = Math.min(100, Math.round((cnt / Math.max(1, state.resources.length)) * 100));
              return `<div style="font-size:12px;"><div class="flex justify-between"><span><strong>${mjItem.code}</strong></span><span class="subtle">${cnt} files</span></div><div class="theme-prog" style="margin:3px 0;"><span style="width:${pct}%;background:${mjItem.color};"></span></div></div>`;
            }).join('')}
          </div>
        </div>
        <div class="card stack" style="gap:8px;">
          <div class="flex items-center justify-between wrap gap-6">
            <strong style="font-size:15px;">🛡️ Security Bans · Founder-Only Unban (${(window._cvSecurityBans||[]).length})</strong>
            <button type="button" class="btn btn-surface btn-sm" id="btnRefreshBans">↻ Refresh</button>
          </div>
          <form class="flex gap-6 wrap" id="fsManualBanForm">
            <input class="input" id="mbUser" placeholder="Username / name" style="flex:1;min-width:120px;">
            <input class="input" id="mbDev" placeholder="Device ID (optional)" style="flex:1;min-width:120px;">
            <input class="input" id="mbReason" placeholder="Reason" style="flex:1;min-width:120px;">
            <button type="submit" class="btn btn-danger btn-sm">⛔ Ban</button>
          </form>
          <div class="stack" style="gap:6px;max-height:190px;overflow-y:auto;">
            ${(window._cvSecurityBans||[]).map(b => `<div class="vault-row" style="padding:8px 10px;gap:8px;">
              <div style="min-width:0;flex:1;">
                <strong style="font-size:13px;">${esc(b.user_name || 'Guest')}</strong>
                <div class="subtle" style="word-break:break-all;">${esc(b.reason || 'Security violation')} · ${esc(String(b.device_id || '').slice(0,18))}</div>
              </div>
              <button type="button" class="btn btn-surface btn-sm" data-sec-unban="${esc(b.id)}">✓ Unban</button>
            </div>`).join('') || '<div class="subtle">No active security bans.</div>'}
          </div>
        </div>
        <div class="card stack" style="gap:10px;">
          <div class="flex items-center justify-between wrap gap-6">
            <strong style="font-size:15px;">🎨 Site Template &amp; Draft Builder</strong>
            ${(state.siteDraft||{}).publishedAt ? `<span class="sticker st-green">Live: ${esc(state.siteDraft.publishedAt)}</span>` : `<span class="sticker st-amber">Draft Workspace</span>`}
          </div>
          <form id="fsDraftF" class="stack" style="gap:8px;">
            <input class="input" id="fsDrName" value="${esc((state.siteDraft||{}).name||'CampusVault')}" placeholder="Platform name">
            <input class="input" id="fsDrTag" value="${esc((state.siteDraft||{}).tagline||'')}" placeholder="Welcome tagline">
            <div class="grid-2" style="gap:8px;">
              <select class="select" id="fsDrTpl">
                <option value="tactile" ${(state.siteDraft||{}).template==='tactile'?'selected':''}>Tactile Paper (Default)</option>
                <option value="minimal" ${(state.siteDraft||{}).template==='minimal'?'selected':''}>Clean Minimal</option>
                <option value="bold" ${(state.siteDraft||{}).template==='bold'?'selected':''}>Bold Campus</option>
              </select>
              <input class="input" id="fsDrColor" type="color" value="${esc((state.siteDraft||{}).accent||'#2563EB')}" style="padding:4px;height:40px;">
            </div>
            <div class="flex gap-8 wrap">
              <button class="btn btn-surface btn-sm" type="submit">Save Draft</button>
              <button class="btn btn-accent btn-sm" type="button" id="fsPublishAiBtn">Send to AI &amp; Publish Live</button>
            </div>
          </form>
        </div>

        <div class="card stack" style="gap:10px;">
          <strong style="font-size:15px;">🌐 Social Media &amp; Moderator Gmail</strong>
          <div class="subtle">Update a link once here and every student gets sent to the new link automatically.</div>
          <form id="fsSocialF" class="stack" style="gap:8px;">
            <input class="input" id="fsSocIg" value="${esc((state.siteSocials||{}).instagram||'')}" placeholder="Instagram URL (https://instagram.com/yourpage)">
            <input class="input" id="fsSocTw" value="${esc((state.siteSocials||{}).twitter||'')}" placeholder="X / Twitter URL">
            <input class="input" id="fsSocYt" value="${esc((state.siteSocials||{}).youtube||'')}" placeholder="YouTube URL">
            <input class="input" id="fsSocGm" type="email" value="${esc((state.siteSocials||{}).gmail||'')}" placeholder="Moderator Gmail (e.g. you@gmail.com)">
            <button class="btn btn-accent btn-sm" type="submit">Save Links Everywhere</button>
          </form>
        </div>

        <div class="card stack" style="gap:8px;">
          <div class="flex items-center justify-between"><strong style="font-size:15px;">📣 Paid Ad Requests (${(state.adRequests||[]).filter(a=>a.status==='Pending').length})</strong><button type="button" class="link-btn" id="fsNewAdBtn">+ Add Ad</button></div>
          ${(state.adRequests||[]).length ? state.adRequests.map(a => `<div class="vault-row"><div><strong style="font-size:13px;">${esc(a.brand)} · ${esc(a.plan)}</strong><div class="subtle">${esc(a.text)} · <a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.url)}</a></div></div>${a.status==='Pending' ? `<div class="flex gap-6"><button class="btn btn-accent btn-sm" data-ad-ok="${a.id}">Approve</button><button class="btn btn-surface btn-sm" data-ad-no="${a.id}">Reject</button></div>` : `<span class="sticker st-soft">${esc(a.status)}</span>`}</div>`).join('') : '<div class="subtle">No pending paid ad submissions yet.</div>'}
        </div>
      </div>
    </div>
  `;
  let pickedPdf = '';
  const pf = document.getElementById('fsPdfFile');
  if (pf) pf.addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    pickedPdf = f.name;
    document.getElementById('fsFileLbl').textContent = 'Selected PDF: ' + f.name;
  });
  document.getElementById('fsOpenCmd').addEventListener('click', openFounderCommandPrompt);
  const fsDraftF = document.getElementById('fsDraftF');
  if (fsDraftF) fsDraftF.addEventListener('submit', e => {
    e.preventDefault();
    state.siteDraft = {
      ...(state.siteDraft || {}),
      name: document.getElementById('fsDrName').value.trim() || 'CampusVault',
      tagline: document.getElementById('fsDrTag').value.trim(),
      template: document.getElementById('fsDrTpl').value,
      accent: document.getElementById('fsDrColor').value
    };
    saveState(); toast('Draft template saved!');
  });
  const fsPubAi = document.getElementById('fsPublishAiBtn');
  if (fsPubAi) fsPubAi.addEventListener('click', () => {
    state.siteDraft = {
      ...(state.siteDraft || {}),
      name: document.getElementById('fsDrName').value.trim() || 'CampusVault',
      tagline: document.getElementById('fsDrTag').value.trim(),
      template: document.getElementById('fsDrTpl').value,
      accent: document.getElementById('fsDrColor').value,
      publishedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    state.auditLog.unshift({ time: 'Just now', actor: 'Founder Studio', action: `Published draft "${state.siteDraft.name}" (${state.siteDraft.template})` });
    saveState(); renderAll(); toast('Changes sent to AI queue & marked Live!');
  });
  const fsSocF = document.getElementById('fsSocialF');
  if (fsSocF) fsSocF.addEventListener('submit', e => {
    e.preventDefault();
    state.siteSocials = {
      instagram: document.getElementById('fsSocIg').value.trim() || 'https://www.instagram.com/campusvault_dz?lqvp=MTl4YTFuZ2xxZTdlOA%3D%3D',
      twitter: document.getElementById('fsSocTw').value.trim() || 'https://x.com/',
      youtube: document.getElementById('fsSocYt').value.trim() || 'https://youtube.com/',
      gmail: document.getElementById('fsSocGm').value.trim() || 'moderator@campusvault.app'
    };
    saveState(); renderAll(); toast('Social & Moderator Gmail updated everywhere!');
  });
  const _rfAn = document.getElementById('btnRefreshAnalytics'); if (_rfAn) _rfAn.addEventListener('click', () => { if (typeof cvLoadLiveAnalytics === 'function') { _rfAn.textContent = '...'; cvLoadLiveAnalytics().then(() => toast('✓ Analytics updated!')); } });
  const _rfB = document.getElementById('btnRefreshBans'); if (_rfB) _rfB.addEventListener('click', () => { if (typeof cvLoadSecurityBans === 'function') cvLoadSecurityBans().then(() => toast('✓ Ban list refreshed')); });
  const _mbf = document.getElementById('fsManualBanForm'); if (_mbf) _mbf.addEventListener('submit', e => {
    e.preventDefault();
    const u = document.getElementById('mbUser').value.trim();
    const d = document.getElementById('mbDev').value.trim();
    const r = document.getElementById('mbReason').value.trim();
    if (!u && !d) { toast('Enter a name or device ID'); return; }
    if (typeof cvManualSecurityBan === 'function') cvManualSecurityBan(u, d, r);
  });
  el.querySelectorAll('[data-sec-unban]').forEach(b => b.addEventListener('click', () => {
    if (typeof cvRemoveSecurityBan === 'function') cvRemoveSecurityBan(b.dataset.secUnban);
  }));
  const fsNewAd = document.getElementById('fsNewAdBtn');
  if (fsNewAd) fsNewAd.addEventListener('click', openBuyAdModal);
  el.querySelectorAll('[data-ad-ok]').forEach(b => b.addEventListener('click', () => {
    const a = (state.adRequests||[]).find(x => x.id === b.dataset.adOk); if (!a) return;
    a.status = 'Approved';
    if (!Array.isArray(state.partnerAds)) state.partnerAds = [];
    state.partnerAds.unshift({ id: a.id, title: a.brand, text: a.text, url: a.url, tag: 'Sponsored' });
    saveState(); renderAll(); toast(`Ad "${a.brand}" is now live!`);
  }));
  el.querySelectorAll('[data-ad-no]').forEach(b => b.addEventListener('click', () => {
    const a = (state.adRequests||[]).find(x => x.id === b.dataset.adNo); if (!a) return;
    a.status = 'Rejected'; saveState(); renderFounderStudio(); toast('Ad request rejected');
  }));
  document.getElementById('fsBrdBtn').addEventListener('click', () => {
    const txt = (document.getElementById('fsAnnInp').value || state.globalAnnouncement || 'New L1 exams & corrections just dropped!').trim();
    openBroadcastPopup(txt);
  });
  const fsNF = document.getElementById('fsNewsF');
  if (fsNF) fsNF.addEventListener('submit', e => {
    e.preventDefault();
    const target = document.getElementById('fsNewsTarget').value;
    const text = document.getElementById('fsNewsInp').value.trim();
    if (!text) return;
    if (!Array.isArray(state.founderUpdates)) state.founderUpdates = [];
    state.founderUpdates.unshift({ id: 'fu' + Date.now(), target, text, time: 'Just now' });
    state.auditLog.unshift({ time: 'Just now', actor: 'Founder', action: `Home news (${target}): ${text}` });
    saveState(); renderAll(); toast(`Posted update to ${target === 'ALL' ? 'All Majors' : target} Home!`);
  });
  document.getElementById('fsAnnF').addEventListener('submit', e => {
    e.preventDefault();
    state.globalAnnouncement = document.getElementById('fsAnnInp').value.trim(); if (typeof cvSaveAnnouncementOnline === 'function') cvSaveAnnouncementOnline(state.globalAnnouncement);
    state.auditLog.unshift({ time: 'Just now', actor: 'Founder', action: 'Studio banner: ' + (state.globalAnnouncement || '(cleared)') });
    saveState(); renderAll(); toast('Banner updated!');
  });
  document.getElementById('fsPubForm').addEventListener('submit', e => {
    e.preventDefault();
    const modId = document.getElementById('fsMod').value;
    const maj = document.getElementById('fsMaj').value;
    const sem = Number(document.getElementById('fsSem').value);
    const type = document.getElementById('fsType').value;
    const year = Number(document.getElementById('fsYear').value);
    const title = document.getElementById('fsTitle').value.trim();
    const desc = document.getElementById('fsDesc').value.trim() || 'Official Founder upload (Save-only).';
    const hasCorrection = document.getElementById('fsCorr').checked;
    state.resources.unshift({
      id: 'r_fnd_' + Date.now(), major: maj, sem, modId, type, examType: 'Exam',
      title, year, hasCorrection, rating: 5.0, author: 'Founder (Official)',
      desc: pickedPdf ? `${desc} [${pickedPdf}]` : desc
    });
    state.auditLog.unshift({ time: 'Just now', actor: 'Founder', action: `Published ${type} to ${maj}: ${title}` });
    saveState(); renderAll(); toast(`Saved to ${maj} library on this device. Use the exams folder to share it.`);
  });
}

function renderSettings() {
  const p = state.profile;
  const el = document.getElementById('view-settings');
  el.innerHTML = `
    <div class="sec-head"><h2>Student Settings</h2></div>
    <div class="settings-split">
      <div class="card stack" style="gap:4px;">
        ${[['account','Account & Security'],['privacy','Privacy & Blocked'],['legal','Rules & Legal']].map(([id,lb]) => `<button class="side-btn ${state.settingsTab === id ? 'active' : ''}" data-stab="${id}">${lb}</button>`).join('')}
        <button class="side-btn" data-nav="support">🛡 Support & Tickets</button>
        ${(state.user?.role === 'admin' || state.user?.role === 'founder') ? `<button class="side-btn ${state.settingsTab === 'admin' ? 'active' : ''}" data-stab="admin">🛡️ Admin Panel</button>` : ''}
        ${state.user?.role === 'founder' ? `<button class="side-btn ${state.settingsTab === 'founder' ? 'active' : ''}" data-stab="founder">👑 Founder Panel</button><button class="side-btn" data-nav="founder">🚀 Founder Studio</button>` : ''}
      </div>
      <div class="card stack">
        ${state.settingsTab === 'account' ? `
          <label class="field-label">Display Name</label><input class="input" id="setName" value="${esc(p.name)}">
          <label class="field-label">My Major (Home Progress &amp; News)</label><select class="select" id="setMajor"><option value="" ${!state.majorChosen ? 'selected' : ''}>Not selected yet</option>${Object.values(MAJORS).map(x => `<option value="${x.code}" ${state.majorChosen && state.major === x.code ? 'selected' : ''}>${x.code} · ${esc(x.name[state.lang])}</option>`).join('')}</select>
          <label class="field-label">University</label><input class="input" id="setUniv" value="${esc(p.univ)}">
          <label class="field-label">Bio</label><textarea class="textarea" id="setBio">${esc(p.bio)}</textarea>
          <div class="flex gap-8 wrap"><button class="btn btn-accent btn-sm" id="saveSetBtn">Save Changes</button><button class="btn btn-surface btn-sm" id="btnSetVerifyId">🪪 Verify Student ID</button><button class="btn btn-surface btn-sm" id="btnResetPw">Forgot / Reset Password</button><button class="btn ${state.user ? 'btn-danger' : 'btn-dark'} btn-sm" id="btnSetAuth">${state.user ? 'Sign Out' : '→ Sign In / Create Account'}</button></div>
        ` : state.settingsTab === 'privacy' ? `
          <button class="switch-row" id="togPriv"><div><strong>Private Account</strong><div class="subtle">Require follow approval to view protected profile content.</div></div><span class="switch ${p.isPrivate ? 'on' : ''}"></span></button>
          <button class="switch-row" id="togOnl"><div><strong>Show Online Status</strong><div class="subtle">Let contacts see when you’re active in Messages.</div></div><span class="switch ${p.showOnline ? 'on' : ''}"></span></button>
          <button class="switch-row" id="togDnd"><div><strong>🔕 Do Not Disturb (DND)</strong><div class="subtle">Mute message &amp; notification popups. Also turns on automatically inside Study Space.</div></div><span class="switch ${state.dndMode ? 'on' : ''}"></span></button>
          <div><label class="field-label">Who can message me</label><select class="select" id="selAllowMsg"><option value="everyone" ${p.allowMsgs==='everyone'?'selected':''}>Everyone</option><option value="followers" ${p.allowMsgs==='followers'?'selected':''}>Followers only</option><option value="nobody" ${p.allowMsgs==='nobody'?'selected':''}>Nobody</option></select></div>
          <div><strong style="font-size:13.5px;">Blocked Accounts</strong><div class="stack mt-8">${p.blocked.length ? p.blocked.map((b,i) => `<div class="trend-row"><span>${esc(b)}</span><button class="link-btn" data-unblock="${i}">Unblock</button></div>`).join('') : '<div class="subtle">No blocked accounts.</div>'}</div></div>
        ` : (state.settingsTab === 'admin' && (state.user?.role === 'admin' || state.user?.role === 'founder')) ? `
          <div class="flex items-center justify-between wrap gap-8">
            <div><strong style="font-size:16px;">🛡️ Admin Panel</strong><div class="subtle">Reports queue, timeouts & content review · Press <code>Ctrl+Shift+Z</code> for commands</div></div>
            <button class="btn btn-dark btn-sm" id="btnOpenCmdAdmin">⌘ Command Prompt</button>
          </div>
          <div class="stack" style="gap:8px;">
            <strong>Open Reports (${(state.reportsQueue||[]).filter(r=>r.status==='Open').length})</strong>
            ${(state.reportsQueue||[]).map(r => `<div class="vault-row"><div><strong style="font-size:13px;">${esc(r.target)}</strong><div class="subtle">${esc(r.id)} · ${esc(r.reason)} · by ${esc(r.reporter)}</div></div>${r.status==='Open' ? `<div class="flex gap-6"><button class="btn btn-surface btn-sm" data-rep-res="${r.id}">Dismiss</button><button class="btn btn-danger btn-sm" data-rep-act="${r.id}">Remove</button></div>` : `<span class="sticker st-green">${esc(r.status)}</span>`}</div>`).join('')}
          </div>
          <div class="stack" style="gap:8px;">
            <strong>🪪 Student ID Requests (${(state.verifyQueue||[]).filter(v=>v.status==='Pending').length})</strong>
            ${(state.verifyQueue||[]).map(v => `<div class="vault-row"><div><strong style="font-size:13px;">${esc(v.name)} · ${esc(v.major)}</strong><div class="subtle">Matricule: ${esc(v.matricule)}</div></div>${v.status==='Pending' ? `<div class="flex gap-6"><button class="btn btn-accent btn-sm" data-v-ok="${v.id}">Approve ✓</button><button class="btn btn-surface btn-sm" data-v-no="${v.id}">Reject</button></div>` : `<span class="sticker st-soft">${esc(v.status)}</span>`}</div>`).join('') || '<div class="subtle">No pending student ID scans.</div>'}
          </div>
          <div class="stack" style="gap:8px;">
            <strong>Quick 24h Mute / Timeout</strong>
            <form id="admMuteF" class="flex gap-8"><input class="input" id="admMuteInp" placeholder="Student name to mute 24h..."><button class="btn btn-surface btn-sm" type="submit">Mute 24h</button></form>
            <div class="flex gap-6 wrap">${(state.mutedUsers||[]).map(u => `<span class="sticker st-amber">${esc(u)} (muted)</span>`).join('') || '<span class="subtle">No muted users.</span>'}</div>
          </div>
        ` : (state.settingsTab === 'founder' && state.user?.role === 'founder') ? `
          <div class="flex items-center justify-between wrap gap-8">
            <div><strong style="font-size:16px;">👑 Founder Panel (Owner Only)</strong><div class="subtle">Press <code>Ctrl+Shift+Z</code> anywhere for the secret Founder Command Prompt</div></div>
            <button class="btn btn-dark btn-sm" id="btnOpenCmdFounder">⌘ Open Prompt</button>
          </div>
          <div class="card-flat stack" style="gap:8px;background:var(--amber-soft);">
            <strong>Global Announcement Banner & Pop-Up Broadcast</strong>
            <form id="fndAnnF" class="flex gap-8"><input class="input" id="fndAnnInp" value="${esc(state.globalAnnouncement||'')}" placeholder="Pin a campus-wide announcement on Feed..."><button class="btn btn-accent btn-sm" type="submit">Pin Banner</button><button class="btn btn-dark btn-sm" type="button" id="fndBrdBtn">📢 Pop-Up</button></form>
          </div>
          <div class="card-flat stack" style="gap:8px;">
            <strong>Verified Accounts (Teachers / Clubs / Top Students)</strong>
            <form id="fndVerF" class="flex gap-8 wrap">
              <input class="input" id="fndVerName" style="flex:1;min-width:140px;" placeholder="e.g. Prof. Mansouri">
              <select class="select" id="fndVerLbl" style="width:auto;"><option>Verified Teacher</option><option>Verified Student</option><option>Verified Club</option></select>
              <button class="btn btn-accent btn-sm" type="submit">Verify ✓</button>
            </form>
            <div class="stack" style="gap:6px;">${Object.entries(state.verifiedUsers||{}).map(([u,lb]) => `<div class="trend-row"><span>${esc(u)} · ${verBadge(u)}</span><button class="link-btn" data-unver-u="${esc(u)}">Revoke</button></div>`).join('') || '<span class="subtle">No verified accounts.</span>'}</div>
          </div>
          <div class="card-flat stack" style="gap:8px;">
            <strong>Manage Admins (${(state.promotedAdmins||[]).length})</strong>
            <form id="fndAdmF" class="flex gap-8"><input class="input" id="fndAdmInp" placeholder="Student name to promote to Admin..."><button class="btn btn-accent btn-sm" type="submit">Promote</button></form>
            <div class="stack" style="gap:6px;">${(state.promotedAdmins||[]).map(u => `<div class="trend-row"><span>🛡️ <strong>${esc(u)}</strong></span><button class="link-btn" data-demote-adm="${esc(u)}">Remove Admin</button></div>`).join('') || '<span class="subtle">No promoted admins.</span>'}</div>
          </div>
          <div class="card-flat stack" style="gap:8px;">
            <strong>Permanent Ban / Unban</strong>
            <form id="fndBanF" class="flex gap-8"><input class="input" id="fndBanInp" placeholder="Username to ban permanently..."><button class="btn btn-danger btn-sm" type="submit">Ban</button></form>
            <div class="stack" style="gap:6px;">${(state.bannedUsers||[]).map(u => `<div class="trend-row"><span>🚫 ${esc(u)}</span><button class="link-btn" data-unban-u="${esc(u)}">Unban</button></div>`).join('') || '<span class="subtle">No banned accounts.</span>'}</div>
          </div>
          <div class="card-flat stack" style="gap:6px;">
            <strong>Audit Log (Founder Only)</strong>
            <div class="stack" style="gap:4px;max-height:150px;overflow-y:auto;">${(state.auditLog||[]).map(l => `<div class="subtle"><strong>[${esc(l.time)}]</strong> ${esc(l.actor)}: ${esc(l.action)}</div>`).join('')}</div>
          </div>
        ` : `
          <div class="flex items-center justify-between wrap gap-8">
            <div>
              <strong style="font-size:16px;">📜 CampusVault Terms of Service &amp; Privacy</strong>
              <div class="subtle" style="font-size:12px;">Last updated: January 2027 · Please read before using CampusVault</div>
            </div>
            <span class="sticker ${state.tosAcceptedAt ? 'st-green' : 'st-amber'}">${state.tosAcceptedAt ? '✓ Accepted' : 'Review Required'}</span>
          </div>
          <div class="card-flat" style="max-height:360px;overflow-y:auto;padding:14px 16px;background:var(--soft);font-size:13px;line-height:1.6;">
            <p style="margin:0 0 10px;"><strong>1. Acceptance of Terms</strong><br>By creating an account, browsing, posting, messaging, or uploading files on CampusVault, you agree to follow these Terms of Service and Community Rules. If you do not agree, please stop using the platform.</p>
            <p style="margin:0 0 10px;"><strong>2. Free Student-to-Student Mission</strong><br>CampusVault is built by students, for students, to make studying organized and engaging for free. Optional sponsorships or donations only help maintain hosting and build new study tools.</p>
            <p style="margin:0 0 10px;"><strong>3. Account &amp; Eligibility</strong><br>You must provide accurate information (including a valid birth date, age 15–100) and keep your password secure. You are responsible for all activity carried out through your account.</p>
            <p style="margin:0 0 10px;"><strong>4. Community Conduct &amp; Language Rules</strong><br>Treat classmates respectfully. Harassment, hate speech, threats, spam, scams, impersonation, and offensive Algerian Darija or other profanity are strictly prohibited in posts, comments, and Direct Messages.</p>
            <p style="margin:0 0 10px;"><strong>5. Anonymous Posts &amp; Abuse Reporting</strong><br>Anonymous posts hide your name from public view. However, to keep students safe, if an anonymous post is reported for harassment, abuse, threats, or illegal content, its author identity may be visible internally to authorized administrators for moderation review.</p>
            <p style="margin:0 0 10px;"><strong>6. Private Messages &amp; Encryption</strong><br>Direct Messages are stored encrypted at rest (<code>[CV_ENC]</code>). Because CampusVault must handle safety reports, harassment, and legal obligations, it is not zero-access encryption — authorized admins may review reported messages when required for safety or moderation.</p>
            <p style="margin:0 0 10px;"><strong>7. PDF &amp; File Uploads (24h Safety Review)</strong><br>Only upload legitimate study materials (notes, TDs, TPs, summaries, past exams). Never upload leaked live exams, malware, or files containing active scripts. Uploaded PDFs undergo basic automated safety checks and may wait up to 24 hours for manual admin approval before being trusted.</p>
            <p style="margin:0 0 10px;"><strong>8. Strikes, Suspensions &amp; Appeals</strong><br>Attempting to upload malicious files, bypassing filters, or repeatedly breaking these rules results in account strikes (3 strikes = suspension/ban). You may appeal any moderation decision through <strong>Support &amp; Tickets</strong>.</p>
            <p style="margin:0 0 10px;"><strong>9. Privacy, Permissions &amp; Blocked Users</strong><br>Private account settings and blocked user lists are designed to protect your experience. You can adjust privacy, online status, and Do Not Disturb (DND) mode anytime in <strong>Settings → Privacy &amp; Blocked</strong>.</p>
            <p style="margin:0 0 10px;"><strong>10. Content Ownership &amp; Liability</strong><br>You keep ownership of original notes you create, and grant CampusVault permission to display them inside the platform for other students to read and study. CampusVault is provided &ldquo;as is&rdquo; without warranties of uninterrupted availability.</p>
            <p style="margin:0;"><strong>11. Updates &amp; Contact</strong><br>We may update these terms as CampusVault grows. Questions, privacy requests, or appeals can be submitted anytime via <strong>Support &amp; Tickets</strong>.</p>
          </div>
          <div class="flex items-center justify-between wrap gap-10">
            <label class="flex items-center gap-8" style="font-size:12.5px;font-weight:700;cursor:pointer;">
              <input type="checkbox" id="tosAgreeChk" ${state.tosAcceptedAt ? 'checked' : ''}>
              <span>I have read and agree to the Terms of Service &amp; Privacy Policy</span>
            </label>
            <button type="button" class="btn btn-accent btn-sm" id="tosAcceptBtn">${state.tosAcceptedAt ? 'Saved ✓' : 'Accept Terms'}</button>
          </div>
        `}
      </div>
    </div>
  `;
  const tosBtn = document.getElementById('tosAcceptBtn');
  if (tosBtn) tosBtn.addEventListener('click', () => {
    const chk = document.getElementById('tosAgreeChk');
    if (chk && !chk.checked) { toast('Please tick the checkbox to agree to the Terms of Service.', 'warning'); return; }
    state.tosAcceptedAt = new Date().toISOString();
    saveState(); renderSettings();
    toast('Terms of Service accepted ✓', 'success');
  });
  el.querySelectorAll('[data-stab]').forEach(b => b.addEventListener('click', () => { state.settingsTab = b.dataset.stab; renderSettings(); }));
  const sv = document.getElementById('saveSetBtn'); if (sv) sv.addEventListener('click', () => { p.name = document.getElementById('setName').value.trim(); p.univ = document.getElementById('setUniv').value.trim(); p.bio = document.getElementById('setBio').value.trim(); const sm = document.getElementById('setMajor')?.value; if (sm) { state.major = sm; state.majorChosen = true; } else { state.majorChosen = false; } saveState(); renderAll(); toast('Profile & major saved'); });
  const svid = document.getElementById('btnSetVerifyId'); if (svid) svid.addEventListener('click', openVerifyIdModal);
  const rp = document.getElementById('btnResetPw'); if (rp) rp.addEventListener('click', () => toast('Password reset link sends via Supabase Auth in production'));
  const sa = document.getElementById('btnSetAuth'); if (sa) sa.addEventListener('click', () => { if (state.user) { cvSignOut(); } else { openAuthModal(); } });
  const tp = document.getElementById('togPriv'); if (tp) tp.addEventListener('click', () => { p.isPrivate = !p.isPrivate; saveState(); renderSettings(); toast(p.isPrivate ? 'Account is now Private' : 'Account is now Public'); });
  const tdnd = document.getElementById('togDnd'); if (tdnd) tdnd.addEventListener('click', () => { state.dndMode = !state.dndMode; saveState(); renderSettings(); toast(state.dndMode ? 'Do Not Disturb ON' : 'Do Not Disturb OFF', 'info'); });
  const to = document.getElementById('togOnl'); if (to) to.addEventListener('click', () => { p.showOnline = !p.showOnline; saveState(); renderSettings(); });
  const sm = document.getElementById('selAllowMsg'); if (sm) sm.addEventListener('change', () => { p.allowMsgs = sm.value; saveState(); toast('Messaging privacy updated'); });
  el.querySelectorAll('[data-unblock]').forEach(b => b.addEventListener('click', () => { p.blocked.splice(Number(b.dataset.unblock), 1); saveState(); renderSettings(); toast('Account unblocked'); }));
  const logAudit = act => { if (!Array.isArray(state.auditLog)) state.auditLog = []; state.auditLog.unshift({ time: 'Just now', actor: state.user?.role === 'founder' ? 'Founder' : (state.user?.name || 'Admin'), action: act }); };
  const oc1 = document.getElementById('btnOpenCmdAdmin'); if (oc1) oc1.addEventListener('click', openFounderCommandPrompt);
  const oc2 = document.getElementById('btnOpenCmdFounder'); if (oc2) oc2.addEventListener('click', openFounderCommandPrompt);
  el.querySelectorAll('[data-rep-res]').forEach(b => b.addEventListener('click', () => { const r = state.reportsQueue.find(x => x.id === b.dataset.repRes); if (r) r.status = 'Dismissed'; logAudit('Dismissed report ' + b.dataset.repRes); saveState(); renderSettings(); }));
  el.querySelectorAll('[data-rep-act]').forEach(b => b.addEventListener('click', () => { const r = state.reportsQueue.find(x => x.id === b.dataset.repAct); if (r) r.status = 'Removed'; logAudit('Removed reported item ' + b.dataset.repAct); saveState(); renderSettings(); }));
  el.querySelectorAll('[data-v-ok]').forEach(b => b.addEventListener('click', () => {
    const v = (state.verifyQueue||[]).find(x => x.id === b.dataset.vOk); if (!v) return;
    v.status = 'Approved'; state.verifyStatus = 'verified';
    if (!state.verifiedUsers) state.verifiedUsers = {};
    state.verifiedUsers[v.name] = 'Verified Student';
    logAudit('Approved Student ID for ' + v.name); saveState(); renderAll(); toast(v.name + ' is now Verified!');
  }));
  el.querySelectorAll('[data-v-no]').forEach(b => b.addEventListener('click', () => {
    const v = (state.verifyQueue||[]).find(x => x.id === b.dataset.vNo); if (!v) return;
    v.status = 'Rejected'; state.verifyStatus = 'none';
    logAudit('Rejected Student ID for ' + v.name); saveState(); renderAll(); toast('Verification rejected');
  }));
  const amf = document.getElementById('admMuteF'); if (amf) amf.addEventListener('submit', e => { e.preventDefault(); const u = document.getElementById('admMuteInp').value.trim(); if (!u) return; if (!state.mutedUsers.includes(u)) state.mutedUsers.push(u); logAudit('Muted ' + u + ' (24h)'); saveState(); renderSettings(); toast(u + ' muted 24h'); });
  const brdB = document.getElementById('fndBrdBtn'); if (brdB) brdB.addEventListener('click', () => {
    const txt = (document.getElementById('fndAnnInp')?.value || state.globalAnnouncement || 'Midterm survival packs are now live across all 5 majors!').trim();
    logAudit('Sent Broadcast Pop-Up: ' + txt); saveState(); openBroadcastPopup(txt);
  });
  const fvf = document.getElementById('fndVerF'); if (fvf) fvf.addEventListener('submit', e => {
    e.preventDefault();
    const u = document.getElementById('fndVerName').value.trim(); if (!u) return;
    const lb = document.getElementById('fndVerLbl').value;
    if (!state.verifiedUsers) state.verifiedUsers = {};
    state.verifiedUsers[u] = lb;
    logAudit(`Verified ${u} as ${lb}`); saveState(); renderAll(); toast(`${u} verified as ${lb}!`);
  });
  el.querySelectorAll('[data-unver-u]').forEach(b => b.addEventListener('click', () => {
    delete state.verifiedUsers[b.dataset.unverU];
    logAudit('Revoked verification from ' + b.dataset.unverU); saveState(); renderAll(); toast('Verification removed');
  }));
  const faf = document.getElementById('fndAnnF'); if (faf) faf.addEventListener('submit', e => { e.preventDefault(); state.globalAnnouncement = document.getElementById('fndAnnInp').value.trim(); logAudit('Pinned announcement: ' + (state.globalAnnouncement || '(cleared)')); saveState(); renderAll(); toast('Global announcement updated!'); });
  const fdf = document.getElementById('fndAdmF'); if (fdf) fdf.addEventListener('submit', e => { e.preventDefault(); const u = document.getElementById('fndAdmInp').value.trim(); if (!u) return; if (!state.promotedAdmins.includes(u)) state.promotedAdmins.push(u); logAudit('Promoted ' + u + ' to Admin'); saveState(); renderSettings(); toast(u + ' is now an Admin!'); });
  el.querySelectorAll('[data-demote-adm]').forEach(b => b.addEventListener('click', () => { state.promotedAdmins = state.promotedAdmins.filter(x => x !== b.dataset.demoteAdm); logAudit('Removed Admin from ' + b.dataset.demoteAdm); saveState(); renderSettings(); toast('Admin removed'); }));
  const fbf = document.getElementById('fndBanF'); if (fbf) fbf.addEventListener('submit', e => { e.preventDefault(); const u = document.getElementById('fndBanInp').value.trim(); if (!u) return; if (!state.bannedUsers.includes(u)) state.bannedUsers.push(u); if (!Array.isArray(state.banDetails)) state.banDetails = []; state.banDetails.unshift({ user: u, reason: 'Manual Founder ban', date: 'Just now', by: 'Founder' }); logAudit('Permanently banned ' + u); saveState(); renderSettings(); toast(u + ' banned'); });
  el.querySelectorAll('[data-unban-u]').forEach(b => b.addEventListener('click', () => { state.bannedUsers = state.bannedUsers.filter(x => x !== b.dataset.unbanU); logAudit('Unbanned ' + b.dataset.unbanU); saveState(); renderSettings(); toast('User unbanned'); }));
}
