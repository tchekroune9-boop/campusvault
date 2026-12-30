/* CampusVault: messages.js */
/* CampusVault: messages.js */
// 9. PRIVATE MESSAGING (Dedicated full-page inbox)
let _callTimerId = null;
function openCallModal(targetName, isGroup, mode, membersList) {
  if (_callTimerId) { clearInterval(_callTimerId); _callTimerId = null; }
  let muted = false, camOff = mode !== 'video', secs = 0;
  const myName = state.user?.name || state.profile?.name || 'You';
  const myPfp = state.profile?.avatarImg || '';
  const others = isGroup && Array.isArray(membersList) && membersList.length ? membersList : [targetName];
  const tileColors = ['#2563EB', '#7C3AED', '#16A34A', '#D97706', '#E11D48', '#0891B2'];
  const fmt = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  const avatarHtml = (nm, img, idx, isMe, isMuted) => {
    const init = String(nm || '?').trim().split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase();
    const bg = tileColors[idx % tileColors.length];
    const ring = isMe && isMuted ? 'box-shadow:0 0 0 3px #DA373C;' : (isMe ? 'box-shadow:0 0 0 3.5px #23A559;' : 'box-shadow:0 0 0 2px rgba(255,255,255,.16);');
    return `<div style="position:relative;background:#1E1F22;border:1.5px solid #2B2D31;border-radius:16px;padding:18px 12px 12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:132px;">
      <div style="position:relative;width:68px;height:68px;border-radius:50%;${ring}display:grid;place-items:center;background:${bg};color:#fff;font-size:22px;font-weight:900;overflow:visible;transition:box-shadow .18s;">
        ${img ? `<img src="${img}" alt="${esc(nm)}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;">` : init}
        ${isMe && isMuted ? `<span style="position:absolute;bottom:-2px;right:-2px;width:22px;height:22px;border-radius:50%;background:#DA373C;border:2px solid #1E1F22;display:grid;place-items:center;font-size:11px;">🔇</span>` : (isMe ? `<span style="position:absolute;bottom:-2px;right:-2px;width:22px;height:22px;border-radius:50%;background:#23A559;border:2px solid #1E1F22;display:grid;place-items:center;font-size:11px;">🎤</span>` : '')}
      </div>
      <div style="font-size:12.5px;font-weight:800;color:#F2F3F5;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(nm)}${isMe ? ' (You)' : ''}</div>
    </div>`;
  };
  const draw = () => {
    const tiles = [
      avatarHtml(myName, myPfp, 0, true, muted),
      ...others.map((nm, i) => avatarHtml(nm, '', i + 1, false, false))
    ];
    const cols = tiles.length <= 2 ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fit, minmax(120px, 1fr))';
    openModal(`<div class="modal-head"><h3>${mode === 'video' ? '📹 Video Call' : '📞 Voice Channel'} · ${esc(targetName)}</h3><button class="icon-btn" id="clCallX">×</button></div>
      <div style="background:#111214;border:1.5px solid #1A1816;border-radius:16px;padding:16px;">
        <div class="flex items-center justify-between wrap gap-8 mb-12">
          <span class="sticker" style="background:${camOff ? '#2B2D31' : '#23A559'};color:#fff;border-color:#2B2D31;">${camOff ? (mode === 'video' ? '● Voice Only' : '● Connected') : '● Camera Live'}</span>
          <span style="font-size:12.5px;font-weight:800;color:#949BA4;" id="callTimerTxt">Calling… (${fmt(secs)})</span>
        </div>
        <div style="display:grid;grid-template-columns:${cols};gap:10px;margin-bottom:16px;">
          ${tiles.join('')}
        </div>
        <div style="background:#1E1F22;border-radius:999px;padding:8px 12px;display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm" style="background:${muted ? '#DA373C' : '#2B2D31'};color:#fff;border-color:#383A40;border-radius:999px;" id="btnCallMute">${muted ? '🔇 Unmute' : '🎤 Mute'}</button>
          <button type="button" class="btn btn-sm" style="background:${camOff ? '#2B2D31' : '#2563EB'};color:#fff;border-color:#383A40;border-radius:999px;" id="btnCallCam">${camOff ? '📷 Cam On' : '🚫 Cam Off'}</button>
          <button type="button" class="btn btn-sm" style="background:#DA373C;color:#fff;border-color:#DA373C;border-radius:999px;" id="btnCallEnd">📵 Leave</button>
        </div>
      </div>
      <p class="subtle mt-8" style="font-size:11.5px;margin-bottom:0;text-align:center;">Discord-style call stage ready — live multi-device voice/video connects once WebRTC signaling is enabled.</p>`);
    const hang = () => { if (_callTimerId) { clearInterval(_callTimerId); _callTimerId = null; } closeModal(); toast('Left call'); };
    document.getElementById('clCallX').addEventListener('click', hang);
    document.getElementById('btnCallEnd').addEventListener('click', hang);
    document.getElementById('btnCallMute').addEventListener('click', () => { muted = !muted; draw(); });
    document.getElementById('btnCallCam').addEventListener('click', () => { camOff = !camOff; draw(); });
  };
  draw();
  _callTimerId = setInterval(() => {
    secs++;
    const t = document.getElementById('callTimerTxt');
    if (t) t.textContent = 'Connected · ' + fmt(secs);
    else { clearInterval(_callTimerId); _callTimerId = null; }
  }, 1000);
}

