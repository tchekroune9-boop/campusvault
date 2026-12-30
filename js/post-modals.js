/* CampusVault: post-modals.js */
/* CampusVault: post-modals.js */
function openCreatePostModal() {
  const isFounder = state.user?.role === 'founder';
  const COOLDOWN_MS = 3 * 3600 * 1000;
  const elapsed = Date.now() - Number(state.lastPostAt || 0);
  const remaining = isFounder ? 0 : Math.max(0, COOLDOWN_MS - elapsed);
  const fmtWait = ms => { const m = Math.ceil(ms / 60000); const h = Math.floor(m / 60); const rm = m % 60; return h > 0 ? `${h}h ${rm}m` : `${rm}m`; };
  let anon = false, dmsOff = false, hideLikes = false, photoImg = '', pdfName = '';
  const cooldownBanner = isFounder
    ? `<div class="card-flat" style="background:linear-gradient(135deg,rgba(245,208,97,.18),transparent);border:1.5px solid #D4A017;font-size:12px;font-weight:800;margin-bottom:8px;">👑 Founder Pass — post anytime with no cooldown</div>`
    : remaining > 0
      ? `<div class="card-flat" style="background:var(--amber-soft);border:1.5px solid #D97706;font-size:12px;font-weight:800;margin-bottom:8px;">⏳ Rate limit active: next post available in ${fmtWait(remaining)} (max 1 post every 3h)</div>`
      : `<div class="subtle" style="font-size:11.5px;margin-bottom:8px;">Max 1 post every 3 hours · Earn <strong>+3 XP</strong> per post</div>`;
  openModal(`<div class="modal-head"><h3>Publish Post</h3><button class="icon-btn" id="clNp">×</button></div>${cooldownBanner}
    <form id="npF" class="stack">
      <div class="grid-2"><select class="select" id="npCat"><option value="note">Text / Study Tip</option><option value="question">Question</option><option value="resource">Resource Share</option><option value="announcement">Announcement</option></select><select class="select" id="npMaj">${Object.values(MAJORS).map(x=>`<option value="${x.code}" ${x.code===state.major?'selected':''}>${x.code}</option>`).join('')}</select></div>
      <textarea class="textarea" id="npTxt" required placeholder="Share notes, study tips, or campus updates..."></textarea>
      <div class="flex gap-8 wrap items-center">
        <label class="btn btn-surface btn-sm" style="cursor:pointer;">📷 Add Photo<input type="file" id="npPhoto" accept="image/*" hidden></label>
        <label class="btn btn-surface btn-sm" style="cursor:pointer;">📄 Attach PDF<input type="file" id="npPdf" accept="application/pdf" hidden></label>
        <span class="subtle" id="npAttachInfo"></span>
      </div>
      <input class="input" id="npTags" placeholder="Hashtags (e.g. #Analyse1 #ST_L1 #ExamPrep)">
      <div class="card-flat stack" style="gap:8px;background:var(--soft);">
        <strong style="font-size:12.5px;">Privacy & Interaction Settings</strong>
        <button type="button" class="switch-row" id="npDmOff"><div><strong>Remove Message Button</strong><div class="subtle">Turn off DMs from this post.</div></div><span class="switch" id="npDmSw"></span></button>
        <button type="button" class="switch-row" id="npHideLikes"><div><strong>Hide Like Count</strong><div class="subtle">Others won't see total likes.</div></div><span class="switch" id="npHlSw"></span></button>
        <button type="button" class="switch-row" id="npAnon"><div><strong>Post Anonymously</strong><div class="subtle">Hide name & avatar (DMs auto-off).</div></div><span class="switch" id="npSw"></span></button>
      </div>
      <button class="btn btn-accent" type="submit" ${(!isFounder && remaining > 0) ? "disabled" : ""}>${(!isFounder && remaining > 0) ? "⏳ Wait " + fmtWait(remaining) : "Publish Now"}</button>
    </form>`);
  document.getElementById('clNp').addEventListener('click', closeModal);
  document.getElementById('npDmOff').addEventListener('click', () => { dmsOff = !dmsOff; document.getElementById('npDmSw').classList.toggle('on', dmsOff); });
  document.getElementById('npHideLikes').addEventListener('click', () => { hideLikes = !hideLikes; document.getElementById('npHlSw').classList.toggle('on', hideLikes); });
  document.getElementById('npAnon').addEventListener('click', () => {
    anon = !anon;
    document.getElementById('npSw').classList.toggle('on', anon);
    if (anon) { dmsOff = true; document.getElementById('npDmSw').classList.add('on'); }
  });
  document.getElementById('npPhoto').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { photoImg = r.result; document.getElementById('npAttachInfo').textContent = 'Photo: ' + f.name; }; r.readAsDataURL(f);
  });
  document.getElementById('npPdf').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    pdfName = f.name; document.getElementById('npAttachInfo').textContent = (photoImg ? 'Photo + ' : '') + 'PDF: ' + f.name;
  });
  document.getElementById('npF').addEventListener('submit', async e => {
    e.preventDefault();
    if (!isFounder && (Date.now() - Number(state.lastPostAt || 0)) < COOLDOWN_MS) {
      toast(`⏳ Wait ${fmtWait(COOLDOWN_MS - (Date.now() - Number(state.lastPostAt || 0)))} before posting again (1 post / 3h).`);
      return;
    }
    const rawTags = document.getElementById('npTags').value.trim();
    const tags = rawTags ? rawTags.split(/[\s,]+/).filter(Boolean).map(t => t.replace(/^#/, '')).slice(0, 5) : [];
    const postPayload = {
      id: 'p' + Date.now(),
      author: anon ? 'Anonymous Student' : state.user.name,
      authorRole: anon ? null : (state.user.role || 'student'),
      major: document.getElementById('npMaj').value,
      anon, dmsOff, hideLikes, photoImg, pdfName, tags,
      cat: document.getElementById('npCat').value,
      time: 'Just now',
      text: document.getElementById('npTxt').value.trim(),
      reactions: { '❤️': 0, '🔥': 0, '💡': 0 }, myReaction: null, reposts: 0, reposted: false, comments: []
    };
    const submitBtn = e.target.querySelector('button[type="submit"]');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '⏳ Uploading to CampusVault...'; }
    if (sb && state.user?.id) {
      let photoToSave = postPayload.photoImg || '';
      if (photoToSave && photoToSave.length > 200000 && typeof cvCompressDataUrl === 'function') {
        photoToSave = await cvCompressDataUrl(photoToSave, 900, 900, 0.78);
      }
      const { error } = await sb.from('cv_posts').insert({
        id: postPayload.id,
        author_id: state.user.id,
        author_name: anon ? 'Anonymous Student' : state.user.name,
        author_role: anon ? 'student' : (state.user.role || 'student'),
        author_avatar: (!anon && state.profile?.avatarImg && state.profile.avatarImg.length < 300000) ? state.profile.avatarImg : null,
        major: postPayload.major,
        cat: postPayload.cat,
        text: postPayload.text,
        tags: postPayload.tags,
        anon: postPayload.anon,
        dms_off: postPayload.dmsOff,
        hide_likes: postPayload.hideLikes,
        pdf_name: postPayload.pdfName || null,
        photo_img: (photoToSave && photoToSave.length < 400000) ? photoToSave : null,
        reactions: postPayload.reactions,
        reposts: 0
      });
      if (error) {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Publish Now'; }
        toast('Upload failed: ' + error.message + ' — try again');
        return;
      }
    }
    state.lastPostAt = Date.now();
    const boostMult = 1 + (Math.min(4, Number((state.shopCounts || {}).xp_booster || 0)) * 0.25);
    const earned = Math.round(3 * boostMult);
    state.myScore = Number(state.myScore || 0) + earned;
    saveState();
    if (typeof cvLoadPosts === 'function') await cvLoadPosts();
    else state.posts.unshift(postPayload);
    closeModal(); nav('feed'); toast(`✓ Published live for everyone! +${earned} XP`);
  });
}

