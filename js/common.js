/* CampusVault: common.js */
/* CampusVault: common.js */
function renderAll() {
  applyTheme(); renderNav(); renderHome(); renderMajors(); renderMajorDetail(); renderModuleDetail(); renderVault(); renderFeed(); renderQa(); renderCommunities(); renderMessages(); renderNotifications(); renderCollections(); renderProfile(); renderSettings(); renderFounderStudio(); renderCalc(); renderStudy(); if (state.view === 'search' && typeof renderSearchPage === 'function') renderSearchPage(); updateTimerUi(); applyLangPhrases();
}

const PEER_PROFILES = {};

function verBadge(name) {
  const lbl = state.verifiedUsers && state.verifiedUsers[name];
  if (!lbl) return '';
  const isTeacher = String(lbl).toLowerCase().includes('teacher');
  return `<span class="sticker" style="background:${isTeacher ? '#FEF3C7' : '#DBEAFE'};color:${isTeacher ? '#92400E' : '#1D4ED8'};font-size:9.5px;padding:1px 6px;" title="${esc(lbl)}">${isTeacher ? '👨‍🏫' : '✓'} ${esc(lbl)}</span>`;
}
function openVerifyIdModal() {
  let cardImg = '';
  const renderVm = () => {
    openModal(`<div class="modal-head"><h3>🪪 Student ID Verification <span class="sticker st-soft" style="font-size:10px;vertical-align:middle;">Optional</span></h3><button class="icon-btn" id="clVid">×</button></div>
      <p class="muted" style="margin:0 0 12px;font-size:13px;"><strong>100% optional.</strong> If you want a trusted <strong>✓ Verified Student</strong> badge on your profile, scan or upload your <strong>Carte d'Étudiant</strong> here. You can still use CampusVault normally without it.</p>
      <form id="vidF" class="stack">
        <div class="flex gap-8 wrap items-center">
          <label class="btn btn-surface btn-sm" style="cursor:pointer;">📷 Scan / Upload Card<input type="file" id="vidFile" accept="image/*" capture="environment" hidden></label>
          <span class="subtle">${cardImg ? 'Card photo attached ✓' : 'Camera or gallery photo'}</span>
        </div>
        ${cardImg ? `<img class="post-media-img" src="${cvSafeImgUrl(cardImg)}" alt="Student card preview" style="max-height:170px;margin-top:0;">` : ''}
        <input class="input" id="vidNum" required placeholder="Student Card Number / Matricule">
        <select class="select" id="vidMaj">${Object.values(MAJORS).map(x => `<option value="${x.code}" ${x.code===state.major?'selected':''}>${x.code} · L1</option>`).join('')}</select>
        <div class="subtle">Preview feature: the photo is not uploaded and the request stays on this device.</div>
        <button class="btn btn-accent" type="submit">Submit for Verification</button>
      </form>`);
    document.getElementById('clVid').addEventListener('click', closeModal);
    document.getElementById('vidFile').addEventListener('change', e => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader(); rd.onload = () => { cardImg = rd.result; renderVm(); }; rd.readAsDataURL(f);
    });
    document.getElementById('vidF').addEventListener('submit', e => {
      e.preventDefault();
      const nm = state.user?.name || state.profile.name;
      const num = document.getElementById('vidNum').value.trim();
      const maj = document.getElementById('vidMaj').value;
      state.verifyStatus = 'pending';
      if (!Array.isArray(state.verifyQueue)) state.verifyQueue = [];
      state.verifyQueue.unshift({ id: 'V' + Date.now(), name: nm, major: maj, matricule: num, status: 'Pending' });
      saveState(); closeModal(); renderAll(); toast('Student ID submitted for review!');
    });
  };
  renderVm();
}

