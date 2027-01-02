/* CampusVault: messages.js */
/* CampusVault: messages.js */
// 9. PRIVATE MESSAGING (Dedicated full-page inbox)
let _callTimerId = null;
let _cvCallChannel = null;
let _cvPC = null;
let _cvLocalStream = null;
let _cvRemoteStream = null;
let _cvCallPeer = null;
let _cvCallMode = 'voice';
let _cvCallId = null;
let _cvIncomingPopup = null;
const _CV_ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] };

function _cvNormName(n) { return String(n || '').trim().toLowerCase(); }

function _cvStopCallMedia() {
  if (_callTimerId) { clearInterval(_callTimerId); _callTimerId = null; }
  if (_cvPC) { try { _cvPC.close(); } catch (e) {} _cvPC = null; }
  if (_cvLocalStream) { try { _cvLocalStream.getTracks().forEach(t => t.stop()); } catch (e) {} _cvLocalStream = null; }
  _cvRemoteStream = null;
  _cvCallPeer = null;
  _cvCallId = null;
}

function _cvRemoveIncomingPopup() {
  if (typeof cvStopRingtone === 'function') cvStopRingtone();
  if (_cvIncomingPopup && _cvIncomingPopup.parentNode) _cvIncomingPopup.remove();
  _cvIncomingPopup = null;
}

function _cvSendSignal(payload) {
  try {
    if (!_cvCallChannel) return;
    _cvCallChannel.send({ type: 'broadcast', event: 'cv_call', payload });
  } catch (e) { console.warn('Call signal send error:', e); }
}

function _cvEnsureCallChannel() {
  if (!sb || _cvCallChannel) return;
  try {
    _cvCallChannel = sb.channel('cv_calls_live')
      .on('broadcast', { event: 'cv_call' }, async ({ payload }) => {
        if (!payload || !state.user?.name) return;
        const me = _cvNormName(state.user.name);
        if (_cvNormName(payload.to) !== me) return;

        if (payload.type === 'ring') {
          if (_cvPC) {
            _cvSendSignal({ type: 'busy', to: payload.from, from: state.user.name, callId: payload.callId });
            return;
          }
          _cvShowIncomingCallPopup(payload.from, payload.mode || 'voice', payload.callId);
        } else if (payload.type === 'accept' && payload.callId === _cvCallId) {
          const st = document.getElementById('callStatusPill');
          if (st) st.textContent = '● Connecting audio...';
          await _cvCreateAndSendOffer(payload.from, payload.callId);
        } else if (payload.type === 'decline' && payload.callId === _cvCallId) {
          _cvStopCallMedia();
          closeModal();
          toast(`${payload.from} declined the call`);
        } else if (payload.type === 'busy' && payload.callId === _cvCallId) {
          _cvStopCallMedia();
          closeModal();
          toast(`${payload.from} is busy on another call`);
        } else if (payload.type === 'offer' && payload.callId === _cvCallId) {
          await _cvHandleOffer(payload.from, payload.callId, payload.sdp);
        } else if (payload.type === 'answer' && payload.callId === _cvCallId) {
          if (_cvPC) await _cvPC.setRemoteDescription(new RTCSessionDescription(payload.sdp));
        } else if (payload.type === 'ice' && payload.callId === _cvCallId && payload.candidate) {
          if (_cvPC) { try { await _cvPC.addIceCandidate(new RTCIceCandidate(payload.candidate)); } catch (e) {} }
        } else if (payload.type === 'hangup' && payload.callId === _cvCallId) {
          _cvRemoveIncomingPopup();
          _cvStopCallMedia();
          closeModal();
          toast(`${payload.from} ended the call`);
        }
      })
      .subscribe();
  } catch (e) { console.warn('Call channel error:', e); }
}