function openCreateStoryModal() {
  const bgs = [
    'linear-gradient(135deg,#2563EB,#1E3A8A)',
    'linear-gradient(135deg,#7C3AED,#4C1D95)',
    'linear-gradient(135deg,#16A34A,#14532D)',
    'linear-gradient(135deg,#D97706,#92400E)',
    'linear-gradient(135deg,#E11D48,#881337)'
  ];
  const stickers = [state.major + ' · Amphi A', 'Library Table 4', 'Exam Prep Mode', 'Need Study Buddy', ''];
  let pickedBg = bgs[0], pickedImg = '', pickedSticker = stickers[0], pickedAud = 'All L1 Campus', allowReplies = true;

  const renderStoryModal = () => {
    const cap = (document.getElementById('stTextInp')?.value) ?? 'Analyse 1 cramming session! Drop your questions below.';
    openModal(`<div class="modal-head"><h3>Create Campus Story · 24h</h3><button class="icon-btn" id="clStCr">×</button></div>
      <div class="story-create-grid">
        <div class="story-preview-frame" id="stPrevBox" style="background:${pickedImg ? `url('${pickedImg}') center/cover` : pickedBg};">
          <div class="flex items-center justify-between">
            <span class="sticker" style="background:rgba(255,255,255,0.92);color:#1A1816;font-size:10px;">${esc((state.user?.name || state.profile.name).slice(0,12))} · ${state.major}</span>
            <span class="sticker st-amber" style="font-size:10px;">24h</span>
          </div>
          <div class="stack" style="gap:8px;">
            ${pickedSticker ? `<span class="story-sticker-pill">${esc(pickedSticker)}</span>` : ''}
            <div class="story-caption-bubble" id="stPrevText">${esc(cap || 'Your story caption...')}</div>
          </div>
          <div class="subtle" style="color:rgba(255,255,255,0.9);text-align:center;font-size:11px;">${esc(pickedAud)} · ${allowReplies ? 'Replies On' : 'Replies Off'}</div>
        </div>
        <div class="stack" style="gap:12px;">
          <div class="card-flat stack" style="gap:8px;">
            <strong style="font-size:13px;">Story Content & Stickers</strong>
            <div class="flex gap-8 wrap items-center">
              <label class="btn btn-surface btn-sm" style="cursor:pointer;">📷 Photo / GIF<input type="file" id="stImgFile" accept="image/*" hidden></label>
              ${pickedImg ? `<button type="button" class="btn btn-surface btn-sm" id="stClrImg">Remove photo</button>` : ''}
              <div class="flex gap-6">${bgs.map(bg => `<button type="button" class="story-swatch ${!pickedImg && pickedBg===bg ? 'picked' : ''}" data-stbg="${bg}" style="background:${bg};"></button>`).join('')}</div>
            </div>
            <input class="input" id="stTextInp" value="${esc(cap)}" placeholder="Story text overlay...">
            <div class="pill-row">${stickers.map(st => `<button type="button" class="chip ${pickedSticker===st?'active':''}" data-ststk="${esc(st)}">${st ? esc(st) : 'No sticker'}</button>`).join('')}</div>
          </div>
          <div class="card-flat stack" style="gap:8px;">
            <strong style="font-size:13px;">Who Can See & Reply</strong>
            <div class="pill-row">${['All L1 Campus', state.major + ' Major Only', 'Close Friends'].map(a => `<button type="button" class="chip ${pickedAud===a?'active':''}" data-staud="${esc(a)}">${esc(a)}</button>`).join('')}</div>
            <button type="button" class="switch-row" id="stRepBtn"><div><strong>Allow Story Replies</strong><div class="subtle">Let peers reply directly to your DMs.</div></div><span class="switch ${allowReplies?'on':''}" id="stRepSw"></span></button>
          </div>
          <button type="button" class="btn btn-accent" id="stShareBtn">Share to Stories (24h)</button>
        </div>
      </div>`);
    document.getElementById('clStCr').addEventListener('click', closeModal);
    document.getElementById('stTextInp').addEventListener('input', e => {
      const pt = document.getElementById('stPrevText'); if (pt) pt.textContent = e.target.value || 'Your story caption...';
    });
    document.getElementById('stImgFile').addEventListener('change', e => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader(); rd.onload = () => { pickedImg = rd.result; renderStoryModal(); }; rd.readAsDataURL(f);
    });
    const clr = document.getElementById('stClrImg'); if (clr) clr.addEventListener('click', () => { pickedImg = ''; renderStoryModal(); });
    document.querySelectorAll('[data-stbg]').forEach(b => b.addEventListener('click', () => { pickedImg = ''; pickedBg = b.dataset.stbg; renderStoryModal(); }));
    document.querySelectorAll('[data-ststk]').forEach(b => b.addEventListener('click', () => { pickedSticker = b.dataset.ststk; renderStoryModal(); }));
    document.querySelectorAll('[data-staud]').forEach(b => b.addEventListener('click', () => { pickedAud = b.dataset.staud; renderStoryModal(); }));
    document.getElementById('stRepBtn').addEventListener('click', () => { allowReplies = !allowReplies; renderStoryModal(); });
    document.getElementById('stShareBtn').addEventListener('click', async () => {
      const btn = document.getElementById('stShareBtn');
      const txt = document.getElementById('stTextInp').value.trim();
      const nm = state.user?.name || state.profile.name;
      if (!Array.isArray(state.stories)) state.stories = structuredClone(DEFAULT_STORIES);
      const stObj = {
        id: 's' + Date.now(), name: nm.split(' ')[0], init: nm.slice(0,2).toUpperCase(),
        major: state.major, time: 'Just now', text: txt || 'New campus story!',
        sticker: pickedSticker, audience: pickedAud, allowReplies,
        bg: pickedBg, img: pickedImg, seen: false
      };
      if (btn) { btn.disabled = true; btn.textContent = '⏳ Uploading Story...'; }
      if (sb && state.user?.id) {
        let imgToSave = pickedImg || '';
        if (imgToSave && imgToSave.length > 150000 && typeof cvCompressDataUrl === 'function') {
          imgToSave = await cvCompressDataUrl(imgToSave, 720, 1280, 0.78);
        }
        const { error } = await sb.from('cv_stories').insert({
          id: stObj.id, author_id: state.user.id, name: stObj.name, init: stObj.init,
          major: stObj.major, text: stObj.text, sticker: stObj.sticker || '',
          audience: stObj.audience, allow_replies: !!stObj.allowReplies,
          bg: stObj.bg || '', img: (imgToSave && imgToSave.length < 450000) ? imgToSave : null
        });
        if (error) {
          if (btn) { btn.disabled = false; btn.textContent = 'Share to Stories (24h)'; }
          toast('Story upload failed: ' + error.message);
          return;
        }
        if (typeof cvLoadStories === 'function') await cvLoadStories();
      } else {
        state.stories.unshift(stObj);
      }
      saveState(); closeModal(); renderFeed(); toast('✓ Story live for everyone (24h)!');
    });
  };
  renderStoryModal();
}