function openBuyAdModal() {
  const isMod = state.user?.role === 'founder' || state.user?.role === 'admin';
  const modEmail = (state.siteSocials && state.siteSocials.gmail) ? state.siteSocials.gmail : 'moderator@campusvault.app';
  if (!isMod) {
    const mailSubject = encodeURIComponent('CampusVault Ad / Promotion Request');
    const mailBody = encodeURIComponent('Hi CampusVault Moderator,\n\nI would like to promote my business / club / course on CampusVault.\n\nBrand / Name:\nLink (URL):\nShort ad text (max 80 chars):\nPreferred duration (7 / 14 / 30 days):\n\nThanks!');
    openModal(`<div class="modal-head"><h3>📣 Promote on CampusVault</h3><button class="icon-btn" id="clAd">×</button></div>
      <div class="card-flat" style="background:var(--amber-soft);margin-bottom:12px;">
        <div class="sticker st-dark mb-6">Moderators Only</div>
        <p style="margin:0;font-size:13.5px;line-height:1.45;">Only <strong>CampusVault Moderators</strong> can post ads &amp; promotions on the site. Users cannot publish ads directly.</p>
      </div>
      <p class="muted" style="margin:0 0 10px;font-size:13px;">Want to promote your website, student club, printing shop, or course? Send a Gmail to our moderator:</p>
      <div class="card-flat flex items-center justify-between wrap gap-8 mb-12" style="padding:10px 12px;">
        <strong style="font-size:13.5px;word-break:break-all;">✉️ ${esc(modEmail)}</strong>
        <button type="button" class="btn btn-surface btn-sm" id="btnCopyModMail">📋 Copy</button>
      </div>
      <div class="stack" style="gap:8px;">
        <a class="btn btn-accent" style="width:100%;text-align:center;display:block;text-decoration:none;" href="mailto:${esc(modEmail)}?subject=${mailSubject}&body=${mailBody}">✉️ Email Moderator (Gmail)</a>
        <a class="btn btn-surface" style="width:100%;text-align:center;display:block;text-decoration:none;" href="${esc((state.siteSocials && state.siteSocials.instagram) ? state.siteSocials.instagram : 'https://www.instagram.com/campusvault_dz?lqvp=MTl4YTFuZ2xxZTdlOA%3D%3D')}" target="_blank" rel="noopener">📸 Instagram · @campusvault_dz</a>
      </div>
    `);
    document.getElementById('clAd').addEventListener('click', closeModal);
    const cp = document.getElementById('btnCopyModMail');
    if (cp) cp.addEventListener('click', () => {
      navigator.clipboard?.writeText(modEmail).then(() => toast('Moderator email copied!')).catch(() => toast(modEmail));
    });
    return;
  }

  openModal(`<div class="modal-head"><h3>📣 Publish Partner Ad (Moderator)</h3><button class="icon-btn" id="clAd">×</button></div>
    <p class="muted" style="margin:0 0 12px;font-size:13px;">Only Moderators &amp; Founder can publish ads here. This ad goes live immediately in the Feed partner slot.</p>
    <form id="buyAdF" class="stack">
      <select class="select" id="adPlan">
        <option value="Partner Ad">Partner Ad</option>
        <option value="Sponsored">Sponsored</option>
        <option value="Campus Spotlight">Campus Spotlight</option>
      </select>
      <input class="input" id="adBrand" required placeholder="Business / Club / Website Name">
      <input class="input" id="adUrl" type="url" placeholder="https://yourwebsite.com (optional)">
      <input class="input" id="adText" required maxlength="80" placeholder="Short ad line (max 80 chars)">
      <button class="btn btn-accent" type="submit">Publish Ad Now</button>
    </form>`);
  document.getElementById('clAd').addEventListener('click', closeModal);
  document.getElementById('buyAdF').addEventListener('submit', e => {
    e.preventDefault();
    if (!Array.isArray(state.partnerAds)) state.partnerAds = [];
    state.partnerAds.unshift({
      id: 'ad_' + Date.now(),
      title: document.getElementById('adBrand').value.trim(),
      url: document.getElementById('adUrl').value.trim(),
      text: document.getElementById('adText').value.trim(),
      tag: document.getElementById('adPlan').value
    });
    saveState(); closeModal(); renderFeed(); if (state.user?.role === 'founder') renderFounderStudio();
    toast('Ad published live!');
  });
}