function _cvShowIncomingCallPopup(fromName, mode, callId) {
  _cvRemoveIncomingPopup();
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:fixed;right:18px;bottom:86px;z-index:9999;width:300px;max-width:calc(100vw - 24px);background:#18191C;color:#F2F3F5;border:2px solid #23A559;border-radius:16px;padding:14px;box-shadow:0 12px 32px rgba(0,0,0,0.45);font-family:inherit;';
  const icon = mode === 'video' ? '📹' : '📞';
  wrap.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">
      <div style="width:42px;height:42px;border-radius:50%;background:#23A559;display:grid;place-items:center;font-size:20px;flex-shrink:0;">${icon}</div>
      <div style="min-width:0;flex:1;">
        <div style="font-weight:900;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(fromName)}</div>
        <div style="font-size:12px;color:#B5BAC1;">Incoming ${mode === 'video' ? 'Video' : 'Voice'} Call...</div>
      </div>
    </div>
    <div style="display:flex;gap:8px;">
      <button type="button" id="cvAnsCallBtn" style="flex:1;padding:9px 10px;border-radius:10px;border:none;background:#23A559;color:#fff;font-weight:800;cursor:pointer;">✓ Answer</button>
      <button type="button" id="cvDecCallBtn" style="flex:1;padding:9px 10px;border-radius:10px;border:none;background:#DA373C;color:#fff;font-weight:800;cursor:pointer;">✕ Decline</button>
    </div>
  `;
  document.body.appendChild(wrap);
  _cvIncomingPopup = wrap;
  if (typeof cvStartRingtone === 'function') cvStartRingtone();

  wrap.querySelector('#cvDecCallBtn').addEventListener('click', () => {
    _cvSendSignal({ type: 'decline', to: fromName, from: state.user?.name || 'Student', callId });
    _cvRemoveIncomingPopup();
  });
  wrap.querySelector('#cvAnsCallBtn').addEventListener('click', async () => {
    _cvRemoveIncomingPopup();
    _cvCallId = callId;
    _cvCallPeer = fromName;
    _cvCallMode = mode;
    await _cvStartCallUI(fromName, mode, true);
    _cvSendSignal({ type: 'accept', to: fromName, from: state.user?.name || 'Student', callId });
  });
}

async function _cvSetupPeerConnection(peerName, callId) {
  if (_cvPC) { try { _cvPC.close(); } catch (e) {} }
  _cvPC = new RTCPeerConnection(_CV_ICE);
  _cvRemoteStream = new MediaStream();

  if (_cvLocalStream) {
    _cvLocalStream.getTracks().forEach(t => _cvPC.addTrack(t, _cvLocalStream));
  }
  _cvPC.ontrack = ev => {
    ev.streams[0].getTracks().forEach(tr => _cvRemoteStream.addTrack(tr));
    const rv = document.getElementById('cvRemoteVideo');
    const ra = document.getElementById('cvRemoteAudio');
    if (rv && _cvCallMode === 'video') { rv.srcObject = _cvRemoteStream; rv.play().catch(() => {}); }
    if (ra) { ra.srcObject = _cvRemoteStream; ra.play().catch(() => {}); }
    const st = document.getElementById('callStatusPill');
    if (st) { st.textContent = '● Live Connected'; st.style.background = '#23A559'; }
  };
  _cvPC.onicecandidate = ev => {
    if (ev.candidate) {
      _cvSendSignal({ type: 'ice', to: peerName, from: state.user?.name || 'Student', callId, candidate: ev.candidate });
    }
  };
  _cvPC.onconnectionstatechange = () => {
    const st = document.getElementById('callStatusPill');
    if (!_cvPC || !st) return;
    if (_cvPC.connectionState === 'connected') {
      st.textContent = '● Live Connected';
      st.style.background = '#23A559';
    } else if (_cvPC.connectionState === 'disconnected' || _cvPC.connectionState === 'failed') {
      st.textContent = '● Reconnecting...';
      st.style.background = '#D97706';
    }
  };
}

async function _cvCreateAndSendOffer(peerName, callId) {
  try {
    await _cvSetupPeerConnection(peerName, callId);
    const offer = await _cvPC.createOffer();
    await _cvPC.setLocalDescription(offer);
    _cvSendSignal({ type: 'offer', to: peerName, from: state.user?.name || 'Student', callId, sdp: offer });
  } catch (e) {
    toast('Call error: ' + (e.message || 'Could not start call'));
  }
}

async function _cvHandleOffer(peerName, callId, sdp) {
  try {
    await _cvSetupPeerConnection(peerName, callId);
    await _cvPC.setRemoteDescription(new RTCSessionDescription(sdp));
    const answer = await _cvPC.createAnswer();
    await _cvPC.setLocalDescription(answer);
    _cvSendSignal({ type: 'answer', to: peerName, from: state.user?.name || 'Student', callId, sdp: answer });
  } catch (e) {
    toast('Call answer error: ' + (e.message || 'Failed'));
  }
}

async function _cvStartCallUI(targetName, mode, isAnswer) {
  _cvEnsureCallChannel();
  let muted = false;
  let camOff = mode !== 'video';
  let secs = 0;
  const fmt = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

  try {
    _cvLocalStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      video: mode === 'video' ? { width: { ideal: 640 }, height: { ideal: 360 } } : false
    });
  } catch (err) {
    toast('Microphone/camera blocked — allow access in your browser.');
    _cvStopCallMedia();
    return;
  }

  openModal(`<div class="modal-head"><h3>${mode === 'video' ? '📹 Video Call' : '📞 Voice Call'} · ${esc(targetName)}</h3><button class="icon-btn" id="clCallX">×</button></div>
    <div style="background:#111214;border:1.5px solid #1A1816;border-radius:16px;padding:16px;color:#F2F3F5;">
      <div class="flex items-center justify-between wrap gap-8 mb-12">
        <span class="sticker" id="callStatusPill" style="background:#D97706;color:#fff;border-color:#2B2D31;">${isAnswer ? '● Connecting...' : '● Ringing ' + esc(targetName) + '...'}</span>
        <span style="font-size:12.5px;font-weight:800;color:#949BA4;" id="callTimerTxt">00:00</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:14px;">
        <div style="background:#1E1F22;border-radius:14px;overflow:hidden;min-height:140px;display:flex;align-items:center;justify-content:center;position:relative;">
          ${mode === 'video' ? `<video id="cvLocalVideo" autoplay muted playsinline style="width:100%;height:140px;object-fit:cover;transform:scaleX(-1);"></video>` : `<div style="font-size:32px;">🎤</div>`}
          <span style="position:absolute;bottom:6px;left:8px;font-size:11px;font-weight:800;background:rgba(0,0,0,0.6);padding:2px 7px;border-radius:99px;">You</span>
        </div>
        <div style="background:#1E1F22;border-radius:14px;overflow:hidden;min-height:140px;display:flex;align-items:center;justify-content:center;position:relative;">
          ${mode === 'video' ? `<video id="cvRemoteVideo" autoplay playsinline style="width:100%;height:140px;object-fit:cover;"></video>` : `<div style="font-size:32px;">👤</div>`}
          <audio id="cvRemoteAudio" autoplay></audio>
          <span style="position:absolute;bottom:6px;left:8px;font-size:11px;font-weight:800;background:rgba(0,0,0,0.6);padding:2px 7px;border-radius:99px;">${esc(targetName)}</span>
        </div>
      </div>
      <div style="background:#1E1F22;border-radius:999px;padding:8px 12px;display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm" style="background:#2B2D31;color:#fff;border-color:#383A40;border-radius:999px;" id="btnCallMute">🎤 Mute</button>
        ${mode === 'video' ? `<button type="button" class="btn btn-sm" style="background:#2563EB;color:#fff;border-color:#383A40;border-radius:999px;" id="btnCallCam">🚫 Cam Off</button>` : ''}
        <button type="button" class="btn btn-sm" style="background:#DA373C;color:#fff;border-color:#DA373C;border-radius:999px;" id="btnCallEnd">📵 Hang Up</button>
      </div>
    </div>`);

  const lv = document.getElementById('cvLocalVideo');
  if (lv && _cvLocalStream) { lv.srcObject = _cvLocalStream; lv.play().catch(() => {}); }

  const hang = () => {
    if (_cvCallPeer && _cvCallId) {
      _cvSendSignal({ type: 'hangup', to: _cvCallPeer, from: state.user?.name || 'Student', callId: _cvCallId });
    }
    _cvStopCallMedia();
    closeModal();
    toast('Call ended');
  };
  document.getElementById('clCallX').addEventListener('click', hang);
  document.getElementById('btnCallEnd').addEventListener('click', hang);
  document.getElementById('btnCallMute').addEventListener('click', e => {
    muted = !muted;
    if (_cvLocalStream) _cvLocalStream.getAudioTracks().forEach(t => { t.enabled = !muted; });
    e.target.textContent = muted ? '🔇 Unmute' : '🎤 Mute';
    e.target.style.background = muted ? '#DA373C' : '#2B2D31';
  });
  const camBtn = document.getElementById('btnCallCam');
  if (camBtn) camBtn.addEventListener('click', e => {
    camOff = !camOff;
    if (_cvLocalStream) _cvLocalStream.getVideoTracks().forEach(t => { t.enabled = !camOff; });
    e.target.textContent = camOff ? '📷 Cam On' : '🚫 Cam Off';
    e.target.style.background = camOff ? '#2B2D31' : '#2563EB';
  });

  if (_callTimerId) clearInterval(_callTimerId);
  _callTimerId = setInterval(() => {
    secs++;
    const t = document.getElementById('callTimerTxt');
    if (t) t.textContent = fmt(secs);
    else { clearInterval(_callTimerId); _callTimerId = null; }
  }, 1000);
}

async function openCallModal(targetName, isGroup, mode) {
  if (!state.user?.name) { toast('Sign in to make calls'); return; }
  _cvEnsureCallChannel();
  _cvCallId = 'call_' + Date.now() + '_' + Math.floor(Math.random() * 999);
  _cvCallPeer = targetName;
  _cvCallMode = mode || 'voice';
  await _cvStartCallUI(targetName, _cvCallMode, false);
  if (_cvLocalStream) {
    _cvSendSignal({ type: 'ring', to: targetName, from: state.user.name, mode: _cvCallMode, callId: _cvCallId });
  }
}

// Always listen for incoming calls as soon as user is logged in (on any page!)
setInterval(() => { if (sb && state.user?.name && !_cvCallChannel) _cvEnsureCallChannel(); }, 2500);

let replyDraft = null;
let _dmMobileOpenChat = false;
let _dmSearch = '';
function renderMessages() {
  const q = _dmSearch.trim().toLowerCase();
  const tabList = state.dms.filter(d => {
    if (state.dmTab === 'requests') return d.request && !d.archived;
    if (state.dmTab === 'archived') return d.archived;
    return !d.request && !d.archived;
  });
  const filtered = q
    ? tabList.filter(d => (d.name || '').toLowerCase().includes(q) || (d.msgs.at(-1)?.text || '').toLowerCase().includes(q))
    : tabList;
  const active = filtered.find(d => d.id === state.activeDm) || tabList.find(d => d.id === state.activeDm) || filtered[0] || tabList[0] || null;
  const myName = state.user?.name || state.profile?.name || 'You';
  const myNote = (state.studyStatus?.text && state.studyStatus.expiresAt > Date.now()) ? state.studyStatus.text : '';
  const notePeers = state.dms.filter(d => !d.isGroup && !d.archived).slice(0, 6);
  const reqCount = state.dms.filter(d => d.request && !d.archived).length;
  const primCount = state.dms.filter(d => !d.request && !d.archived).length;
  const genCount = state.dms.filter(d => d.archived).length;
  const el = document.getElementById('view-messages');
  el.innerHTML = `
    <div class="dm-shell">
      <div class="dm-list ${_dmMobileOpenChat ? 'mobile-hide' : ''}">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 14px 4px;">
          <div style="display:flex;align-items:center;gap:6px;min-width:0;">
            <strong style="font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(myName)}</strong>
            <span class="subtle" style="font-size:11px;">▾</span>
          </div>
          <div class="flex gap-6">
            <button type="button" class="btn btn-surface btn-sm" style="padding:5px 9px;font-size:11.5px;" data-nav="communities" title="Communities">👥</button>
            <button type="button" class="btn btn-accent btn-sm" id="btnNewGroup" style="padding:5px 10px;font-size:11.5px;" title="New Group Chat">✎</button>
          </div>
        </div>
        <div class="cv-notes-row">
          <button type="button" class="cv-note-item" id="cvMyNoteBtn" title="Share a quick note">
            <span class="cv-note-bubble">${esc(myNote || 'Note...')}</span>
            <span class="cv-note-av" style="background:${mj(state.major).color}">${esc(myName.slice(0,2).toUpperCase())}<span style="position:absolute;bottom:-1px;right:-1px;width:15px;height:15px;border-radius:50%;background:var(--accent);color:#fff;font-size:11px;display:grid;place-items:center;border:1.5px solid var(--surface);">+</span></span>
            <span style="font-size:10.5px;color:var(--subtle);font-weight:700;">Your note</span>
          </button>
          ${notePeers.map(d => {
            const first = esc((d.name || '').split(' ')[0].slice(0, 9));
            const label = d.online ? ('● ' + (d.major || 'L1')) : (d.major || 'L1');
            return `<button type="button" class="cv-note-item" data-dm="${d.id}" title="Chat with ${esc(d.name)}">
              <span class="cv-note-bubble">${esc(label)}</span>
              <span class="cv-note-av" style="background:${mj(d.major).color}">${esc((d.name || 'S').slice(0,2).toUpperCase())}${d.online && state.profile.showOnline ? '<span class="cv-online-dot"></span>' : ''}</span>
              <span style="font-size:10.5px;color:var(--ink);font-weight:700;">${first}</span>
            </button>`;
          }).join('')}
        </div>
        <div style="padding:8px 12px 6px;">
          <input class="input" id="dmSearchInp" value="${esc(_dmSearch)}" placeholder="🔍 Search messages..." style="width:100%;padding:7px 12px;border-radius:10px;font-size:13px;">
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:2px 12px 10px;">
          <button type="button" class="chip ${state.dmTab === 'chats' ? 'active' : ''}" data-dmt="chats" style="justify-content:center;font-size:11.5px;padding:5px 4px;">Primary (${primCount})</button>
          <button type="button" class="chip ${state.dmTab === 'archived' ? 'active' : ''}" data-dmt="archived" style="justify-content:center;font-size:11.5px;padding:5px 4px;">General (${genCount})</button>
          <button type="button" class="chip ${state.dmTab === 'requests' ? 'active' : ''}" data-dmt="requests" style="justify-content:center;font-size:11.5px;padding:5px 4px;">Requests${reqCount ? ` (${reqCount})` : ''}</button>
        </div>
        ${filtered.length ? filtered.map(c => `<div class="cv-swipe-wrap cv-dm-swipe">
          <div class="cv-swipe-actions">
            <button type="button" class="cv-sw-btn cv-sw-arch" data-sw-arch="${c.id}" aria-label="${c.archived ? 'Unarchive' : 'Archive'}">${c.archived ? 'Inbox' : 'Archive'}</button>
            <button type="button" class="cv-sw-btn cv-sw-mute" data-sw-mute="${c.id}" aria-label="${c.muted ? 'Unmute' : 'Mute'}">${c.muted ? 'Unmute' : 'Mute'}</button>
            <button type="button" class="cv-sw-btn cv-sw-del" data-sw-del="${c.id}" aria-label="Delete">Delete</button>
          </div>
          <button class="cv-swipe-fg dm-item ${active && active.id === c.id ? 'active' : ''}" data-dm="${c.id}" style="width:100%;">
            <span class="avatar" style="background:${mj(c.major).color};position:relative;">${c.isGroup ? 'G' : c.name.slice(0,2).toUpperCase()}${c.online && state.profile.showOnline ? '<span class="cv-online-dot"></span>' : ''}</span>
            <div style="flex:1;min-width:0;">
              <div class="flex items-center gap-6"><strong style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(c.name)}${c.muted ? ' 🔕' : ''}</strong><span class="subtle" style="font-size:10.5px;">${esc(c.msgs.at(-1)?.time || '')}</span></div>
              <div class="subtle" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;${c.unread ? 'color:var(--ink);font-weight:800;' : ''}">${esc(c.msgs.at(-1)?.text || (c.msgs.at(-1)?.mediaType === 'voice' ? '🎤 Voice message' : (c.msgs.at(-1)?.mediaType === 'photo' ? '📷 Sent a photo' : '')))}</div>
            </div>
            ${c.unread ? `<span class="cv-unread-dot" title="${c.unread} unread"></span>` : ''}
          </button>
        </div>`).join('') : `<div class="subtle" style="padding:20px;text-align:center;">No conversations found.</div>`}
      </div>
      <div class="dm-chat ${!_dmMobileOpenChat ? 'mobile-hide' : ''}">
        ${active ? `
          <div style="padding:11px 14px;border-bottom:1.5px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <div class="flex items-center gap-8">
              <button type="button" class="ig-mobile-back" id="dmMobBackBtn" title="Back to chats">←</button>
              ${active.isGroup ? `<strong>${esc(active.name)}</strong>` : `<button type="button" class="link-btn" style="font-size:14.5px;font-weight:900;" data-view-profile="${esc(active.name)}" data-view-maj="${esc(active.major)}">${esc(active.name)}</button>`}
              <span class="sticker st-soft">${active.isGroup ? 'Group' : active.major}</span>
              ${active.online && state.profile.showOnline ? '<span class="subtle">Online</span>' : ''}
              <span class="sticker st-blue" id="dmTypingLive" style="display:none;font-size:10.5px;">typing...</span>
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
                  mediaHtml = `<div class="dm-photo-box" data-open-dm-photo="${m.id}"><img src="${cvSafeImgUrl(m.imgData)}" alt="Shared photo"></div>`;
                }
              } else if (m.mediaType === 'voice') {
                const bars = [8,14,18,12,20,10,16,22,11,15,9,17,13,19,10,14];
                mediaHtml = `<div class="voice-card">
                  <button type="button" class="voice-play" data-play-voice="${m.id}" title="Play voice note">▶</button>
                  <div class="voice-bars" id="vb_${m.id}">${bars.map(h => `<i style="height:${h}px"></i>`).join('')}</div>
                  <span class="subtle" style="font-weight:800;">${esc(m.voiceDur || '0:18')}</span>
                </div>`;
              } else if (m.mediaType === 'sticker' && m.mediaUrl) {
                mediaHtml = `<img src="${cvSafeImgUrl(m.mediaUrl)}" alt="${esc(m.stickerName || 'Sticker')}" style="width:118px;height:118px;object-fit:contain;display:block;border-radius:12px;">`;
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
            <div class="dm-pill-bar">
              <button type="button" class="ig-icon-circle" id="dmPhotoBtn" title="Send photo">📷</button>
              <input class="input" id="dmInp" placeholder="Message..." style="flex:1;min-width:0;">
              <button type="button" class="ig-icon-circle" id="dmVoiceBtn" title="Voice Note">🎤</button>
              <button type="button" class="ig-icon-circle" id="dmPdfBtn" title="Send PDF">📄</button>
              <button type="button" class="ig-icon-circle" id="dmEmojiBtn" title="Emoji">😀</button>
              <button class="btn btn-accent btn-sm" type="submit" style="border-radius:999px;padding:7px 14px;">Send</button>
            </div>
          </form>` : `<div class="subtle" style="padding:40px;text-align:center;">Select a conversation</div>`}
      </div>
    </div>
  `;
  el.querySelectorAll('[data-dmt]').forEach(b => b.addEventListener('click', () => { state.dmTab = b.dataset.dmt; saveState(); renderMessages(); }));
  const _srch = document.getElementById('dmSearchInp');
  if (_srch) _srch.addEventListener('input', e => {
    _dmSearch = e.target.value;
    const pos = e.target.selectionStart || _dmSearch.length;
    renderMessages();
    const ni = document.getElementById('dmSearchInp');
    if (ni) { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch (_) {} }
  });
  const _myNote = document.getElementById('cvMyNoteBtn');
  if (_myNote) _myNote.addEventListener('click', () => {
    const val = prompt('Share a short status note (24h, e.g. "Library ST" or "TD2 done"):', (state.studyStatus?.text || ''));
    if (val === null) return;
    const clean = val.trim().slice(0, 40);
    state.studyStatus = clean ? { text: clean, expiresAt: Date.now() + 86400000 } : null;
    saveState();
    renderMessages();
    if (typeof toast === 'function') toast(clean ? 'Note updated!' : 'Note cleared');
  });
  const _mb = document.getElementById('dmMobBackBtn'); if (_mb) _mb.addEventListener('click', () => { _dmMobileOpenChat = false; renderMessages(); });
  el.querySelectorAll('[data-sw-arch]').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    const d = state.dms.find(x => x.id === b.dataset.swArch);
    if (!d) return;
    d.archived = !d.archived; saveState(); renderMessages();
    toast(d.archived ? 'Conversation archived' : 'Moved to Primary', 'info');
  }));
  el.querySelectorAll('[data-sw-mute]').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    const d = state.dms.find(x => x.id === b.dataset.swMute);
    if (!d) return;
    d.muted = !d.muted; saveState(); renderMessages();
    toast(d.muted ? 'Conversation muted' : 'Conversation unmuted', 'info');
  }));
  el.querySelectorAll('[data-sw-del]').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    const id = b.dataset.swDel;
    const d = state.dms.find(x => x.id === id);
    if (!d) return;
    openModal(`<div class="modal-head"><h3>Delete conversation?</h3><button type="button" class="icon-btn" id="clSwDel">×</button></div>
      <p class="muted" style="margin:0 0 14px;">Remove your chat with <strong>${esc(d.name)}</strong> from your list?</p>
      <div class="flex gap-8"><button type="button" class="btn btn-surface" id="canSwDel" style="flex:1;">Cancel</button><button type="button" class="btn btn-danger" id="okSwDel" style="flex:1;">Delete</button></div>`);
    document.getElementById('clSwDel').addEventListener('click', closeModal);
    document.getElementById('canSwDel').addEventListener('click', closeModal);
    document.getElementById('okSwDel').addEventListener('click', () => {
      state.dms = state.dms.filter(x => x.id !== id);
      if (state.activeDm === id) state.activeDm = state.dms[0]?.id || null;
      saveState(); closeModal(); renderMessages(); toast('Conversation deleted', 'info');
    });
  }));
  if (typeof cvBindSwipeActions === 'function') cvBindSwipeActions(el);
  el.querySelectorAll('[data-dm]').forEach(b => b.addEventListener('click', () => {
    state.activeDm = b.dataset.dm;
    _dmMobileOpenChat = true;
    const c = state.dms.find(x => x.id === state.activeDm);
    if (c) {
      c.unread = 0;
      if (!c.isGroup && typeof cvBroadcastRead === 'function') cvBroadcastRead(c.name);
    }
    saveState();
    renderNav();
    renderMessages();
  }));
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
      const mid = b.dataset.playVoice;
      const msg = active.msgs.find(x => x.id === mid);
      const vb = document.getElementById('vb_' + mid);
      if (!window._cvVoicePlayer) window._cvVoicePlayer = {};
      const existing = window._cvVoicePlayer[mid];
      if (existing && !existing.paused) {
        existing.pause();
        b.textContent = '▶';
        if (vb) vb.classList.remove('playing');
        return;
      }
      if (msg && msg.voiceUrl) {
        Object.keys(window._cvVoicePlayer).forEach(k => {
          try { window._cvVoicePlayer[k].pause(); } catch (e) {}
          const ob = el.querySelector(`[data-play-voice="${k}"]`);
          const ovb = document.getElementById('vb_' + k);
          if (ob) ob.textContent = '▶';
          if (ovb) ovb.classList.remove('playing');
        });
        const audio = existing || new Audio(msg.voiceUrl);
        window._cvVoicePlayer[mid] = audio;
        b.textContent = '❚❚';
        if (vb) vb.classList.add('playing');
        audio.onended = () => { b.textContent = '▶'; if (vb) vb.classList.remove('playing'); };
        audio.onerror = () => { b.textContent = '▶'; if (vb) vb.classList.remove('playing'); toast('Could not play voice note.'); };
        audio.play().catch(err => {
          b.textContent = '▶';
          if (vb) vb.classList.remove('playing');
          toast('Audio blocked: ' + (err.message || 'Tap again'));
        });
        return;
      }
      const on = b.textContent === '▶';
      b.textContent = on ? '❚❚' : '▶';
      if (vb) vb.classList.toggle('playing', on);
      if (on) setTimeout(() => { b.textContent = '▶'; if (vb) vb.classList.remove('playing'); }, 2500);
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
      const myStickers = Array.isArray(state.customStickers) ? state.customStickers : [];
      const html = `<div class="modal-head"><h3>😀 Emoji &amp; 🏷 Stickers</h3><button class="icon-btn" id="clEmjC">×</button></div>
        <div class="mb-12">
          <div class="subtle mb-8" style="font-size:11.5px;font-weight:800;">Emojis</div>
          <div class="flex gap-6 wrap">${EMOJI_SET.map(em => `<button type="button" class="btn btn-surface" style="font-size:20px;padding:6px 11px;" data-ins-em="${em}">${em}</button>`).join('')}</div>
        </div>
        <div>
          <div class="flex items-center justify-between mb-8">
            <span class="subtle" style="font-size:11.5px;font-weight:800;">My Stickers (${myStickers.length})</span>
            <label class="btn btn-accent btn-sm" style="cursor:pointer;font-size:11px;">+ New Sticker<input type="file" id="dmAddStickerInp" accept="image/*" hidden></label>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(72px,1fr));gap:8px;max-height:190px;overflow-y:auto;">
            ${myStickers.map((st, idx) => `<button type="button" class="card-flat" data-send-sticker="${idx}" style="padding:4px;cursor:pointer;" title="Send ${esc(st.name || 'Sticker')}">
              <img src="${st.dataUrl}" alt="${esc(st.name || 'Sticker')}" style="width:100%;height:60px;object-fit:contain;display:block;">
            </button>`).join('') || '<div class="subtle" style="grid-column:1/-1;font-size:12px;">Add custom stickers here or in your Profile → Stickers tab!</div>'}
          </div>
        </div>`;
      openModal(html);
      document.getElementById('clEmjC').addEventListener('click', closeModal);
      const dmStInp = document.getElementById('dmAddStickerInp');
      if (dmStInp) dmStInp.addEventListener('change', e => {
        const f = e.target.files[0]; if (!f) return;
        if (!Array.isArray(state.customStickers)) state.customStickers = [];
        const rd = new FileReader();
        rd.onload = () => {
          state.customStickers.unshift({ id: 'stk' + Date.now(), name: (f.name || 'Sticker').replace(/\.[^.]+$/, '').slice(0, 18), dataUrl: rd.result });
          saveState(); closeModal(); toast('Sticker saved! Re-open to send.');
        };
        rd.readAsDataURL(f);
      });
      document.querySelectorAll('[data-send-sticker]').forEach(sbBtn => sbBtn.addEventListener('click', () => {
        const st = myStickers[Number(sbBtn.dataset.sendSticker)];
        if (!st || !active) return;
        active.msgs.push({ id: 'm' + Date.now(), from: 'me', text: '', mediaType: 'sticker', mediaUrl: st.dataUrl, stickerName: st.name || 'Sticker', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), seen: false });
        saveState(); closeModal(); renderMessages(); toast('Sticker sent!');
      }));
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
    const _dmInpLive = document.getElementById('dmInp');
    if (_dmInpLive && active && !active.isGroup) {
      let _lastTypTs = 0;
      _dmInpLive.addEventListener('input', () => {
        if (Date.now() - _lastTypTs > 1800 && typeof cvBroadcastTyping === 'function') {
          _lastTypTs = Date.now();
          cvBroadcastTyping(active.name);
        }
      });
    }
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
          const rowObj = {
            id: dmId, thread_key: tk, sender_id: state.user.id, receiver_id: (peerMeta && peerMeta.id) ? peerMeta.id : null,
            sender_name: state.user.name, receiver_name: active.name, sender_major: state.major || 'ST', text: v
          };
          if (typeof cvQueueDmInsert === 'function') {
            cvQueueDmInsert(rowObj, msgObj, active.name);
          } else {
            sb.from('cv_messages').insert(rowObj).then(({ error }) => {
              msgObj.time = error ? 'Failed' : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              saveState();
              if (state.view === 'messages') renderMessages();
            });
          }
        }
      });
    });
  }
  bindCommon(el);
}