function openStoryViewer(sid) {
  if (!Array.isArray(state.stories)) state.stories = [];
  const target = state.stories.find(x => x.id === sid);
  if (!target) return;
  const ownerKey = String(target.name || '').trim().toLowerCase();
  const groupStories = state.stories.filter(x => String(x.name || '').trim().toLowerCase() === ownerKey);
  const idx = Math.max(0, groupStories.findIndex(x => x.id === sid));
  const s = groupStories[idx]; if (!s) return;
  s.seen = true; saveState(); renderFeed();
  openModal(`
    <div class="story-preview-frame" style="aspect-ratio:auto;min-height:390px;background:${s.img ? `url('${s.img}') center/cover` : (s.bg || `linear-gradient(135deg,${mj(s.major).color},#1A1816)`)};">
      <div>
        <div class="story-prog-row">${groupStories.map((st, i) => `<div class="story-prog-bar ${i <= idx ? 'done' : ''}"><span></span></div>`).join('')}</div>
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-8">
            <span class="avatar" style="width:30px;height:30px;font-size:11px;background:${mj(s.major).color};border-color:#fff;">${esc(s.init)}</span>
            <div><strong style="font-size:13.5px;">${esc(s.name)} · ${s.major}</strong><div style="font-size:11px;opacity:.85;">${esc(s.time)} · ${esc(s.audience || 'All L1 Campus')}</div></div>
          </div>
          <button type="button" class="icon-btn" id="clStV" style="width:30px;height:30px;">×</button>
        </div>
      </div>
      <div class="stack" style="gap:10px;margin:24px 0;">
        ${s.sticker ? `<span class="story-sticker-pill">${esc(s.sticker)}</span>` : ''}
        <div class="story-caption-bubble">${esc(s.text)}</div>
      </div>
      <div class="stack" style="gap:8px;">
        <div class="flex items-center justify-between gap-8">
          <button type="button" class="btn btn-surface btn-sm" id="stPrev" ${idx === 0 ? 'disabled' : ''}>‹ Prev</button>
          <div class="flex gap-6">
            <button type="button" class="btn btn-surface btn-sm" data-streact="❤️">❤️</button>
            <button type="button" class="btn btn-surface btn-sm" data-streact="🔥">🔥</button>
            <button type="button" class="btn btn-surface btn-sm" data-streact="💡">💡</button>
          </div>
          <button type="button" class="btn btn-surface btn-sm" id="stNext" ${idx >= groupStories.length - 1 ? 'disabled' : ''}>Next ›</button>
        </div>
        ${s.allowReplies !== false ? `<form id="stReplyF" class="flex gap-6"><input class="input" id="stReplyInp" placeholder="Reply to ${esc(s.name)}'s story..." style="background:rgba(255,255,255,0.95);color:#1A1816;"><button class="btn btn-accent btn-sm" type="submit">Send</button></form>` : `<div style="text-align:center;font-size:11.5px;opacity:.85;">Replies turned off for this story</div>`}
      </div>
    </div>`);
  document.getElementById('clStV').addEventListener('click', closeModal);
  const pv = document.getElementById('stPrev'); if (pv) pv.addEventListener('click', () => { if (idx > 0) openStoryViewer(groupStories[idx - 1].id); });
  const nx = document.getElementById('stNext'); if (nx) nx.addEventListener('click', () => { if (idx < state.stories.length - 1) openStoryViewer(groupStories[idx + 1].id); });
  document.querySelectorAll('[data-streact]').forEach(b => b.addEventListener('click', () => toast(`Reacted ${b.dataset.streact} to ${s.name}'s story!`)));
  const rf = document.getElementById('stReplyF');
  if (rf) rf.addEventListener('submit', e => {
    e.preventDefault();
    requireAuth(() => {
      const val = document.getElementById('stReplyInp').value.trim(); if (!val) return;
      let conv = state.dms.find(d => d.name.startsWith(s.name));
      if (!conv) {
        conv = { id: 'd' + Date.now(), name: s.name, major: s.major, isGroup: false, request: false, archived: false, muted: false, online: true, unread: 0, msgs: [] };
        state.dms.unshift(conv);
      }
      conv.msgs.push({ id: 'm' + Date.now(), from: 'me', text: val, time: 'Now', seen: true, replyTo: 'Story: ' + s.text.slice(0, 34) });
      saveState(); closeModal(); toast(`Sent reply to ${s.name}'s DM!`);
    });
  });
}

function openSendDmPhotoModal(active) {
  let mode = 'normal', imgData = '';
  const sampleSvg = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><rect width="640" height="400" fill="%23FEF3C7"/><rect x="28" y="28" width="584" height="344" rx="18" fill="%23FFFFFF" stroke="%231A1816" stroke-width="5"/><text x="58" y="120" font-family="system-ui,sans-serif" font-size="30" font-weight="900" fill="%231A1816">Study Desk Snapshot</text><text x="58" y="185" font-family="system-ui,sans-serif" font-size="22" font-weight="700" fill="%23D97706">Library Table 4 · Ready for TD!</text></svg>';
  const renderM = () => {
    openModal(`<div class="modal-head"><h3>📷 Send Photo to ${esc(active.name)}</h3><button class="icon-btn" id="clDmPh">×</button></div>
      <div class="stack">
        <div class="flex gap-8 wrap">
          <label class="btn btn-surface btn-sm" style="cursor:pointer;">Choose Image<input type="file" id="dmPhFile" accept="image/*" hidden></label>
          <button type="button" class="btn btn-surface btn-sm" id="dmPhSample">Use Sample Snapshot</button>
        </div>
        ${imgData ? `<img class="post-media-img" src="${imgData}" alt="Preview" style="max-height:190px;">` : `<div class="card-flat subtle" style="text-align:center;padding:24px;">Pick a photo from your device or use the sample snapshot.</div>`}
        <div>
          <strong style="font-size:12.5px;display:block;margin-bottom:6px;">View Mode</strong>
          <div class="pill-row">
            <button type="button" class="chip ${mode==='normal'?'active':''}" data-phm="normal">🖼️ Normal Photo</button>
            <button type="button" class="chip ${mode==='once'?'active':''}" data-phm="once">1× View Once</button>
            <button type="button" class="chip ${mode==='twice'?'active':''}" data-phm="twice">2× View Twice</button>
          </div>
        </div>
        <input class="input" id="dmPhCap" placeholder="Optional caption...">
        <button type="button" class="btn btn-accent" id="dmPhSend">Send Photo</button>
      </div>`);
    document.getElementById('clDmPh').addEventListener('click', closeModal);
    document.getElementById('dmPhSample').addEventListener('click', () => { imgData = sampleSvg; renderM(); });
    document.getElementById('dmPhFile').addEventListener('change', e => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader(); rd.onload = () => { imgData = rd.result; renderM(); }; rd.readAsDataURL(f);
    });
    document.querySelectorAll('[data-phm]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.phm; renderM(); }));
    document.getElementById('dmPhSend').addEventListener('click', () => {
      const finalImg = imgData || sampleSvg;
      const cap = document.getElementById('dmPhCap').value.trim();
      const maxV = mode === 'twice' ? 2 : (mode === 'once' ? 1 : 0);
      active.msgs.push({
        id: 'm' + Date.now(), from: 'me', text: cap, time: 'Now', seen: true,
        mediaType: 'photo', viewMode: mode, viewsLeft: maxV, maxViews: maxV, imgData: finalImg
      });
      saveState(); closeModal(); renderMessages();
      toast(mode === 'normal' ? 'Photo sent!' : `Sent ${maxV}× disappearing photo!`);
    });
  };
  renderM();
}

function openDmPhotoViewer(msg, active) {
  if (msg.viewMode === 'once' || msg.viewMode === 'twice') {
    const left = typeof msg.viewsLeft === 'number' ? msg.viewsLeft : (msg.viewMode === 'twice' ? 2 : 1);
    if (left <= 0) { toast('This photo has already expired'); return; }
    const remaining = left - 1;
    msg.viewsLeft = remaining;
    saveState();
    openModal(`<div class="modal-head"><h3>${msg.maxViews === 1 ? '1× View-Once Photo' : '2× View-Twice Photo'}</h3><button class="icon-btn" id="clPvPh">×</button></div>
      <img class="post-media-img" src="${msg.imgData}" alt="Disappearing photo" style="max-height:360px;margin-top:0;">
      <div class="card-flat mt-12" style="background:var(--amber-soft);text-align:center;font-weight:800;font-size:13px;">
        ${remaining > 0 ? `${remaining} view remaining before this photo locks.` : 'Final view — this photo is now locked & expired.'}
      </div>`);
    document.getElementById('clPvPh').addEventListener('click', () => { closeModal(); renderMessages(); });
    renderMessages();
  } else {
    openModal(`<div class="modal-head"><h3>Photo</h3><button class="icon-btn" id="clPvPh">×</button></div>
      <img class="post-media-img" src="${msg.imgData}" alt="Shared photo" style="max-height:420px;margin-top:0;">`);
    document.getElementById('clPvPh').addEventListener('click', closeModal);
  }
}

function openVoiceNoteModal(active) {
  if (!active) return;
  let sec = 0, iv = null, recorder = null, stream = null, chunks = [], audioBlob = null, previewUrl = null;
  let isRecording = false, sending = false;
  openModal(`<div class="modal-head"><h3>🎤 Voice Note (up to 60s)</h3><button class="icon-btn" id="clVc">×</button></div>
    <div class="card-flat" style="text-align:center;padding:22px;background:var(--amber-soft);">
      <div style="font-size:32px;font-weight:950;" id="vcTimer">0:00</div>
      <div class="subtle" id="vcStatus">Tap Record to allow your microphone and speak.</div>
      <div id="vcPreviewWrap" style="margin-top:12px;display:none;">
        <audio id="vcPreview" controls style="width:100%;max-width:320px;height:36px;"></audio>
      </div>
    </div>
    <div class="flex gap-8 mt-12">
      <button type="button" class="btn btn-surface" style="flex:1;" id="vcRecBtn">● Start Recording</button>
      <button type="button" class="btn btn-accent" style="flex:1;" id="vcSendBtn" disabled>Send Voice Note</button>
    </div>`);

  const cleanup = () => {
    if (iv) { clearInterval(iv); iv = null; }
    if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch (e) {} }
    if (stream) { try { stream.getTracks().forEach(t => t.stop()); } catch (e) {} stream = null; }
    if (previewUrl) { try { URL.revokeObjectURL(previewUrl); } catch (e) {} previewUrl = null; }
    isRecording = false;
  };
  const fmtSec = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const setStatus = txt => { const el = document.getElementById('vcStatus'); if (el) el.textContent = txt; };

  const stopRecording = () => {
    if (iv) { clearInterval(iv); iv = null; }
    if (recorder && recorder.state !== 'inactive') {
      try { recorder.stop(); } catch (e) {}
    }
    if (stream) { try { stream.getTracks().forEach(t => t.stop()); } catch (e) {} stream = null; }
    isRecording = false;
    const rb = document.getElementById('vcRecBtn');
    if (rb) rb.textContent = '↻ Record Again';
  };

  document.getElementById('clVc').addEventListener('click', () => { cleanup(); closeModal(); });

  document.getElementById('vcRecBtn').addEventListener('click', async e => {
    if (isRecording) { stopRecording(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      setStatus('Your browser does not support voice recording.');
      toast('Voice recording is not supported on this browser.');
      return;
    }
    try {
      audioBlob = null; chunks = []; sec = 0;
      const pw = document.getElementById('vcPreviewWrap'); if (pw) pw.style.display = 'none';
      const sbBtn = document.getElementById('vcSendBtn'); if (sbBtn) sbBtn.disabled = true;
      const tEl = document.getElementById('vcTimer'); if (tEl) tEl.textContent = '0:00';
      setStatus('Requesting microphone permission...');
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const mimeOpts = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
      const chosenMime = mimeOpts.find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
      recorder = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);
      recorder.ondataavailable = ev => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
      recorder.onstop = () => {
        if (!chunks.length) { setStatus('No audio captured. Try again.'); return; }
        audioBlob = new Blob(chunks, { type: recorder.mimeType || chosenMime || 'audio/webm' });
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = URL.createObjectURL(audioBlob);
        const pa = document.getElementById('vcPreview');
        if (pa) pa.src = previewUrl;
        const wrap = document.getElementById('vcPreviewWrap');
        if (wrap) wrap.style.display = 'block';
        const sendB = document.getElementById('vcSendBtn');
        if (sendB) sendB.disabled = false;
        setStatus(`Recorded ${fmtSec(Math.max(1, sec))} — preview or tap Send!`);
      };
      recorder.start(250);
      isRecording = true;
      e.target.textContent = '■ Stop Recording';
      setStatus('● Recording live...');
      iv = setInterval(() => {
        sec = Math.min(60, sec + 1);
        const elT = document.getElementById('vcTimer');
        if (elT) elT.textContent = fmtSec(sec);
        if (sec >= 60) stopRecording();
      }, 1000);
    } catch (err) {
      setStatus('Microphone blocked — allow mic access in your browser bar.');
      toast('Mic error: ' + (err.message || 'Permission denied'));
    }
  });

  document.getElementById('vcSendBtn').addEventListener('click', async () => {
    if (sending) return;
    if (isRecording) {
      stopRecording();
      await new Promise(r => setTimeout(r, 250));
    }
    if (!audioBlob || audioBlob.size < 100) {
      toast('Record a voice note first!');
      return;
    }
    sending = true;
    const sendBtn = document.getElementById('vcSendBtn');
    if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = 'Sending...'; }
    const dur = fmtSec(Math.max(1, sec));
    const dmId = 'm' + Date.now();
    try {
      const voiceSrc = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read audio'));
        reader.readAsDataURL(audioBlob);
      });
      // Try Supabase Storage bucket dm-media first for tiny payload; fallback to inline data URL
      let finalUrl = voiceSrc;
      if (sb && state.user?.id && typeof CV_BUCKETS === 'object' && CV_BUCKETS.dm) {
        try {
          const ext = (audioBlob.type || '').includes('mp4') ? 'm4a' : ((audioBlob.type || '').includes('ogg') ? 'ogg' : 'webm');
          const path = `${state.user.id}/${dmId}.${ext}`;
          const up = await sb.storage.from(CV_BUCKETS.dm).upload(path, audioBlob, { contentType: audioBlob.type || 'audio/webm', upsert: true });
          if (!up.error) {
            const pub = sb.storage.from(CV_BUCKETS.dm).getPublicUrl(path);
            if (pub?.data?.publicUrl) finalUrl = pub.data.publicUrl;
          }
        } catch (stErr) {}
      }
      const msgObj = { id: dmId, from: 'me', text: '', time: 'Sending...', seen: false, mediaType: 'voice', voiceDur: dur, voiceUrl: finalUrl };
      active.msgs.push(msgObj);
      saveState();
      cleanup();
      closeModal();
      renderMessages();

      if (sb && state.user?.id && !active.isGroup) {
        const tk = [state.user.name, active.name].map(x => String(x || '').trim().toLowerCase()).sort().join('__');
        const peerMeta = (typeof PEER_PROFILES === 'object' && PEER_PROFILES && PEER_PROFILES[active.name]) ? PEER_PROFILES[active.name] : null;
        const payloadText = `[CV_VOICE:${dur}]${finalUrl}`;
        const { error } = await sb.from('cv_messages').insert({
          id: dmId, thread_key: tk, sender_id: state.user.id, receiver_id: (peerMeta && peerMeta.id) ? peerMeta.id : null,
          sender_name: state.user.name, receiver_name: active.name, sender_major: state.major || 'ST', text: payloadText
        });
        if (error) {
          msgObj.time = 'Failed';
          toast('Voice send failed: ' + error.message);
        } else {
          msgObj.time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          msgObj.seen = true;
          toast(`✓ Voice note sent (${dur})`);
        }
        saveState();
        if (state.view === 'messages') renderMessages();
      } else {
        msgObj.time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        msgObj.seen = true;
        saveState();
        toast(`Sent voice note (${dur})!`);
      }
    } catch (e) {
      sending = false;
      if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = 'Send Voice Note'; }
      toast('Could not send voice note: ' + (e.message || 'Error'));
    }
  });
}