function openBroadcastPopup(text) {
  openModal(`<div class="modal-head"><h3>👑 Official Founder Broadcast</h3><button class="icon-btn" id="clBrd">×</button></div>
    <div class="card-flat" style="background:var(--amber-soft);border-color:var(--border);padding:20px;text-align:center;">
      <div class="sticker st-dark mb-8">Campus-Wide Alert</div>
      <p style="font-size:16px;font-weight:850;margin:8px 0 0;">${esc(text)}</p>
    </div>
    <button class="btn btn-accent mt-12" style="width:100%;" id="okBrd">Got it ✓</button>`);
  document.getElementById('clBrd').addEventListener('click', closeModal);
  document.getElementById('okBrd').addEventListener('click', closeModal);
}

async function openPeerProfile(name, major = 'ST') {
  if (!name || name === 'Anonymous Student' || name === 'CampusVault Team') return;
  if (name === (state.user?.name || state.profile.name)) {
    state.viewingPeer = null; nav('profile'); return;
  }
  const peer = { name, major };
  if (sb && state.user?.id) {
    try {
      const { data } = await sb.from('profiles')
        .select('id,display_name,username,major,bio,university,referral_count')
        .ilike('display_name', name).maybeSingle();
      if (data) {
        peer.id = data.id;
        peer.name = data.display_name || name;
        peer.handle = data.username ? (String(data.username).startsWith('@') ? data.username : '@' + data.username) : '';
        peer.major = data.major || major;
        peer.bio = data.bio || 'CampusVault student.';
        peer.univ = data.university || 'CampusVault';
        const { data: followerTotal } = await sb.rpc('campusvault_user_follower_count', { p_username: peer.handle || data.username || '' });
        if (Number.isFinite(Number(followerTotal))) peer.followers = Number(followerTotal);
      }
    } catch (err) { console.warn('Could not load public profile:', err); }
  }
  state.viewingPeer = peer;
  state.profileTab = 'posts';
  nav('profile');
}