let replyDraft = null;
function renderMessages() {
  const filtered = state.dms.filter(d => {
    if (state.dmTab === 'requests') return d.request && !d.archived;
    if (state.dmTab === 'archived') return d.archived;
    return !d.request && !d.archived;
  });
  const active = filtered.find(d => d.id === state.activeDm) || filtered[0] || null;
  const el = document.getElementById('view-messages');
  el.innerHTML = `
    <div class="sec-head">
      <div><h2>Campus Chat</h2><div class="subtle">Friends and shared study PDFs</div></div>
      <div class="flex gap-8 wrap">
        <button class="btn btn-accent btn-sm" id="btnNewGroup">+ New Group</button>
      </div>
    </div>
    <div class="pill-row mb-12">
      <button class="chip ${state.dmTab === 'chats' ? 'active' : ''}" data-dmt="chats">All (${state.dms.filter(d=>!d.request&&!d.archived).length})</button>
      <button class="chip ${state.dmTab === 'requests' ? 'active' : ''}" data-dmt="requests">Requests (${state.dms.filter(d=>d.request&&!d.archived).length})</button>
      <button class="chip ${state.dmTab === 'archived' ? 'active' : ''}" data-dmt="archived">Archived (${state.dms.filter(d=>d.archived).length})</button>
      <button class="chip" style="border-color:var(--accent);color:var(--accent);" data-nav="communities">👥 Communities (${state.communities.length})</button>
    </div>
    <div class="dm-shell">
      <div class="dm-list">
        ${filtered.length ? filtered.map(c => `<button class="dm-item ${active && active.id === c.id ? 'active' : ''}" data-dm="${c.id}">
          <span class="avatar" style="background:${mj(c.major).color}">${c.isGroup ? 'G' : c.name.slice(0,2).toUpperCase()}</span>
          <div style="flex:1;min-width:0;">
            <div class="flex items-center gap-6"><strong>${esc(c.name)}</strong>${c.online && state.profile.showOnline ? '<span class="online-dot"></span>' : ''}</div>
            <div class="subtle" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(c.msgs.at(-1)?.text || '')}</div>
          </div>
          ${c.unread ? `<span class="sticker st-coral">${c.unread}</span>` : ''}
        </button>`).join('') : `<div class="subtle" style="padding:20px;">No conversations in this tab.</div>`}
      </div>
      <div class="dm-chat">
        ${active ? `
          <div style="padding:11px 14px;border-bottom:1.5px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <div class="flex items-center gap-8">
              ${active.isGroup ? `<strong>${esc(active.name)}</strong>` : `<button type="button" class="link-btn" style="font-size:14.5px;font-weight:900;" data-view-profile="${esc(active.name)}" data-view-maj="${esc(active.major)}">${esc(active.name)}</button>`}
              <span class="sticker st-soft">${active.isGroup ? 'Group' : active.major}</span>
              ${active.online && state.profile.showOnline ? '<span class="subtle">Online</span>' : ''}
              ${state.studyStatus?.text && state.studyStatus.expiresAt > Date.now() ? `<span class="status-pill-live" style="font-size:10.5px;padding:2px 8px;">${esc(state.studyStatus.text)}</span>` : ''}
            </div>
            <div class="flex gap-6 wrap">
              <button class="btn btn-surface btn-sm" id="dmCallVoiceBtn" title="Voice Call">📞 Call</button>
              <button class="btn btn-surface btn-sm" id="dmCallVideoBtn" title="Video Call">📹 Video</button>
              <button class="btn btn-accent btn-sm" id="dmInviteStudyBtn" title="Invite to Study Space">⏱ Study</button>
              ${active.isGroup
                ? `<button class="btn btn-surface btn-sm" id="dmGrpInfoBtn">👥 Group Info</button>`
                : `<button class="btn btn-surface btn-sm" id="dmBlockBtn">${(state.profile.blocked||[]).includes(active.name) ? 'Unblock' : 'Block'}</button>`}
              <button class="btn btn-surface btn-sm" id="dmMuteBtn">${active.muted ? 'Unmute' : 'Mute'}</button>
              <button class="btn btn-surface btn-sm" id="dmArchBtn">${active.archived ? 'Unarchive' : 'Archive'}</button>
              <button class="btn btn-surface btn-sm" data-report="chat:${active.id}">Report</button>
            </div>
          </div>
          ${active.request ? `<div style="padding:10px 14px;background:var(--amber-soft);border-bottom:1.5px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:13px;">Message Request — accept to chat?</strong>
            <div class="flex gap-6"><button class="btn btn-accent btn-sm" id="dmAccReq">Accept</button><button class="btn btn-surface btn-sm" id="dmDecReq">Decline</button></div>
          </div>` : ''}
          <div class="dm-msgs" id="dmBox">
            ${active.msgs.map(m => {
              let mediaHtml = '';
              if (m.mediaType === 'photo') {
                if (m.viewMode === 'once' || m.viewMode === 'twice') {
                  const left = typeof m.viewsLeft === 'number' ? m.viewsLeft : (m.viewMode === 'twice' ? 2 : 1);
                  const maxV = m.maxViews || (m.viewMode === 'twice' ? 2 : 1);
                  const expired = left <= 0;
                  mediaHtml = `<button type="button" class="dm-once-card ${expired ? 'expired' : ''}" data-open-dm-photo="${m.id}" ${expired ? 'disabled' : ''}>
                    <span class="dm-once-badge">${expired ? '✓' : (maxV + '×')}</span>
                    <div style="text-align:start;flex:1;">
                      <strong style="font-size:13px;display:block;">${expired ? 'Photo expired' : (maxV === 1 ? 'View-Once Photo' : 'View-Twice Photo')}</strong>
                      <span style="font-size:11.5px;opacity:.85;">${expired ? 'No views remaining' : (left + ' view' + (left > 1 ? 's' : '') + ' left · Tap to open')}</span>
                    </div>
                    <span style="font-size:15px;">${expired ? '🔒' : '👁'}</span>
                  </button>`;
                } else {
                  mediaHtml = `<div class="dm-photo-box" data-open-dm-photo="${m.id}"><img src="${m.imgData}" alt="Shared photo"></div>`;
                }
              } else if (m.mediaType === 'voice') {
                const bars = [8,14,18,12,20,10,16,22,11,15,9,17,13,19,10,14];
                mediaHtml = `<div class="voice-card">
                  <button type="button" class="voice-play" data-play-voice="${m.id}" title="Play voice note">▶</button>
                  <div class="voice-bars" id="vb_${m.id}">${bars.map(h => `<i style="height:${h}px"></i>`).join('')}</div>
                  <span class="subtle" style="font-weight:800;">${esc(m.voiceDur || '0:18')}</span>
                </div>`;
              } else if (m.mediaType === 'pdf') {
                const isSaved = m.resId && state.savedRes.includes(m.resId);
                mediaHtml = `<div class="dm-pdf-card">
                  <div class="flex items-center gap-8" style="min-width:0;flex:1;">
                    <span class="dm-pdf-ico">PDF</span>
                    <div style="min-width:0;">
                      <strong style="font-size:12.5px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(m.pdfName || 'Document.pdf')}</strong>
                      <span class="subtle">${esc(m.pdfSize || 'Save-only · No download')}</span>
                    </div>
                  </div>
                  <div class="flex gap-6">
                    <button type="button" class="btn btn-surface btn-sm" data-dm-view-pdf="${m.id}">View</button>
                    <button type="button" class="btn ${isSaved ? 'btn-dark' : 'btn-accent'} btn-sm" data-dm-save-pdf="${m.id}">${isSaved ? 'Saved ✓' : 'Save'}</button>
                  </div>
                </div>`;
              }
              return `<div class="bubble-wrap ${m.from === 'me' ? 'me' : 'them'}" data-dm-hold="${m.id}">
                ${m.text || m.replyTo ? `<div class="bubble ${m.from === 'me' ? 'me' : 'them'}">
                  ${m.replyTo ? `<div class="reply-quote">${esc(m.replyTo)}</div>` : ''}
                  ${m.text ? `<div>${esc(m.text)}${m.edited ? '<span class="edited-tag">(edited)</span>' : ''}</div>` : ''}
                </div>` : ''}
                ${mediaHtml ? `<div style="margin-top:${m.text ? '6px' : '0'};">${mediaHtml}</div>` : ''}
                <div class="flex items-center gap-6 subtle" style="margin-top:2px;">
                  <span>${esc(m.time || '')}${m.from === 'me' ? (m.seen ? ' ✓✓' : ' ✓') : ''}</span>
                  ${m.react ? `<span>${m.react}</span>` : ''}
                  <button type="button" style="font-size:11px;font-weight:700;" data-reply-msg="${esc((m.text || m.pdfName || m.voiceDur || 'Media').slice(0,38))}">Reply</button>
                  <button type="button" style="font-size:11px;font-weight:700;" data-react-msg="${m.id}">❤️</button>
                  <button type="button" class="dm-msg-menu-btn" data-dm-menu="${m.id}" title="More (Edit / Reply / Delete)">⋯</button>
                </div>
              </div>`;
            }).join('')}
          </div>
          <form class="dm-compose" id="dmForm">
            ${replyDraft ? `<div class="flex items-center justify-between subtle" style="background:var(--soft);padding:4px 8px;border-radius:8px;"><span>Replying to: "${esc(replyDraft)}"</span><button type="button" id="clrReply">×</button></div>` : ''}
            <div class="flex gap-8 items-center">
              <button type="button" class="icon-btn" id="dmPhotoBtn" title="Send photo (Normal / 1× / 2×)">📷</button>
              <button type="button" class="icon-btn" id="dmPdfBtn" title="Send PDF (Save-only)">📄</button>
              <button type="button" class="icon-btn" id="dmVoiceBtn" title="Record Voice Note (15–60s)">🎤</button>
              <button type="button" class="icon-btn" id="dmEmojiBtn" title="Add emoji">😀</button>
              <input class="input" id="dmInp" placeholder="Type a message...">
              <button class="btn btn-accent btn-sm" type="submit">Send</button>
            </div>
          </form>` : `<div class="subtle" style="padding:40px;text-align:center;">Select a conversation</div>`}
      </div>
    </div>
  `;
  el.querySelectorAll('[data-dmt]').forEach(b => b.addEventListener('click', () => { state.dmTab = b.dataset.dmt; saveState(); renderMessages(); }));
  el.querySelectorAll('[data-dm]').forEach(b => b.addEventListener('click', () => { state.activeDm = b.dataset.dm; const c = state.dms.find(x => x.id === state.activeDm); if (c) c.unread = 0; saveState(); renderNav(); renderMessages(); }));
  document.getElementById('btnNewGroup').addEventListener('click', () => requireAuth(() => {
    const peers = Object.keys(PEER_PROFILES);
    openModal(`<div class="modal-head"><h3>👥 Create Group Chat</h3><button class="icon-btn" id="clNg">×</button></div>
      <form id="ngF" class="stack">
        <input class="input" id="ngName" required placeholder="Group name (e.g. L1 ST Maths Squad)">
        <div class="card-flat stack" style="gap:6px;max-height:200px;overflow-y:auto;">
          <strong style="font-size:12.5px;">Select members & Group Admins</strong>
          ${peers.map(n => `<div class="flex items-center justify-between gap-8" style="font-size:13px;">
            <label class="flex items-center gap-6" style="cursor:pointer;"><input type="checkbox" name="ngMem" value="${esc(n)}" checked> ${esc(n)}</label>
            <label class="flex items-center gap-4 subtle" style="cursor:pointer;font-size:11.5px;"><input type="checkbox" name="ngAdm" value="${esc(n)}"> Admin</label>
          </div>`).join('')}
        </div>
        <button class="btn btn-accent" type="submit">Create Group Chat</button>
      </form>`);
    document.getElementById('clNg').addEventListener('click', closeModal);
    document.getElementById('ngF').addEventListener('submit', e => {
      e.preventDefault();
      const nm = document.getElementById('ngName').value.trim();
      const members = [...document.querySelectorAll('input[name="ngMem"]:checked')].map(c => c.value);
      const admins = [...document.querySelectorAll('input[name="ngAdm"]:checked')].map(c => c.value).filter(a => members.includes(a));
      const g = { id: 'd' + Date.now(), name: nm, major: state.major, isGroup: true, members, admins, request: false, archived: false, muted: false, online: true, unread: 0, msgs: [{ id: 'm' + Date.now(), from: 'them', text: `Group created with ${members.length} member(s)!${admins.length ? ' Admins: ' + admins.join(', ') : ''}`, time: 'Now' }] };
      state.dms.unshift(g);
      state.dmTab = 'chats'; state.activeDm = g.id; saveState(); closeModal(); renderMessages(); toast('Group chat created!');
    });
  }));
  if (active) {
    const blkBtn = document.getElementById('dmBlockBtn');
    if (blkBtn) blkBtn.addEventListener('click', () => {
      if (!Array.isArray(state.profile.blocked)) state.profile.blocked = [];
      const bi = state.profile.blocked.indexOf(active.name);
      if (bi >= 0) { state.profile.blocked.splice(bi, 1); toast(`Unblocked ${active.name}`); }
      else { state.profile.blocked.push(active.name); toast(`Blocked ${active.name}`); }
      saveState(); renderMessages();
    });
    const dmVoiceBtn = document.getElementById('dmCallVoiceBtn');
  if (dmVoiceBtn && active) dmVoiceBtn.addEventListener('click', () => openCallModal(active.name, !!active.isGroup, 'voice', active.members || []));
  const dmVideoBtn = document.getElementById('dmCallVideoBtn');
  if (dmVideoBtn && active) dmVideoBtn.addEventListener('click', () => openCallModal(active.name, !!active.isGroup, 'video', active.members || []));
  const dmInvSt = document.getElementById('dmInviteStudyBtn');
  if (dmInvSt && active) dmInvSt.addEventListener('click', () => {
    if (!state.studyRoom) state.studyRoom = { id: 'CV-' + Math.floor(1000 + Math.random()*9000), host: state.user?.name || state.profile.name || 'You', muted: false, members: [] };
    const inviteList = active.isGroup && Array.isArray(active.members) && active.members.length ? active.members : [active.name];
    inviteList.forEach(nm => { if (!state.studyRoom.members.includes(nm)) state.studyRoom.members.push(nm); });
    saveState(); nav('study'); toast('Invited ' + active.name + ' to your Study Room!');
  });
  const giBtn = document.getElementById('dmGrpInfoBtn');
    if (giBtn) giBtn.addEventListener('click', () => {
      if (!Array.isArray(active.members)) active.members = [];
      if (!Array.isArray(active.admins)) active.admins = [];
      const openGi = () => {
        const nonMembers = Object.keys(PEER_PROFILES).filter(n => !active.members.includes(n));
        openModal(`<div class="modal-head"><h3>👥 ${esc(active.name)}</h3><button class="icon-btn" id="clGi">×</button></div>
          <div class="stack" style="gap:8px;max-height:220px;overflow-y:auto;">
            <strong style="font-size:12.5px;">Members (${active.members.length})</strong>
            ${active.members.map(n => {
              const isAdm = active.admins.includes(n);
              return `<div class="vault-row" style="padding:8px 10px;">
                <div><strong style="font-size:13px;">${esc(n)}</strong> ${isAdm ? '<span class="sticker st-blue" style="font-size:9.5px;">🛡️ Admin</span>' : ''}</div>
                <div class="flex gap-6">
                  <button type="button" class="btn btn-surface btn-sm" data-gi-adm="${esc(n)}">${isAdm ? 'Remove Admin' : 'Make Admin'}</button>
                  <button type="button" class="btn btn-danger btn-sm" data-gi-rem="${esc(n)}">Remove</button>
                </div>
              </div>`;
            }).join('')}
          </div>
          ${nonMembers.length ? `<div class="flex gap-8 mt-12"><select class="select" id="giAddSel">${nonMembers.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('')}</select><button type="button" class="btn btn-accent btn-sm" id="giAddBtn">+ Add</button></div>` : ''}
          <button type="button" class="btn btn-danger mt-12" style="width:100%;" id="giLeaveBtn">🚪 Leave Group</button>`);
        document.getElementById('clGi').addEventListener('click', closeModal);
        document.querySelectorAll('[data-gi-adm]').forEach(b => b.addEventListener('click', () => {
          const u = b.dataset.giAdm;
          const idx = active.admins.indexOf(u);
          if (idx >= 0) active.admins.splice(idx, 1); else active.admins.push(u);
          saveState(); openGi(); renderMessages();
        }));
        document.querySelectorAll('[data-gi-rem]').forEach(b => b.addEventListener('click', () => {
          const u = b.dataset.giRem;
          active.members = active.members.filter(x => x !== u);
          active.admins = active.admins.filter(x => x !== u);
          saveState(); openGi(); renderMessages(); toast(`${u} removed from group`);
        }));
        const ab = document.getElementById('giAddBtn');
        if (ab) ab.addEventListener('click', () => {
          const u = document.getElementById('giAddSel').value;
          if (u && !active.members.includes(u)) active.members.push(u);
          saveState(); openGi(); renderMessages(); toast(`Added ${u} to group!`);
        });
        document.getElementById('giLeaveBtn').addEventListener('click', () => {
          state.dms = state.dms.filter(x => x.id !== active.id);
          state.activeDm = state.dms[0]?.id || null;
          saveState(); closeModal(); renderMessages(); toast('Left group chat');
        });
      };
      openGi();
    });
    const mBtn = document.getElementById('dmMuteBtn'); if (mBtn) mBtn.addEventListener('click', () => { active.muted = !active.muted; saveState(); renderMessages(); toast(active.muted ? 'Muted' : 'Unmuted'); });
    const aBtn = document.getElementById('dmArchBtn'); if (aBtn) aBtn.addEventListener('click', () => { active.archived = !active.archived; saveState(); renderMessages(); toast('Updated'); });
    const acc = document.getElementById('dmAccReq'); if (acc) acc.addEventListener('click', () => { active.request = false; state.dmTab = 'chats'; saveState(); renderMessages(); toast('Request accepted'); });
    const dec = document.getElementById('dmDecReq'); if (dec) dec.addEventListener('click', () => { state.dms = state.dms.filter(x => x.id !== active.id); saveState(); renderMessages(); toast('Request declined'); });
    const phBtn = document.getElementById('dmPhotoBtn'); if (phBtn) phBtn.addEventListener('click', () => requireAuth(() => openSendDmPhotoModal(active)));
    const pdBtn = document.getElementById('dmPdfBtn'); if (pdBtn) pdBtn.addEventListener('click', () => requireAuth(() => openSendDmPdfModal(active)));
    const vcBtn = document.getElementById('dmVoiceBtn'); if (vcBtn) vcBtn.addEventListener('click', () => requireAuth(() => openVoiceNoteModal(active)));
    el.querySelectorAll('[data-play-voice]').forEach(b => b.addEventListener('click', () => {
      const vb = document.getElementById('vb_' + b.dataset.playVoice);
      const on = b.textContent === '▶';
      b.textContent = on ? '❚❚' : '▶';
      if (vb) vb.classList.toggle('playing', on);
      if (on) setTimeout(() => { b.textContent = '▶'; if (vb) vb.classList.remove('playing'); }, 3500);
    }));
    const openMsgActions = mid => {
      const msg = active.msgs.find(x => x.id === mid); if (!msg) return;
      openModal(`<div class="modal-head"><h3>Message Actions</h3><button class="icon-btn" id="clMa">×</button></div>
        <div class="card-flat mb-12" style="background:var(--soft);font-size:13.5px;">${esc(msg.text || (msg.mediaType==='voice'?'🎤 Voice Note '+(msg.voiceDur||''):msg.pdfName||'Media message'))}</div>
        <div class="pill-row mb-12">${['❤️','🔥','👍','😂','💡'].map(em => `<button class="chip" data-ma-react="${em}">${em}</button>`).join('')}</div>
        <div class="stack" style="gap:8px;">
          <button class="btn btn-surface" id="maReply">↩ Reply to Message</button>
          ${msg.from === 'me' && !msg.mediaType ? `<button class="btn btn-surface" id="maEdit">✎ Edit Message</button>` : ''}
          ${msg.from === 'me' ? `<button class="btn btn-danger" id="maDel">🗑 Delete Message</button>` : ''}
        </div>`);
      document.getElementById('clMa').addEventListener('click', closeModal);
      document.querySelectorAll('[data-ma-react]').forEach(rb => rb.addEventListener('click', () => { msg.react = rb.dataset.maReact; saveState(); closeModal(); renderMessages(); }));
      document.getElementById('maReply').addEventListener('click', () => { replyDraft = (msg.text || msg.pdfName || 'Voice Note').slice(0,38); closeModal(); renderMessages(); });
      const me = document.getElementById('maEdit');
      if (me) me.addEventListener('click', () => {
        openModal(`<div class="modal-head"><h3>✎ Edit Message</h3><button class="icon-btn" id="clEm">×</button></div>
          <form id="emF" class="stack"><textarea class="textarea" id="emTxt" required>${esc(msg.text)}</textarea><button class="btn btn-accent" type="submit">Save Edit</button></form>`);
        document.getElementById('clEm').addEventListener('click', closeModal);
        document.getElementById('emF').addEventListener('submit', e => {
          e.preventDefault(); msg.text = document.getElementById('emTxt').value.trim(); msg.edited = true;
          saveState(); closeModal(); renderMessages(); toast('Message edited!');
        });
      });
      const md = document.getElementById('maDel');
      if (md) md.addEventListener('click', () => {
        active.msgs = active.msgs.filter(x => x.id !== msg.id);
        saveState(); closeModal(); renderMessages(); toast('Message deleted');
      });
    };
    el.querySelectorAll('[data-dm-menu]').forEach(b => b.addEventListener('click', () => openMsgActions(b.dataset.dmMenu)));
    el.querySelectorAll('[data-dm-hold]').forEach(w => {
      let timer = null;
      w.addEventListener('contextmenu', e => { e.preventDefault(); openMsgActions(w.dataset.dmHold); });
      w.addEventListener('touchstart', () => { timer = setTimeout(() => openMsgActions(w.dataset.dmHold), 450); }, { passive: true });
      w.addEventListener('touchend', () => clearTimeout(timer));
      w.addEventListener('touchmove', () => clearTimeout(timer));
    });
    el.querySelectorAll('[data-open-dm-photo]').forEach(b => b.addEventListener('click', () => {
      const msg = active.msgs.find(x => x.id === b.dataset.openDmPhoto);
      if (!msg) return;
      openDmPhotoViewer(msg, active);
    }));
    el.querySelectorAll('[data-dm-view-pdf]').forEach(b => b.addEventListener('click', () => {
      const msg = active.msgs.find(x => x.id === b.dataset.dmViewPdf);
      if (!msg) return;
      if (msg.resId && state.resources.find(r => r.id === msg.resId)) { openResModal(msg.resId); return; }
      openModal(`<div class="modal-head"><h3>📄 ${esc(msg.pdfName || 'Document.pdf')}</h3><button class="icon-btn" id="clDmPdf">×</button></div>
        <div class="card-flat" style="background:var(--soft);text-align:center;padding:28px;">
          <div class="sticker st-blue mb-8">View-Only Preview</div>
          <p style="margin:6px 0 0;font-weight:700;">${esc(msg.pdfName || 'Document.pdf')}</p>
          <div class="subtle mt-8">${esc(msg.pdfSize || '')} · Downloads disabled — tap Save to revisit anytime.</div>
        </div>`);
      document.getElementById('clDmPdf').addEventListener('click', closeModal);
    }));
    el.querySelectorAll('[data-dm-save-pdf]').forEach(b => b.addEventListener('click', () => {
      const msg = active.msgs.find(x => x.id === b.dataset.dmSavePdf);
      if (!msg) return;
      if (!msg.resId) {
        const rid = 'r_dm_' + msg.id;
        msg.resId = rid;
        state.resources.unshift({ id: rid, major: active.major || state.major, sem: 1, modId: mj(active.major || state.major).modules[0].id, type: 'SUMMARY', title: msg.pdfName, year: 2026, hasCorrection: false, rating: 5.0, author: active.name, desc: 'Shared in private DM (Save-only).' });
      }
      const idx = state.savedRes.indexOf(msg.resId);
      if (idx >= 0) { state.savedRes.splice(idx, 1); toast('Removed from Saved'); }
      else { state.savedRes.push(msg.resId); toast('Saved to Collections!'); }
      saveState(); renderMessages();
    }));
    el.querySelectorAll('[data-reply-msg]').forEach(b => b.addEventListener('click', () => { replyDraft = b.dataset.replyMsg; renderMessages(); }));
    const cr = document.getElementById('clrReply'); if (cr) cr.addEventListener('click', () => { replyDraft = null; renderMessages(); });
    const EMOJI_SET = ['❤️','😂','🔥','👍','😮','😢','🙏','💯','🧠','🎉','👏','✨'];
    const emBtn = document.getElementById('dmEmojiBtn');
    if (emBtn) emBtn.addEventListener('click', () => {
      openModal(`<div class="modal-head"><h3>😀 Pick an Emoji</h3><button class="icon-btn" id="clEmjC">×</button></div>
        <div class="flex gap-8 wrap">${EMOJI_SET.map(em => `<button type="button" class="btn btn-surface" style="font-size:20px;padding:6px 12px;" data-ins-em="${em}">${em}</button>`).join('')}</div>`);
      document.getElementById('clEmjC').addEventListener('click', closeModal);
      document.querySelectorAll('[data-ins-em]').forEach(eb => eb.addEventListener('click', () => {
        const inp = document.getElementById('dmInp');
        if (inp) { inp.value += eb.dataset.insEm; inp.focus(); }
        closeModal();
      }));
    });
    el.querySelectorAll('[data-react-msg]').forEach(b => b.addEventListener('click', () => {
      const msg = active.msgs.find(x => x.id === b.dataset.reactMsg); if (!msg) return;
      openModal(`<div class="modal-head"><h3>React with Emoji</h3><button class="icon-btn" id="clRct">×</button></div>
        <div class="flex gap-8 wrap">${EMOJI_SET.map(em => `<button type="button" class="btn ${msg.react===em?'btn-accent':'btn-surface'}" style="font-size:20px;padding:6px 12px;" data-pick-em="${em}">${em}</button>`).join('')}</div>
        ${msg.react ? `<button type="button" class="btn btn-surface btn-sm mt-12" id="clrRct">Remove reaction</button>` : ''}`);
      document.getElementById('clRct').addEventListener('click', closeModal);
      document.querySelectorAll('[data-pick-em]').forEach(eb => eb.addEventListener('click', () => { msg.react = eb.dataset.pickEm; saveState(); closeModal(); renderMessages(); }));
      const cr = document.getElementById('clrRct'); if (cr) cr.addEventListener('click', () => { msg.react = ''; saveState(); closeModal(); renderMessages(); });
    }));
    const f = document.getElementById('dmForm'); if (f) f.addEventListener('submit', e => {
      e.preventDefault();
      requireAuth(() => {
        const inp = document.getElementById('dmInp');
        const v = inp.value.trim(); if (!v) return;
        const dmId = 'm' + Date.now();
        const msgObj = { id: dmId, from: 'me', text: v, time: 'Sending...', seen: false, replyTo: replyDraft };
        active.msgs.push(msgObj);
        const wasReq = !!active.request;
        if (wasReq) { active.request = false; state.dmTab = 'chats'; state.activeDm = active.id; }
        replyDraft = null; saveState(); renderMessages();
        setTimeout(() => { const el2 = document.getElementById('dmInp'); if (el2) el2.focus(); }, 10);
        if (wasReq) toast(`${active.name} moved to your DMs!`);
        if (sb && state.user?.id && !active.isGroup) {
          const tk = [state.user.name, active.name].map(x => String(x || '').trim().toLowerCase()).sort().join('__');
          const peerMeta = (typeof PEER_PROFILES === 'object' && PEER_PROFILES && PEER_PROFILES[active.name]) ? PEER_PROFILES[active.name] : null;
          sb.from('cv_messages').insert({
            id: dmId, thread_key: tk, sender_id: state.user.id, receiver_id: (peerMeta && peerMeta.id) ? peerMeta.id : null,
            sender_name: state.user.name, receiver_name: active.name, sender_major: state.major || 'ST', text: v
          }).then(({ error }) => {
            if (error) {
              msgObj.time = 'Failed';
              toast('Message failed: ' + error.message);
            } else {
              const nowT = new Date();
              msgObj.time = nowT.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              msgObj.seen = true;
            }
            saveState();
            if (state.view === 'messages') renderMessages();
          });
        }
      });
    });
  }
  bindCommon(el);
}