function openSendDmPdfModal(active) {
  openModal(`<div class="modal-head"><h3>📄 Send PDF to ${esc(active.name)}</h3><button class="icon-btn" id="clDmPd">×</button></div>
    <div class="stack">
      <div class="subtle">PDFs shared in DMs are <strong>View & Save-only</strong> (no downloads).</div>
      <label class="btn btn-accent" style="cursor:pointer;text-align:center;">Upload PDF from Device<input type="file" id="dmPdFile" accept="application/pdf" hidden></label>
      <strong style="font-size:12.5px;margin-top:4px;">Or pick from Vault</strong>
      <div class="stack" style="gap:6px;max-height:240px;overflow-y:auto;">
        ${state.resources.slice(0, 6).map(r => `<button type="button" class="vault-row" data-pick-pdf="${r.id}"><div><strong style="font-size:13px;">${esc(r.title)}</strong><div class="subtle">${r.major} · ${r.type} · ${r.year}</div></div><span class="sticker st-blue">Send</span></button>`).join('')}
      </div>
    </div>`);
  document.getElementById('clDmPd').addEventListener('click', closeModal);
  document.getElementById('dmPdFile').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const kb = Math.max(1, Math.round(f.size / 1024));
    active.msgs.push({
      id: 'm' + Date.now(), from: 'me', text: '', time: 'Now', seen: true,
      mediaType: 'pdf', pdfName: f.name, pdfSize: kb > 1024 ? (kb/1024).toFixed(1) + ' MB · Save-only' : kb + ' KB · Save-only'
    });
    saveState(); closeModal(); renderMessages(); toast('PDF sent (Save-only)!');
  });
  document.querySelectorAll('[data-pick-pdf]').forEach(b => b.addEventListener('click', () => {
    const r = state.resources.find(x => x.id === b.dataset.pickPdf); if (!r) return;
    active.msgs.push({
      id: 'm' + Date.now(), from: 'me', text: '', time: 'Now', seen: true,
      mediaType: 'pdf', pdfName: r.title + '.pdf', pdfSize: `${r.major} · ${r.type} · Save-only`, resId: r.id
    });
    saveState(); closeModal(); renderMessages(); toast('Vault PDF sent!');
  }));
}