function bindCommon(root) {
  root.querySelectorAll('[data-save-res]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.saveRes; const i = state.savedRes.indexOf(id); if (i>=0) state.savedRes.splice(i,1); else state.savedRes.push(id); saveState(); if (i<0 && typeof cvAwardActivityXp === 'function') cvAwardActivityXp('save', 1, 'Saved PDF'); toast(i>=0?'Removed':'Saved'); renderAll(); }));
  root.querySelectorAll('[data-add-col]').forEach(b => b.addEventListener('click', () => {
    const rid = b.dataset.addCol;
    openModal(`<div class="modal-head"><h3>Save to Collection</h3><button class="icon-btn" id="clAc">×</button></div><div class="stack">${state.collections.map(c => `<button class="trend-row" data-pick-col="${c.id}"><span>📁 ${esc(c.name)}</span><span>${c.items.includes(rid)?'✓ Added':'+ Add'}</span></button>`).join('')}</div>`);
    document.getElementById('clAc').addEventListener('click', closeModal);
    document.querySelectorAll('[data-pick-col]').forEach(pb => pb.addEventListener('click', () => { const col = state.collections.find(x => x.id === pb.dataset.pickCol); if (col && !col.items.includes(rid)) col.items.push(rid); saveState(); closeModal(); toast('Added to ' + col.name); }));
  }));
  root.querySelectorAll('[data-prev-res]').forEach(b => b.addEventListener('click', () => openResModal(b.dataset.prevRes)));
  root.querySelectorAll('[data-react]').forEach(b => b.addEventListener('click', () => requireAuth(() => {
    const p = state.posts.find(x => x.id === b.dataset.react); if (!p) return;
    const em = b.dataset.em;
    const uid = state.user?.id || state.user?.name || 'anon';
    if (!p.reactedBy || typeof p.reactedBy !== 'object') p.reactedBy = {};
    const prevCounts = { '❤️': 0, '🔥': 0, '💡': 0, ...(p.reactions || {}) };
    const wasMine = p.reactedBy[uid] === em;
    if (wasMine) { delete p.reactedBy[uid]; p.myReaction = null; }
    else { p.reactedBy[uid] = em; p.myReaction = em; }
    const fresh = { '❤️': 0, '🔥': 0, '💡': 0 };
    Object.values(p.reactedBy).forEach(x => { if (fresh[x] !== undefined) fresh[x]++; });
    p.reactions = fresh;
    saveState();
    if (p.myReaction && typeof cvAwardActivityXp === 'function') cvAwardActivityXp('react', 1);
    if (typeof cvSyncPostReactions === 'function') cvSyncPostReactions(p);
    // In-place animation for every visible copy of this post's reaction pills (no DOM wipe!)
    document.querySelectorAll(`[data-react="${CSS.escape(p.id)}"]`).forEach(btn => {
      const bem = btn.dataset.em;
      const oldN = Number(prevCounts[bem] || 0);
      const newN = Number(fresh[bem] || 0);
      const active = p.myReaction === bem;
      btn.classList.toggle('liked', active);
      const ico = btn.querySelector('.cv-act-ico') || btn;
      const cnt = btn.querySelector('[data-cnt]');
      if (bem === em) {
        if (typeof cvPulse === 'function') cvPulse(ico, active ? 'cv-heart-pop' : 'cv-heart-unpop', 380);
        if (typeof cvPulse === 'function') cvPulse(btn, 'cv-anim-confirm', 300);
        if (active && typeof cvBurst === 'function') cvBurst(btn, bem);
      }
      if (cnt && oldN !== newN) {
        if (typeof cvRollNumber === 'function') cvRollNumber(cnt, newN, newN > oldN ? 'up' : 'down');
        else cnt.textContent = String(newN);
      }
    });
  })));
  root.querySelectorAll('[data-repost]').forEach(b => b.addEventListener('click', () => requireAuth(() => { const p = state.posts.find(x => x.id === b.dataset.repost); if (p) {
      const uid = state.user?.id || state.user?.name || 'anon';
      if (!Array.isArray(p.repostedBy)) p.repostedBy = [];
      const oldN = p.repostedBy.length;
      const idx = p.repostedBy.indexOf(uid);
      if (idx >= 0) { p.repostedBy.splice(idx, 1); p.reposted = false; }
      else { p.repostedBy.push(uid); p.reposted = true; }
      const newN = p.repostedBy.length;
      p.reposts = newN;
      saveState(); if (typeof cvSyncPostReactions === 'function') cvSyncPostReactions(p);
      document.querySelectorAll(`[data-repost="${CSS.escape(p.id)}"]`).forEach(btn => {
        btn.classList.toggle('saved', !!p.reposted);
        const ico = btn.querySelector('.cv-act-ico') || btn;
        const cnt = btn.querySelector('[data-cnt]');
        if (typeof cvPulse === 'function') cvPulse(ico, 'cv-anim-spin-tilt', 360);
        if (cnt && oldN !== newN) {
          if (typeof cvRollNumber === 'function') cvRollNumber(cnt, newN, newN > oldN ? 'up' : 'down');
          else cnt.textContent = String(newN);
        }
      });
      toast(p.reposted ? '↻ Reposted live!' : 'Repost removed');
    } })));
  root.querySelectorAll('[data-save-post]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.savePost; const i = state.savedPosts.indexOf(id);
    const nowSaved = i < 0;
    if (nowSaved) state.savedPosts.push(id); else state.savedPosts.splice(i, 1);
    saveState();
    document.querySelectorAll(`[data-save-post="${CSS.escape(id)}"]`).forEach(btn => {
      btn.classList.toggle('saved', nowSaved);
      const ico = btn.querySelector('.cv-act-ico') || btn;
      if (typeof cvPulse === 'function') cvPulse(ico, 'cv-heart-pop', 320);
    });
    toast(nowSaved ? 'Saved post' : 'Removed');
  }));
  root.querySelectorAll('[data-mod-post]').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    const role = state.user?.role;
    if (role !== 'founder' && role !== 'admin') return;
    const isFounder = role === 'founder';
    const p = state.posts.find(x => x.id === b.dataset.modPost); if (!p) return;
    const authorName = p.anon ? 'Anonymous Author' : p.author;
    const logA = act => { if (!Array.isArray(state.auditLog)) state.auditLog = []; state.auditLog.unshift({ time: 'Just now', actor: isFounder ? 'Founder' : state.user.name, action: act }); };

    const banStep3 = () => {
      openModal(`<div class="modal-head"><h3>🚨 Final Ban Check (3/3)</h3><button class="icon-btn" id="clBn3">×</button></div>
        <p style="margin:0 0 14px;font-weight:800;color:#DC2626;">Last chance: permanently ban <strong>${esc(authorName)}</strong> and hide their posts?</p>
        <div class="flex gap-8"><button class="btn btn-surface" id="canBn3" style="flex:1;">Cancel</button><button class="btn btn-danger" id="okBn3" style="flex:1;">Yes, Ban Forever</button></div>`);
      document.getElementById('clBn3').addEventListener('click', closeModal);
      document.getElementById('canBn3').addEventListener('click', closeModal);
      document.getElementById('okBn3').addEventListener('click', () => {
        if (!state.bannedUsers.includes(authorName)) state.bannedUsers.push(authorName);
        if (!Array.isArray(state.banDetails)) state.banDetails = [];
        state.banDetails.unshift({ user: authorName, reason: 'Feed moderation takedown', date: 'Just now', by: 'Founder' });
        if (!p.anon) state.posts = state.posts.filter(x => x.author !== authorName);
        logA('Permanently banned ' + authorName + ' (3/3 confirmed)');
        saveState(); closeModal(); renderAll(); toast(`${authorName} permanently banned`);
      });
    };
    const banStep2 = () => {
      openModal(`<div class="modal-head"><h3>⚠️ Confirm Ban (2/3)</h3><button class="icon-btn" id="clBn2">×</button></div>
        <p style="margin:0 0 14px;font-weight:700;">Are you really sure you want to ban <strong>${esc(authorName)}</strong>? This blocks their account across CampusVault.</p>
        <div class="flex gap-8"><button class="btn btn-surface" id="canBn2" style="flex:1;">Stop</button><button class="btn btn-danger" id="okBn2" style="flex:1;">Yes, I’m sure (2/3)</button></div>`);
      document.getElementById('clBn2').addEventListener('click', closeModal);
      document.getElementById('canBn2').addEventListener('click', closeModal);
      document.getElementById('okBn2').addEventListener('click', banStep3);
    };
    const banStep1 = () => {
      openModal(`<div class="modal-head"><h3>🚫 Ban User? (1/3)</h3><button class="icon-btn" id="clBn1">×</button></div>
        <p class="muted" style="margin:0 0 14px;">Start permanent ban for <strong>${esc(authorName)}</strong>?</p>
        <div class="flex gap-8"><button class="btn btn-surface" id="canBn1" style="flex:1;">Cancel</button><button class="btn btn-danger" id="okBn1" style="flex:1;">Continue (1/3)</button></div>`);
      document.getElementById('clBn1').addEventListener('click', closeModal);
      document.getElementById('canBn1').addEventListener('click', closeModal);
      document.getElementById('okBn1').addEventListener('click', banStep2);
    };

    openModal(`<div class="modal-head"><h3>${isFounder ? '👑 Founder Post Actions' : '🛡️ Admin Post Actions'}</h3><button class="icon-btn" id="clMp">×</button></div>
      <div class="card-flat mb-12" style="background:var(--soft);font-size:13px;"><strong>${esc(authorName)}</strong>: ${esc(p.text.slice(0,90))}</div>
      <div class="stack" style="gap:8px;">
        <button class="btn btn-danger" id="mpRemove">🗑 Remove Post</button>
        ${!p.anon ? `<button class="btn btn-surface" id="mpMute">⏱ Mute ${esc(authorName)} (24h)</button>` : ''}
        ${isFounder && !p.anon ? `<button class="btn btn-dark" id="mpBan">🚫 Ban ${esc(authorName)} Permanently</button>` : ''}
      </div>`);
    document.getElementById('clMp').addEventListener('click', closeModal);
    document.getElementById('mpRemove').addEventListener('click', () => {
      state.posts = state.posts.filter(x => x.id !== p.id);
      logA('Removed post by ' + authorName);
      saveState(); closeModal(); renderAll(); toast('Post removed');
    });
    const mm = document.getElementById('mpMute');
    if (mm) mm.addEventListener('click', () => {
      if (!state.mutedUsers.includes(authorName)) state.mutedUsers.push(authorName);
      logA('Muted ' + authorName + ' for 24h');
      saveState(); closeModal(); toast(`${authorName} muted 24h`);
    });
    const mb = document.getElementById('mpBan');
    if (mb) mb.addEventListener('click', banStep1);
  }));
  root.querySelectorAll('[data-edit-post]').forEach(b => b.addEventListener('click', () => {
    const p = state.posts.find(x => x.id === b.dataset.editPost); if (!p) return;
    openModal(`<div class="modal-head"><h3>✎ Edit Post</h3><button class="icon-btn" id="clEp">×</button></div>
      <form id="epF" class="stack">
        <textarea class="textarea" id="epTxt" required>${esc(p.text)}</textarea>
        <input class="input" id="epTags" value="${esc((p.tags||[]).map(t=>'#'+t).join(' '))}" placeholder="Hashtags (e.g. #Analyse1)">
        <div class="flex gap-8"><button type="button" class="btn btn-surface" id="canEp" style="flex:1;">Cancel</button><button class="btn btn-accent" type="submit" style="flex:1;">Save Changes</button></div>
      </form>`);
    document.getElementById('clEp').addEventListener('click', closeModal);
    document.getElementById('canEp').addEventListener('click', closeModal);
    document.getElementById('epF').addEventListener('submit', e => {
      e.preventDefault();
      p.text = document.getElementById('epTxt').value.trim();
      const rt = document.getElementById('epTags').value.trim();
      p.tags = rt ? rt.split(/[\s,]+/).filter(Boolean).map(t => t.replace(/^#/, '')).slice(0, 5) : [];
      if (!String(p.time || '').includes('(edited)')) p.time = (p.time || 'Just now') + ' (edited)';
      saveState(); closeModal(); renderAll(); toast('Post updated!');
    });
  }));
  root.querySelectorAll('[data-del-post]').forEach(b => b.addEventListener('click', () => {
    const pid = b.dataset.delPost;
    const askStep2 = () => {
      openModal(`<div class="modal-head"><h3>⚠️ Final Check (2/2)</h3><button class="icon-btn" id="clDp2">×</button></div>
        <p style="margin:0 0 14px;font-weight:700;">Are you 100% sure you want to permanently delete this post? This cannot be undone.</p>
        <div class="flex gap-8"><button class="btn btn-surface" id="canDp2" style="flex:1;">Keep Post</button><button class="btn btn-danger" id="okDp2" style="flex:1;">Yes, Delete Forever</button></div>`);
      document.getElementById('clDp2').addEventListener('click', closeModal);
      document.getElementById('canDp2').addEventListener('click', closeModal);
      document.getElementById('okDp2').addEventListener('click', () => { state.posts = state.posts.filter(p => p.id !== pid); saveState(); if (typeof cvDeletePostOnline === 'function' && !state.user?.isLocalTest && !String(pid || '').startsWith('test-')) cvDeletePostOnline(pid); closeModal(); renderAll(); toast('Post permanently deleted'); });
    };
    openModal(`<div class="modal-head"><h3>Delete Post? (1/2)</h3><button class="icon-btn" id="clDp1">×</button></div>
      <p class="muted" style="margin:0 0 14px;">Are you sure you want to delete this post from Campus Feed?</p>
      <div class="flex gap-8"><button class="btn btn-surface" id="canDp1" style="flex:1;">Cancel</button><button class="btn btn-danger" id="okDp1" style="flex:1;">Yes, continue</button></div>`);
    document.getElementById('clDp1').addEventListener('click', closeModal);
    document.getElementById('canDp1').addEventListener('click', closeModal);
    document.getElementById('okDp1').addEventListener('click', askStep2);
  }));
  root.querySelectorAll('[data-vo]').forEach(b => b.addEventListener('click', () => { const p = state.posts.find(x => x.id === b.dataset.vp); if (!p||!p.poll) return; if (p.pickedPoll) { const old = p.poll.find(o=>o.id===p.pickedPoll); if (old) old.votes--; } p.pickedPoll = b.dataset.vo; const nw = p.poll.find(o=>o.id===p.pickedPoll); if (nw) nw.votes++; saveState(); renderFeed(); toast('Vote counted'); }));
  root.querySelectorAll('[data-follow]').forEach(b => b.addEventListener('click', () => requireAuth(async () => {
    const nm = String(b.dataset.follow || '').trim();
    if (!nm) return;
    if (state.user?.name && nm.toLowerCase() === state.user.name.trim().toLowerCase()) { toast('You cannot follow yourself.'); return; }
    const i = state.following.findIndex(x => String(x || '').trim().toLowerCase() === nm.toLowerCase());
    const nowF = i < 0;
    if (nowF) state.following.push(nm); else state.following.splice(i, 1);
    saveState();
    // Immediate smooth in-place transition on every Follow button for this person
    const applyFollowUi = (following) => {
      document.querySelectorAll('[data-follow]').forEach(btn => {
        if (String(btn.dataset.follow || '').trim().toLowerCase() !== nm.toLowerCase()) return;
        btn.classList.toggle('btn-dark', following);
        btn.classList.toggle('btn-surface', !following);
        btn.textContent = following ? 'Following' : 'Follow';
        if (typeof cvPulse === 'function') cvPulse(btn, 'cv-anim-confirm', 340);
      });
    };
    applyFollowUi(nowF);
    // Roll public profile follower counter if visible
    const folNum = document.querySelector('#peerFolCnt, [data-fol-count]');
    if (folNum) {
      const cur = parseInt(folNum.textContent, 10);
      if (!isNaN(cur)) {
        const next = Math.max(0, cur + (nowF ? 1 : -1));
        if (typeof cvRollNumber === 'function') cvRollNumber(folNum, next, nowF ? 'up' : 'down');
        else folNum.textContent = String(next);
      }
    }
    b.disabled = true;
    if (typeof cvToggleFollowOnline === 'function' && !state.user?.isLocalTest) {
      const res = await cvToggleFollowOnline(nm, nowF);
      if (res && res.ok === false) {
        if (nowF) state.following = state.following.filter(x => String(x || '').trim().toLowerCase() !== nm.toLowerCase());
        else state.following.push(nm);
        saveState();
        applyFollowUi(!nowF);
        b.disabled = false;
        toast('Follow failed: ' + (res.error || 'Try again'));
        return;
      }
    }
    b.disabled = false;
    toast(nowF ? `Following ${nm}!` : `Unfollowed ${nm}`);
  })));
  root.querySelectorAll('[data-open-cm]').forEach(b => b.addEventListener('click', () => openCommentsDrawer(b.dataset.openCm)));
  root.querySelectorAll('[data-view-profile]').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    openPeerProfile(b.dataset.viewProfile, b.dataset.viewMaj || 'ST');
  }));
  root.querySelectorAll('[data-dm-name]').forEach(b => b.addEventListener('click', () => requireAuth(() => {
    let c = state.dms.find(x => x.name === b.dataset.dmName);
    if (!c) { c = { id: 'd'+Date.now(), name: b.dataset.dmName, major: b.dataset.dmMaj, isGroup: false, request: false, archived: false, muted: false, online: true, unread: 0, msgs: [] }; state.dms.unshift(c); }
    c.unread = 0; state.dmTab = 'chats'; state.activeDm = c.id; nav('messages');
  })));
  root.querySelectorAll('[data-report]').forEach(b => b.addEventListener('click', () => {
    openModal(`<div class="modal-head"><h3>Report Content</h3><button type="button" class="icon-btn" id="clRp" aria-label="Close">×</button></div>
      <form id="rpF" class="stack">
        <select class="select"><option>Spam</option><option>Harassment</option><option>Wrong / Broken File</option><option>Cheating / Leaked live exam</option></select>
        <textarea class="textarea" placeholder="Optional note..."></textarea>
        <div class="flex gap-8">
          <button type="button" class="btn btn-surface" id="cancelRp" style="flex:1;">Cancel</button>
          <button class="btn btn-danger" type="submit" style="flex:1;">Submit Report</button>
        </div>
      </form>`);
    const cr = document.getElementById('clRp'); if (cr) cr.addEventListener('click', closeModal);
    const cn = document.getElementById('cancelRp'); if (cn) cn.addEventListener('click', closeModal);
    const rf = document.getElementById('rpF'); if (rf) rf.addEventListener('submit', e => { e.preventDefault(); if (!Array.isArray(state.reportsQueue)) state.reportsQueue = []; state.reportsQueue.unshift({ id: 'rp' + Date.now(), target: b.dataset.report, reason: rf.querySelector('select').value, reporter: state.user?.name || 'Guest', status: 'Open' }); saveState(); closeModal(); renderSettings(); toast('Report saved on this device'); });
  }));
}