function openUploadModal(presetModId = null) {
  if (state.user?.role !== 'founder' && state.user?.role !== 'admin') {
    toast('Only moderators can upload PDFs to majors.');
    return;
  }
  const m = mj(state.detailMajor || state.major);
  let pdfDataUrl = '', pdfFileName = '';
  openModal(`<div class="modal-head"><h3>+ Upload PDF (Moderator Only)</h3><button class="icon-btn" id="clUp">×</button></div>
    <form id="upF" class="stack">
      <input class="input" id="upTitle" required placeholder="e.g. Analyse 1 Final Exam (2026)">
      <div class="grid-2"><select class="select" id="upType"><option>EXAM</option><option>COURS</option><option>TD</option><option>TP</option><option>SUMMARY</option></select><select class="select" id="upMod">${m.modules.map(x=>`<option value="${x.id}" ${x.id===presetModId?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div>
      <div class="flex gap-8 wrap items-center">
        <label class="btn btn-surface btn-sm" style="cursor:pointer;">📄 Choose PDF File<input type="file" id="upPdfFile" accept="application/pdf" hidden></label>
        <span class="subtle" id="upPdfLbl">Optional — attaches real PDF for in-page viewing</span>
      </div>
      <button class="btn btn-accent" type="submit">Publish PDF to Major</button>
    </form>`);
  document.getElementById('clUp').addEventListener('click', closeModal);
  document.getElementById('upPdfFile').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    pdfFileName = f.name;
    const rd = new FileReader();
    rd.onload = () => { pdfDataUrl = rd.result; document.getElementById('upPdfLbl').textContent = 'Attached: ' + f.name + ' ✓'; };
    rd.readAsDataURL(f);
  });
  document.getElementById('upF').addEventListener('submit', e => {
    e.preventDefault();
    state.resources.unshift({
      id: 'r' + Date.now(), major: m.code, sem: findMod(document.getElementById('upMod').value).mod.sem, modId: document.getElementById('upMod').value,
      type: document.getElementById('upType').value, examType: 'Exam',
      title: document.getElementById('upTitle').value.trim(), year: new Date().getFullYear(),
      hasCorrection: true, rating: 5.0, author: state.user?.name || 'Moderator',
      desc: 'Official uploaded PDF — read directly inside CampusVault.',
      pdfUrl: pdfDataUrl || '', pdfName: pdfFileName || ''
    });
    saveState(); closeModal(); renderAll(); toast('Saved on this device only. To publish for everyone, use the exams folder.');
  });
}

function openResModal(id) {
  const r = state.resources.find(x => x.id === id); if (!r) return; const { mod } = findMod(r.modId);
  const isMod = (state.user?.role === 'founder' || state.user?.role === 'admin');
  const src = r.pdfUrl || '';
  const viewerHtml = src
    ? `<div style="border:1.5px solid var(--border);border-radius:12px;overflow:hidden;margin:12px 0;background:#fff;">
         <iframe src="${esc(src)}#toolbar=${isMod ? '1' : '0'}&navpanes=0" title="${esc(r.title)}" style="width:100%;height:420px;border:0;display:block;"></iframe>
       </div>`
    : `<div class="card-flat" style="background:#FFFDF8;color:#1A1816;border:1.5px solid var(--border);margin:12px 0;padding:18px;text-align:left;max-height:360px;overflow-y:auto;">
         <div class="flex items-center justify-between" style="border-bottom:1.5px solid #E6E0D4;padding-bottom:8px;margin-bottom:10px;">
           <strong style="font-size:13px;">📄 In-Page PDF Reader · ${esc(r.major)} · ${esc(mod.name)}</strong>
           <span class="sticker st-soft" style="font-size:10px;">Page 1 / 1</span>
         </div>
         <h4 style="margin:0 0 6px;font-size:16px;">${esc(r.title)}</h4>
         <p style="margin:0 0 10px;font-size:13px;line-height:1.55;">${esc(r.desc)}</p>
         <div style="background:#F3EFE6;border-radius:8px;padding:12px;font-size:12.5px;color:#4B453C;">
           <strong>Reading directly inside CampusVault</strong> — no external redirects, no leaving the page.${isMod ? ' As a moderator, you can upload real PDF files and download them.' : ' Tap Save below to keep it in your Collections anytime.'}
         </div>
       </div>`;
  openModal(`<div class="modal-head"><h3>${esc(r.title)}</h3><button class="icon-btn" id="clRm">×</button></div>
    <div class="pill-row mb-8"><span class="sticker st-blue">${r.type}</span><span class="sticker st-soft">${r.major} · ${esc(mod.name)}</span><span class="sticker st-soft">${r.year}</span>${r.hasCorrection ? '<span class="sticker st-green">✓ Correction</span>' : ''}</div>
    ${viewerHtml}
    <div class="flex gap-8 wrap">
      <button class="btn btn-accent" id="rmSaveBtn" style="flex:1;">${state.savedRes.includes(r.id) ? 'Saved in Vault ✓' : '🔖 Save to Collections'}</button>
      ${isMod ? (src ? `<a class="btn btn-dark" href="${esc(src)}" download="${esc(r.pdfName || (r.title + '.pdf'))}">⬇ Download PDF</a>` : `<button class="btn btn-dark" id="rmModDlStub">⬇ Download PDF</button>`) : ''}
      <button class="btn btn-surface" data-report="res:${r.id}">Report</button>
    </div>`);
  document.getElementById('clRm').addEventListener('click', closeModal);
  const dlStub = document.getElementById('rmModDlStub');
  if (dlStub) dlStub.addEventListener('click', () => toast('Moderator download works for attached/Supabase PDFs'));
  document.getElementById('rmSaveBtn').addEventListener('click', () => {
    const i = state.savedRes.indexOf(r.id);
    if (i >= 0) { state.savedRes.splice(i, 1); toast('Removed from Saved'); }
    else { state.savedRes.push(r.id); toast('Saved! View it anytime in your Collections'); }
    saveState(); renderAll(); openResModal(id);
  });
}

function openCommentsDrawer(pid, replyToId = null) {
  const p = state.posts.find(x => x.id === pid); if (!p) return;
  const isPostAuthor = !!(state.user && (state.user.name === p.author || state.user.name === state.profile.name && p.author === state.profile.name));
  const isMod = !!(state.user && (state.user.role === 'founder' || state.user.role === 'admin'));
  const canPin = isPostAuthor || isMod;
  const cmEmojis = ['❤️', '🔥', '😂', '👍'];
  const presetGifs = [
    { label: 'STUDYING 🔥', bg: 'linear-gradient(135deg,#2563EB,#7C3AED)' },
    { label: 'GG! 🎉', bg: 'linear-gradient(135deg,#16A34A,#0EA5E9)' },
    { label: 'SAME 😂', bg: 'linear-gradient(135deg,#F59E0B,#E11D48)' },
    { label: 'BIG BRAIN 🧠', bg: 'linear-gradient(135deg,#1A1816,#4B453C)' }
  ];
  const pfpHtml = (name, majorCode) => {
    const isMe = state.user && name === state.user.name && state.profile.avatarImg;
    const col = (MAJORS[majorCode] || MAJORS.ST).color;
    const init = (name || '?').slice(0, 1).toUpperCase();
    if (isMe) return `<img src="${esc(state.profile.avatarImg)}" alt="${esc(name)}" style="width:32px;height:32px;border-radius:50%;object-fit:cover;border:1.5px solid var(--border);flex-shrink:0;">`;
    return `<button type="button" class="avatar" data-view-profile="${esc(name)}" data-view-maj="${esc(majorCode||'ST')}" style="width:32px;height:32px;font-size:12px;background:${col};flex-shrink:0;border:1.5px solid var(--border);cursor:pointer;">${esc(init)}</button>`;
  };
  const renderCommentBody = c => {
    let body = c.text ? `<div style="margin:4px 0;">${esc(c.text)}</div>` : '';
    if (c.voiceDur) {
      body += `<div class="flex items-center gap-8" style="background:var(--soft);border:1.5px solid var(--border);border-radius:999px;padding:6px 10px;margin:6px 0;max-width:220px;"><button type="button" class="icon-btn" style="width:26px;height:26px;font-size:11px;" data-cm-play>▶</button><div style="flex:1;height:6px;border-radius:99px;background:repeating-linear-gradient(90deg,var(--ink) 0 3px,transparent 3px 6px);opacity:.7;"></div><span class="subtle" style="font-weight:800;">${esc(c.voiceDur)}</span></div>`;
    }
    if (c.gifImg) {
      body += `<img src="${esc(c.gifImg)}" alt="GIF comment" style="max-width:220px;border-radius:10px;border:1.5px solid var(--border);margin:6px 0;display:block;">`;
    } else if (c.gifLabel) {
      body += `<div style="display:inline-flex;align-items:center;justify-content:center;padding:14px 18px;border-radius:12px;border:1.5px solid var(--border);background:${esc(c.gifBg || 'var(--amber-soft)')};color:#fff;font-weight:950;font-size:13px;letter-spacing:.04em;margin:6px 0;">${esc(c.gifLabel)}</div>`;
    }
    return body;
  };
  const ordered = [...p.comments].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  const replyTarget = replyToId ? p.comments.find(c => c.id === replyToId) : null;
  openDrawer(`<div class="modal-head"><h3>Comments (${p.comments.length})</h3><button class="icon-btn" id="clCm">×</button></div>
    <div class="card-flat" style="background:var(--soft);"><strong>${esc(p.anon?'Anonymous Student':p.author)}</strong><p style="margin:6px 0 0;">${esc(p.text)}</p></div>
    <div class="stack" style="flex:1;gap:8px;">
      ${ordered.map(c => {
        const rx = c.reactions || {};
        const canDel = isPostAuthor || isMod || (state.user && state.user.name === c.author);
        return `<div class="card-flat" style="${c.pinned ? 'border-color:var(--accent);background:var(--amber-soft);' : ''}">
          ${c.pinned ? `<div class="sticker st-amber" style="font-size:10px;margin-bottom:6px;">📌 Pinned by author</div>` : ''}
          <div class="flex gap-8" style="align-items:flex-start;">
            ${pfpHtml(c.author, c.major)}
            <div style="flex:1;min-width:0;">
              <div class="flex items-center justify-between gap-6">
                <div><strong>${esc(c.author)}</strong> <span class="subtle">${esc(c.major)}</span></div>
                <div class="flex gap-4">
                  ${canPin ? `<button type="button" class="link-btn" style="font-size:11px;" data-cm-pin="${esc(c.id)}" title="${c.pinned?'Unpin':'Pin comment'}">${c.pinned ? 'Unpin' : '📌 Pin'}</button>` : ''}
                  ${canDel ? `<button type="button" class="link-btn" style="font-size:11px;color:#DC2626;" data-cm-del="${esc(c.id)}" title="Delete comment">🗑</button>` : ''}
                </div>
              </div>
              ${renderCommentBody(c)}
              <div class="flex items-center gap-6 wrap mt-8">
                ${cmEmojis.map(em => {
                  const cnt = rx[em] || 0;
                  const active = c.myReaction === em;
                  return `<button type="button" class="chip" style="padding:2px 7px;font-size:11px;${active ? 'border-color:var(--accent);background:var(--accent-soft);' : ''}" data-cm-rx="${esc(c.id)}" data-cm-em="${em}">${em}${cnt ? ' ' + cnt : ''}</button>`;
                }).join('')}
                <button type="button" class="link-btn" style="font-size:11.5px;margin-inline-start:4px;" data-cm-reply="${esc(c.id)}">↩ Reply</button>
              </div>
              ${(c.replies||[]).map(rp => `<div class="reply-quote mt-8 flex gap-6" style="align-items:center;">${pfpHtml(rp.author, rp.major || 'ST')}<div><strong>${esc(rp.author)}:</strong> ${esc(rp.text)}</div></div>`).join('')}
            </div>
          </div>
        </div>`;
      }).join('') || '<div class="subtle">No comments yet.</div>'}
    </div>
    ${replyTarget ? `<div class="flex items-center justify-between card-flat" style="padding:6px 10px;background:var(--accent-soft);font-size:12px;"><span>Replying to <strong>${esc(replyTarget.author)}</strong></span><button type="button" class="link-btn" id="cmCancelReply">×</button></div>` : ''}
    <div id="cmGifBar" class="card-flat" style="display:none;padding:10px;gap:8px;flex-direction:column;">
      <div class="flex gap-6 wrap">${presetGifs.map((g,i) => `<button type="button" class="btn btn-sm" data-pick-gif="${i}" style="background:${g.bg};color:#fff;border:1.5px solid var(--border);font-size:11px;">${esc(g.label)}</button>`).join('')}</div>
      <label class="btn btn-surface btn-sm" style="cursor:pointer;text-align:center;">📁 Upload GIF / Image<input type="file" id="cmGifFile" accept="image/gif,image/*" hidden></label>
    </div>
    <form id="cmF" class="flex gap-6 items-center">
      <button type="button" class="icon-btn" id="cmVoiceBtn" title="Comment with voice note">🎤</button>
      <button type="button" class="btn btn-surface btn-sm" id="cmGifToggle" style="padding:6px 9px;font-weight:900;font-size:11px;">GIF</button>
      <input class="input" id="cmInp" placeholder="${replyTarget ? 'Reply to ' + esc(replyTarget.author) + '...' : 'Write a comment...'}">
      <button class="btn btn-accent btn-sm" type="submit">Send</button>
    </form>`);
  const dc = document.getElementById('drawerContent');
  document.getElementById('clCm').addEventListener('click', closeDrawer);
  const cr = document.getElementById('cmCancelReply'); if (cr) cr.addEventListener('click', () => openCommentsDrawer(pid, null));
  dc.querySelectorAll('[data-cm-play]').forEach(b => b.addEventListener('click', () => {
    const playing = b.textContent === '❚❚';
    b.textContent = playing ? '▶' : '❚❚';
    if (!playing) setTimeout(() => { b.textContent = '▶'; }, 3000);
  }));
  dc.querySelectorAll('[data-cm-rx]').forEach(b => b.addEventListener('click', () => requireAuth(() => {
    const c = p.comments.find(x => x.id === b.dataset.cmRx); if (!c) return;
    if (!c.reactions) c.reactions = {};
    const em = b.dataset.cmEm;
    if (c.myReaction === em) { c.reactions[em] = Math.max(0, (c.reactions[em]||0) - 1); c.myReaction = null; }
    else { if (c.myReaction) c.reactions[c.myReaction] = Math.max(0, (c.reactions[c.myReaction]||0) - 1); c.reactions[em] = (c.reactions[em]||0) + 1; c.myReaction = em; }
    saveState(); openCommentsDrawer(pid, replyToId);
  })));
  dc.querySelectorAll('[data-cm-reply]').forEach(b => b.addEventListener('click', () => requireAuth(() => openCommentsDrawer(pid, b.dataset.cmReply))));
  dc.querySelectorAll('[data-cm-pin]').forEach(b => b.addEventListener('click', () => {
    const c = p.comments.find(x => x.id === b.dataset.cmPin); if (!c) return;
    c.pinned = !c.pinned;
    saveState(); openCommentsDrawer(pid, replyToId);
    toast(c.pinned ? 'Comment pinned!' : 'Comment unpinned');
  }));
  dc.querySelectorAll('[data-cm-del]').forEach(b => b.addEventListener('click', () => {
    p.comments = p.comments.filter(x => x.id !== b.dataset.cmDel);
    saveState(); renderFeed(); openCommentsDrawer(pid, null);
    toast('Comment deleted');
  }));
  dc.querySelectorAll('[data-view-profile]').forEach(b => b.addEventListener('click', () => { closeDrawer(); openPeerProfile(b.dataset.viewProfile, b.dataset.viewMaj); }));
  const gifBar = document.getElementById('cmGifBar');
  document.getElementById('cmGifToggle').addEventListener('click', () => {
    gifBar.style.display = gifBar.style.display === 'none' ? 'flex' : 'none';
  });
  dc.querySelectorAll('[data-pick-gif]').forEach(b => b.addEventListener('click', () => requireAuth(() => {
    const g = presetGifs[Number(b.dataset.pickGif)];
    p.comments.push({ id: 'cm'+Date.now(), author: state.user.name, major: state.user.major, text: '', gifLabel: g.label, gifBg: g.bg, reactions: {}, replies: [] });
    saveState(); renderFeed(); openCommentsDrawer(pid); toast('GIF comment posted!');
  })));
  document.getElementById('cmGifFile').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    requireAuth(() => {
      const rd = new FileReader();
      rd.onload = () => {
        p.comments.push({ id: 'cm'+Date.now(), author: state.user.name, major: state.user.major, text: '', gifImg: rd.result, reactions: {}, replies: [] });
        saveState(); renderFeed(); openCommentsDrawer(pid); toast('GIF comment posted!');
      };
      rd.readAsDataURL(f);
    });
  });
  document.getElementById('cmVoiceBtn').addEventListener('click', () => requireAuth(() => {
    const secs = 4 + Math.floor(Math.random() * 14);
    const dur = '0:' + String(secs).padStart(2, '0');
    p.comments.push({ id: 'cm'+Date.now(), author: state.user.name, major: state.user.major, text: '', voiceDur: dur, reactions: {}, replies: [] });
    saveState(); renderFeed(); openCommentsDrawer(pid); toast(`Voice comment posted (${dur})!`);
  }));
  document.getElementById('cmF').addEventListener('submit', e => {
    e.preventDefault();
    const txt = document.getElementById('cmInp').value.trim();
    if (!txt) return;
    requireAuth(() => {
      if (replyTarget) {
        if (!Array.isArray(replyTarget.replies)) replyTarget.replies = [];
        replyTarget.replies.push({ author: state.user.name, major: state.user.major, text: txt });
      } else {
        const newCm = { id: 'cm'+Date.now(), author: state.user.name, major: state.user.major, text: txt, reactions: {}, replies: [] };
        p.comments.push(newCm);
        if (typeof cvAddCommentOnline === 'function') cvAddCommentOnline(pid, txt).then(() => { if (typeof cvLoadComments === 'function') cvLoadComments(); });
      }
      saveState(); renderFeed(); openCommentsDrawer(pid, null);
    });
  });
}

function openAskQaModal() {
  const m = mj();
  openModal(`<div class="modal-head"><h3>+ Ask Question</h3><button class="icon-btn" id="clAq">×</button></div>
    <form id="aqF" class="stack"><select class="select" id="aqMod">${m.modules.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select><input class="input" id="aqTitle" required placeholder="Question title..."><textarea class="textarea" id="aqBody" required placeholder="Explain where you’re stuck..."></textarea><button class="btn btn-accent" type="submit">Post Question</button></form>`);
  document.getElementById('clAq').addEventListener('click', closeModal);
  document.getElementById('aqF').addEventListener('submit', e => { e.preventDefault(); state.qa.unshift({ id: 'q'+Date.now(), major: m.code, modId: document.getElementById('aqMod').value, sem: 1, author: state.user.name, anon: false, votes: 1, voted: true, time: 'Just now', title: document.getElementById('aqTitle').value.trim(), body: document.getElementById('aqBody').value.trim(), answers: [] }); saveState(); closeModal(); renderQa(); toast('Question posted'); });
}

function openQaDrawer(qid) {
  const q = state.qa.find(x => x.id === qid); if (!q) return;
  openDrawer(`<div class="modal-head"><h3>${esc(q.title)}</h3><button class="icon-btn" id="clQd">×</button></div>
    <div class="card-flat" style="background:var(--soft);">${esc(q.body)}</div>
    <div class="stack" style="flex:1;">${q.answers.map(a => `<div class="card-flat" style="${a.accepted?'background:var(--green-soft);border-color:var(--green);':''}">
      <div class="flex items-center justify-between mb-8"><strong>${esc(a.author)}</strong>${a.accepted?'<span class="sticker st-green">✓ Accepted Answer</span>':`<button class="link-btn" data-acc-ans="${a.id}">Mark Accepted</button>`}</div>
      <div>${esc(a.text)}</div>
    </div>`).join('') || '<div class="subtle">No answers yet.</div>'}</div>
    <form id="qaAnsF" class="flex gap-8"><input class="input" id="qaAnsInp" required placeholder="Write an answer..."><button class="btn btn-accent btn-sm" type="submit">Reply</button></form>`);
  document.getElementById('clQd').addEventListener('click', closeDrawer);
  document.querySelectorAll('[data-acc-ans]').forEach(b => b.addEventListener('click', () => { q.answers.forEach(a => a.accepted = (a.id === b.dataset.accAns)); saveState(); renderQa(); openQaDrawer(qid); toast('Marked as accepted answer!'); }));
  document.getElementById('qaAnsF').addEventListener('submit', e => { e.preventDefault(); requireAuth(() => { q.answers.push({ id: 'a'+Date.now(), author: state.user.name, major: state.user.major, votes: 1, accepted: false, text: document.getElementById('qaAnsInp').value.trim() }); saveState(); renderQa(); openQaDrawer(qid); }); });
}

function openCreateCommModal() {
  openModal(`<div class="modal-head"><h3>Create Community</h3><button class="icon-btn" id="clCc">×</button></div>
    <form id="ccF" class="stack"><input class="input" id="ccName" required placeholder="e.g. L1 ST Maths Help"><select class="select" id="ccType"><option>Class Group</option><option>Study Group</option><option>Subject</option><option>Interest</option></select><textarea class="textarea" id="ccDesc" placeholder="What is this community about?"></textarea><button class="btn btn-accent" type="submit">Create</button></form>`);
  document.getElementById('clCc').addEventListener('click', closeModal);
  document.getElementById('ccF').addEventListener('submit', e => { e.preventDefault(); state.communities.unshift({ id: 'co'+Date.now(), name: document.getElementById('ccName').value.trim(), type: document.getElementById('ccType').value, major: state.major, members: 1, joined: true, desc: document.getElementById('ccDesc').value.trim() || 'Student study group.' }); saveState(); closeModal(); renderCommunities(); toast('Community created'); });
}

function openSearch() { nav("search"); if (typeof renderSearchPage === "function") renderSearchPage(); const inp = document.getElementById("srPageInp"); if (inp) setTimeout(() => inp.focus(), 30); }
