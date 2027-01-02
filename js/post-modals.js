/* CampusVault: post-modals.js */
/* CampusVault: post-modals.js */
function openCreatePostModal() {
  const isFounder = state.user?.role === 'founder';
  const COOLDOWN_MS = 3 * 3600 * 1000;
  if (!isFounder && state.lastPostAt) {
    const waitMs = COOLDOWN_MS - (Date.now() - Number(state.lastPostAt));
    if (waitMs > 0) {
      const hh = Math.floor(waitMs / 3600000);
      const mm = Math.ceil((waitMs % 3600000) / 60000);
      toast(`⏳ Wait ${hh ? hh + 'h ' : ''}${mm}m before posting again (3h cooldown)`);
      return;
    }
  }
  const m = mj();
  let mediaTab = 'photo', photoData = '', pdfName = '', voiceData = '', voiceDur = '', _vpRec = null, _vpChunks = [], _vpSec = 0, _vpTick = null, caption = '', tags = ['#L1', '#' + m.code], anon = false, dmsOff = false, hideLikes = false, commentsOff = false, pollOn = false;
  const SUGGESTED_TAGS = ['#TD4', '#AmphiA', '#ExamPrep', '#Summary', '#Cours'];

  const renderPage = () => {
    const authorNm = anon ? 'Anonymous Student' : (state.user?.name || state.profile?.name || 'Student');
    const liveAv = anon ? '' : (state.profile?.avatarImg || '');
    openStudioPage(`
      <div class="cv-studio-topbar">
        <div class="flex items-center gap-10">
          <button type="button" class="btn btn-surface btn-sm" id="clCp">← Back to Feed</button>
          <div class="flex items-center gap-8">
            <span style="width:28px;height:28px;border-radius:8px;background:var(--ink);color:var(--bg);display:grid;place-items:center;font-weight:900;font-size:11px;">CV</span>
            <strong style="font-size:15px;">Create &amp; Publish Post</strong>
          </div>
        </div>
        <div class="flex items-center gap-8">
          <button type="button" class="btn btn-surface btn-sm" id="cpDraftBtn">Save Draft</button>
          <button type="button" class="btn btn-accent btn-sm" id="cpPubBtnTop">Publish Now →</button>
        </div>
      </div>
      <div class="cv-studio-body">
        <div class="cv-post-fs-grid">
          <div class="stack" style="gap:14px;">
            <div class="cv-studio-card stack" style="gap:10px;">
              <div class="flex items-center justify-between wrap gap-6">
                <strong style="font-size:15px;">1. Photo, Video or Study File</strong>
                <span class="sticker st-blue">${esc(m.code)} · L1</span>
              </div>
              <div class="pill-row">
                <button type="button" class="chip ${mediaTab==='photo'?'active':''}" data-pmtab="photo">📷 Photo</button>
                <button type="button" class="chip ${mediaTab==='pdf'?'active':''}" data-pmtab="pdf">📄 Attach PDF</button>
                <button type="button" class="chip ${mediaTab==='voice'?'active':''}" data-pmtab="voice">🎤 Voice Note</button>
                <button type="button" class="chip ${pollOn?'active':''}" id="pmTogglePoll">📊 Poll</button>
              </div>
              ${mediaTab === 'photo' ? `
                <label style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px;border:1.5px dashed var(--border);border-radius:14px;background:var(--bg);cursor:pointer;flex-wrap:wrap;">
                  <div class="flex items-center gap-10">
                    <span style="width:40px;height:40px;border-radius:12px;background:var(--accent-soft);border:1.5px solid var(--border);display:grid;place-items:center;font-size:18px;">📤</span>
                    <div><strong style="font-size:13.5px;display:block;">${photoData ? 'Change photo' : 'Drag & drop photo or lecture shot'}</strong><span class="subtle" style="font-size:11.5px;">Auto-compressed for fast upload</span></div>
                  </div>
                  <span class="btn btn-surface btn-sm">Browse Files</span>
                  <input type="file" id="cpPhotoInp" accept="image/*" hidden>
                </label>
                ${photoData ? `<div class="flex items-center justify-between gap-8" style="background:var(--soft);padding:8px 12px;border-radius:12px;border:1.5px solid var(--border);"><div class="flex items-center gap-10"><img src="${cvSafeImgUrl(photoData)}" alt="" style="width:48px;height:48px;object-fit:cover;border-radius:8px;border:1.5px solid var(--border);"><div><strong style="font-size:13px;">Photo attached</strong><div class="subtle" style="font-size:11px;">Ready to publish</div></div></div><button type="button" class="btn btn-surface btn-sm" id="cpClrPhoto">Remove</button></div>` : ''}
              ` : `
                ${mediaTab === 'voice' ? `
                <div class="card-flat flex items-center justify-between gap-10 wrap" style="background:var(--soft);">
                  <div class="flex items-center gap-8">
                    <button type="button" class="btn btn-accent btn-sm" id="cpVoiceRecBtn">● Record Voice Note</button>
                    <span class="subtle" id="cpVoiceTimer" style="font-weight:800;">${voiceDur ? esc(voiceDur) + ' ready ✓' : '0:00'}</span>
                  </div>
                  ${voiceData ? `<button type="button" class="btn btn-surface btn-sm" id="cpVoiceClrBtn">Remove</button>` : ''}
                </div>
                ${voiceData ? `<audio controls src="${cvSafeMediaUrl(voiceData)}" style="width:100%;height:38px;margin-top:6px;"></audio>` : ''}
              ` : `<input class="input" id="cpPdfInp" value="${esc(pdfName)}" placeholder="PDF title (e.g. Analyse_1_TD4.pdf) — Save-only">`}
              `}
              ${pollOn ? `<div class="grid-2" style="gap:8px;"><input class="input" id="cpPollA" placeholder="Option 1 (e.g. Yes)"><input class="input" id="cpPollB" placeholder="Option 2 (e.g. No)"></div>` : ''}
            </div>

            <div class="cv-studio-card stack" style="gap:10px;">
              <div class="flex items-center justify-between"><strong style="font-size:15px;">2. Caption, Module &amp; Hashtags</strong><span class="subtle" id="cpCharCnt">${caption.length} / 1000</span></div>
              <textarea class="textarea" id="cpTxt" maxlength="1000" placeholder="Library desk setup for Analyse 1 cramming! Sharing my summarized sheet..." style="min-height:96px;font-size:14px;">${esc(caption)}</textarea>
              <div class="flex gap-6 wrap">${tags.map((t, idx) => `<span class="sticker st-blue" style="font-size:11px;cursor:pointer;" data-rm-tag="${idx}">${esc(t)} ×</span>`).join('')}</div>
              <div class="flex gap-8">
                <input class="input" id="cpTagInp" placeholder="Type a hashtag (e.g. AmphiA) and press Add...">
                <button type="button" class="btn btn-dark btn-sm" id="cpAddTag">+ Add Tag</button>
              </div>
              <div class="flex gap-6 wrap items-center"><span class="subtle" style="font-size:11.5px;">Suggested:</span>${SUGGESTED_TAGS.map(st => `<button type="button" class="chip" style="font-size:11px;padding:3px 10px;" data-sug-tag="${st}">${st}</button>`).join('')}</div>
            </div>

            <div class="cv-studio-card">
              <strong style="font-size:15px;display:block;margin-bottom:6px;">3. Post Settings &amp; Privacy</strong>
              <div class="ig-toggle-row"><div><strong style="font-size:13px;">Remove Message Button (Turn off DMs)</strong><div class="subtle" style="font-size:11.5px;">Hide the DM button on this post</div></div><button type="button" class="ig-switch ${dmsOff?'on':''}" id="swDms"></button></div>
              <div class="ig-toggle-row"><div><strong style="font-size:13px;">Hide Like Count</strong><div class="subtle" style="font-size:11.5px;">Others can still like, total count stays hidden</div></div><button type="button" class="ig-switch ${hideLikes?'on':''}" id="swLikes"></button></div>
              <div class="ig-toggle-row"><div><strong style="font-size:13px;">Turn Off Commenting</strong><div class="subtle" style="font-size:11.5px;">Freeze replies if you only want to share notes</div></div><button type="button" class="ig-switch ${commentsOff?'on':''}" id="swCmt"></button></div>
              <div class="ig-toggle-row"><div><strong style="font-size:13px;">Post Anonymously</strong><div class="subtle" style="font-size:11.5px;">Show as Anonymous Student · ${esc(m.code)}</div></div><button type="button" class="ig-switch ${anon?'on':''}" id="swAnon"></button></div>
            </div>
            <button type="button" class="btn btn-accent" id="cpPubBtn" style="width:100%;padding:12px;font-size:14.5px;">Publish Post →</button>
          </div>

          <div class="cv-studio-card stack" style="gap:10px;position:sticky;top:76px;">
            <div class="flex items-center justify-between"><strong style="font-size:15px;">Live Feed Preview</strong><span class="sticker st-amber">Feed Card</span></div>
            <div class="card-flat stack" style="gap:10px;background:var(--surface);padding:14px;">
              <div class="flex items-center justify-between gap-8">
                <div class="flex items-center gap-10">
                  <span class="avatar" style="width:36px;height:36px;font-size:12px;overflow:hidden;background:${anon?'#6B7280':m.color};">${liveAv ? `<img src="${liveAv}" style="width:100%;height:100%;object-fit:cover;">` : (anon ? '?' : esc(authorNm.slice(0,2).toUpperCase()))}</span>
                  <div><strong style="font-size:13.5px;">${esc(authorNm)}</strong><div class="subtle" style="font-size:11px;">Just now · ${esc(m.code)}</div></div>
                </div>
                ${anon ? '' : `<span class="sticker st-soft" style="font-size:10.5px;">Follow</span>`}
              </div>
              <div id="cpPrevTxt" style="font-size:13.5px;line-height:1.5;white-space:pre-wrap;">${esc(caption || 'Your post caption will appear here live...')}</div>
              <div class="flex gap-6 wrap">${tags.map(t => `<span style="color:var(--accent);font-size:12px;font-weight:800;">${esc(t)}</span>`).join('')}</div>
              ${photoData ? `<img src="${cvSafeImgUrl(photoData)}" style="width:100%;max-height:280px;object-fit:cover;border-radius:12px;border:1.5px solid var(--border);">` : `<div style="height:140px;border-radius:12px;border:1.5px dashed var(--border-soft);display:grid;place-items:center;color:var(--subtle);font-size:12px;">Photo preview appears here</div>`}
              ${pdfName ? `<div class="post-pdf-pill"><span class="dm-pdf-ico">PDF</span><strong style="font-size:12.5px;">${esc(pdfName)}</strong></div>` : ''}
              <div class="flex items-center justify-between subtle" style="font-size:11.5px;border-top:1px solid var(--border-soft);padding-top:8px;">
                <span>${hideLikes ? '❤️ Likes hidden' : '❤️ 0  🔥 0  💡 0'}</span>
                <span>${commentsOff ? 'Comments off' : '💬 0'} · ${dmsOff || anon ? 'DMs off' : '✉ DM'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>`);

    const doPublish = async () => {
      if (!caption.trim() && !photoData && !pdfName.trim() && !voiceData) { toast('Add a caption, photo, or PDF first!'); return; }
      const b1 = document.getElementById('cpPubBtn');
      const b2 = document.getElementById('cpPubBtnTop');
      if (b1) { b1.disabled = true; b1.textContent = '⏳ Uploading...'; }
      if (b2) { b2.disabled = true; b2.textContent = '⏳ Uploading...'; }
      const pid = 'p' + Date.now();
      const pollA = document.getElementById('cpPollA')?.value?.trim();
      const pollB = document.getElementById('cpPollB')?.value?.trim();
      const poll = (pollOn && pollA && pollB) ? [{ id: 'o1', label: pollA, votes: 0 }, { id: 'o2', label: pollB, votes: 0 }] : null;
      let imgToSave = photoData || '';
      if (imgToSave && imgToSave.length > 150000 && typeof cvCompressDataUrl === 'function') {
        imgToSave = await cvCompressDataUrl(imgToSave, 900, 900, 0.78);
      }
      if (typeof cvCheckBadWordsOrToast === 'function' && (cvCheckBadWordsOrToast(caption) || cvCheckBadWordsOrToast(tags.join(' ')))) {
        if (b1) { b1.disabled = false; b1.textContent = 'Publish Post →'; }
        if (b2) { b2.disabled = false; b2.textContent = 'Publish Now →'; }
        return;
      }
      const postObj = {
        id: pid, author: state.user?.name || 'Student', authorAvatar: anon ? '' : (state.profile?.avatarImg || ''),
        authorRole: state.user?.role || 'student', major: m.code, cat: pdfName ? 'resource' : 'discussion',
        anon, dmsOff: anon || dmsOff, hideLikes, commentsOff,
        text: caption.trim(), tags, photoImg: imgToSave, pdfName: pdfName.trim(), voiceData: voiceData || '', voiceDur: voiceDur || '',
        poll, time: 'Just now', reactions: { '❤️': 0, '🔥': 0, '💡': 0 }, reactedBy: {},
        reposts: 0, repostedBy: [], comments: []
      };
      if (sb && state.user?.id) {
        const { error } = await sb.from('cv_posts').insert({
          id: pid, author_id: state.user.id, author_name: postObj.author,
          author_avatar: postObj.authorAvatar || null, author_role: postObj.authorRole,
          major: postObj.major, cat: postObj.cat, anon: postObj.anon, dms_off: postObj.dmsOff,
          hide_likes: postObj.hideLikes, text: postObj.text, tags: postObj.tags,
          photo_img: imgToSave || null, pdf_name: postObj.pdfName || null,
          poll: postObj.poll, reactions: postObj.reactions, reacted_by: {}, reposts: 0, reposted_by: []
        });
        if (error) {
          if (b1) { b1.disabled = false; b1.textContent = 'Publish Post →'; }
          if (b2) { b2.disabled = false; b2.textContent = 'Publish Now →'; }
          toast('Upload failed: ' + error.message);
          return;
        }
      }
      state.posts.unshift(postObj);
      if (!isFounder) state.lastPostAt = Date.now();
      state.myScore = (Number(state.myScore) || 0) + 3;
      saveState(); closeStudioPage(); renderFeed(); toast('✓ Published to CampusVault! (+3 XP)');
    };

    document.getElementById('clCp').addEventListener('click', closeStudioPage);
    document.getElementById('cpDraftBtn').addEventListener('click', () => { toast('Draft saved locally'); closeStudioPage(); });
    document.getElementById('cpPubBtn').addEventListener('click', doPublish);
    document.getElementById('cpPubBtnTop').addEventListener('click', doPublish);
    document.querySelectorAll('[data-pmtab]').forEach(b => b.addEventListener('click', () => { mediaTab = b.dataset.pmtab; renderPage(); }));
    document.getElementById('pmTogglePoll').addEventListener('click', () => { pollOn = !pollOn; renderPage(); });
    const pi = document.getElementById('cpPhotoInp');
    if (pi) pi.addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { photoData = rd.result; renderPage(); }; rd.readAsDataURL(f); });
    const clrP = document.getElementById('cpClrPhoto'); if (clrP) clrP.addEventListener('click', () => { photoData = ''; renderPage(); });
    const pdfI = document.getElementById('cpPdfInp'); if (pdfI) pdfI.addEventListener('input', e => { pdfName = e.target.value; });
    const vClr = document.getElementById('cpVoiceClrBtn');
    if (vClr) vClr.addEventListener('click', () => { voiceData = ''; voiceDur = ''; renderPage(); });
    const vBtn = document.getElementById('cpVoiceRecBtn');
    if (vBtn) vBtn.addEventListener('click', async () => {
      if (_vpRec && _vpRec.state === 'recording') {
        _vpRec.stop();
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('Microphone not available in this browser'); return; }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        _vpChunks = []; _vpSec = 0;
        const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(x => window.MediaRecorder && MediaRecorder.isTypeSupported(x)) || '';
        _vpRec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
        _vpRec.ondataavailable = ev => { if (ev.data && ev.data.size > 0) _vpChunks.push(ev.data); };
        _vpRec.onstop = () => {
          clearInterval(_vpTick);
          stream.getTracks().forEach(t => t.stop());
          const blob = new Blob(_vpChunks, { type: _vpRec.mimeType || 'audio/webm' });
          const mm = Math.floor(_vpSec / 60), ss = String(_vpSec % 60).padStart(2, '0');
          voiceDur = mm + ':' + ss;
          const rd = new FileReader();
          rd.onload = () => { voiceData = rd.result; renderPage(); toast('Voice note attached!'); };
          rd.readAsDataURL(blob);
        };
        const _vpHost = vBtn.parentElement;
        const _stopWave = (typeof cvAttachLiveWaveform === 'function') ? cvAttachLiveWaveform(stream, _vpHost, 12) : () => {};
        const _origStop = _vpRec.onstop;
        _vpRec.onstop = (...a) => { _stopWave(); return _origStop.apply(_vpRec, a); };
        _vpRec.start();
        vBtn.textContent = '■ Stop Recording';
        vBtn.classList.add('btn-dark');
        clearInterval(_vpTick);
        _vpTick = setInterval(() => {
          _vpSec++;
          const tm = document.getElementById('cpVoiceTimer');
          if (tm) tm.textContent = Math.floor(_vpSec / 60) + ':' + String(_vpSec % 60).padStart(2, '0') + ' ●';
          if (_vpSec >= 90 && _vpRec && _vpRec.state === 'recording') _vpRec.stop();
        }, 1000);
      } catch (err) { toast('Allow microphone access to record a voice note'); }
    });
    const tx = document.getElementById('cpTxt');
    if (tx) tx.addEventListener('input', e => {
      caption = e.target.value;
      const cc = document.getElementById('cpCharCnt'); if (cc) cc.textContent = `${caption.length} / 1000`;
      const pv = document.getElementById('cpPrevTxt'); if (pv) pv.textContent = caption || 'Your post caption will appear here live...';
    });
    document.getElementById('cpAddTag').addEventListener('click', () => {
      const v = (document.getElementById('cpTagInp').value || '').trim().replace(/^#/, '');
      if (!v) return;
      const t = '#' + v;
      if (!tags.includes(t)) tags.push(t);
      renderPage();
    });
    document.querySelectorAll('[data-sug-tag]').forEach(b => b.addEventListener('click', () => { if (!tags.includes(b.dataset.sugTag)) tags.push(b.dataset.sugTag); renderPage(); }));
    document.querySelectorAll('[data-rm-tag]').forEach(b => b.addEventListener('click', () => { tags.splice(Number(b.dataset.rmTag), 1); renderPage(); }));
    document.getElementById('swDms').addEventListener('click', () => { dmsOff = !dmsOff; renderPage(); });
    document.getElementById('swLikes').addEventListener('click', () => { hideLikes = !hideLikes; renderPage(); });
    document.getElementById('swCmt').addEventListener('click', () => { commentsOff = !commentsOff; renderPage(); });
    document.getElementById('swAnon').addEventListener('click', () => { anon = !anon; renderPage(); });
  };
  renderPage();
}

function openCreateStoryModal() {
  const bgs = [
    'linear-gradient(135deg,#2563EB,#7C3AED)',
    'linear-gradient(135deg,#16A34A,#0D9488)',
    'linear-gradient(135deg,#E11D48,#F59E0B)',
    'linear-gradient(135deg,#1A1816,#3F3F46)',
    'linear-gradient(135deg,#D97706,#92400E)'
  ];
  const stickers = ['ST · Amphi A', 'Ask me anything', 'Who ready for TD?', 'L1 Study Squad', 'Exam Mode', ''];
  let pickedBg = bgs[0], pickedImg = '', pickedSticker = stickers[0], pickedAud = 'Everyone (L1)', allowReplies = true, allowShare = true, saveArchive = false;
  let cap = 'Analyse 1 cramming! Drop your questions below.';

  const renderPage = () => {
    const nm = state.user?.name || state.profile?.name || 'Student';
    openStudioPage(`
      <div class="cv-studio-topbar">
        <div class="flex items-center gap-10">
          <button type="button" class="btn btn-surface btn-sm" id="clStCr">← Back to Feed</button>
          <div class="flex items-center gap-8">
            <span style="width:28px;height:28px;border-radius:8px;background:var(--ink);color:var(--bg);display:grid;place-items:center;font-weight:900;font-size:11px;">CV</span>
            <strong style="font-size:15px;">Story Studio</strong>
            <span class="sticker st-amber" style="font-size:10px;">24h</span>
          </div>
        </div>
        <div class="flex items-center gap-8">
          <button type="button" class="btn ${pickedAud==='Close Friends'?'btn-dark':'btn-surface'} btn-sm" id="stTopCF">★ Close Friends</button>
          <button type="button" class="btn btn-accent btn-sm" id="stShareBtnTop">Share to Your Story →</button>
        </div>
      </div>
      <div class="cv-studio-body">
        <div class="cv-story-fs-grid">
          <div class="story-preview-frame" id="stPrevBox" style="min-height:480px;background:${pickedImg ? `url('${pickedImg}') center/cover` : pickedBg};">
            <div class="flex items-center justify-between">
              <span class="sticker" style="background:rgba(255,255,255,0.92);color:#1A1816;font-size:11px;">${esc(nm.slice(0,14))} · ${esc(state.major)}</span>
              <span class="sticker st-amber" style="font-size:10px;">${pickedAud === 'Close Friends' ? '★ Close' : '24h'}</span>
            </div>
            <div class="stack" style="gap:10px;">
              ${pickedSticker ? `<span class="story-sticker-pill">${esc(pickedSticker)}</span>` : ''}
              <div class="story-caption-bubble" id="stPrevText">${esc(cap || 'Your story caption...')}</div>
            </div>
            <div class="flex items-center justify-between" style="font-size:11.5px;color:rgba(255,255,255,0.95);">
              <span>Your Story</span>
              <span class="sticker st-blue" style="font-size:10px;">Share →</span>
            </div>
          </div>

          <div class="stack" style="gap:14px;">
            <div class="cv-studio-card stack" style="gap:10px;">
              <strong style="font-size:15px;">Upload Photo or Background</strong>
              <div class="flex gap-10 wrap items-center">
                <label class="btn btn-surface" style="cursor:pointer;">📤 Upload Photo<input type="file" id="stImgFile" accept="image/*" hidden></label>
                ${pickedImg ? `<button type="button" class="btn btn-surface btn-sm" id="stClrImg">Remove Photo</button>` : ''}
                <div class="flex gap-8">${bgs.map(bg => `<button type="button" class="story-swatch ${!pickedImg && pickedBg===bg ? 'picked' : ''}" data-stbg="${bg}" style="background:${bg};width:34px;height:34px;"></button>`).join('')}</div>
              </div>
            </div>

            <div class="cv-studio-card stack" style="gap:10px;">
              <strong style="font-size:15px;">Stickers &amp; Text</strong>
              <input class="input" id="stTextInp" value="${esc(cap)}" placeholder="Write your story text overlay..." style="font-size:14px;">
              <div class="pill-row">${stickers.map(st => `<button type="button" class="chip ${pickedSticker===st?'active':''}" data-ststk="${esc(st)}">${st ? esc(st) : 'No sticker'}</button>`).join('')}</div>
            </div>

            <div class="cv-studio-card">
              <strong style="font-size:15px;display:block;margin-bottom:6px;">Story Settings</strong>
              <div class="ig-toggle-row">
                <strong style="font-size:13px;">Who can see this</strong>
                <div class="flex gap-6">
                  <button type="button" class="chip ${pickedAud==='Everyone (L1)'?'active':''}" id="stAudAll">Everyone (L1)</button>
                  <button type="button" class="chip ${pickedAud==='Close Friends'?'active':''}" id="stAudCF">★ Close Friends</button>
                </div>
              </div>
              <div class="ig-toggle-row"><div><strong style="font-size:13px;">Allow Story Replies</strong><div class="subtle" style="font-size:11.5px;">Let L1 students react or send a quick DM</div></div><button type="button" class="ig-switch ${allowReplies?'on':''}" id="stRepBtn"></button></div>
              <div class="ig-toggle-row"><div><strong style="font-size:13px;">Allow Sharing to Messages</strong><div class="subtle" style="font-size:11.5px;">Let classmates forward this story in chats</div></div><button type="button" class="ig-switch ${allowShare?'on':''}" id="stShrBtn"></button></div>
              <div class="ig-toggle-row"><div><strong style="font-size:13px;">Save to Story Archive</strong><div class="subtle" style="font-size:11.5px;">Automatically keep a private copy after 24h</div></div><button type="button" class="ig-switch ${saveArchive?'on':''}" id="stArcBtn"></button></div>
            </div>

            <button type="button" class="btn btn-accent" id="stShareBtn" style="width:100%;padding:12px;font-size:14.5px;">Share to Your Story →</button>
          </div>
        </div>
      </div>`);

    const doShare = async () => {
      const b1 = document.getElementById('stShareBtn');
      const b2 = document.getElementById('stShareBtnTop');
      if (b1) { b1.disabled = true; b1.textContent = '⏳ Uploading Story...'; }
      if (b2) { b2.disabled = true; b2.textContent = '⏳ Uploading...'; }
      const txt = cap.trim();
      if (!Array.isArray(state.stories)) state.stories = [];
      const stObj = {
        id: 's' + Date.now(), authorId: state.user?.id || null, name: nm.split(' ')[0], init: nm.slice(0,2).toUpperCase(),
        major: state.major, time: 'Just now', text: txt || 'New campus story!',
        sticker: pickedSticker, audience: pickedAud, allowReplies, allowShare, saveArchive,
        bg: pickedBg, img: pickedImg, seen: false
      };
      if (sb && state.user?.id) {
        let imgToSave = pickedImg || '';
        if (imgToSave && imgToSave.length > 150000 && typeof cvCompressDataUrl === 'function') {
          imgToSave = await cvCompressDataUrl(imgToSave, 720, 1280, 0.78);
        }
        const { error } = await sb.from('cv_stories').insert({
          id: stObj.id, author_id: state.user.id, name: stObj.name, init: stObj.init,
          major: stObj.major, text: stObj.text, sticker: stObj.sticker, bg: stObj.bg, img: imgToSave || null
        });
        if (error) {
          if (b1) { b1.disabled = false; b1.textContent = 'Share to Your Story →'; }
          if (b2) { b2.disabled = false; b2.textContent = 'Share to Your Story →'; }
          toast('Story upload failed: ' + error.message);
          return;
        }
      }
      state.stories.unshift(stObj);
      saveState(); closeStudioPage(); renderFeed(); toast('✓ Story shared for 24h!');
    };

    document.getElementById('clStCr').addEventListener('click', closeStudioPage);
    document.getElementById('stTopCF').addEventListener('click', () => { pickedAud = pickedAud === 'Close Friends' ? 'Everyone (L1)' : 'Close Friends'; renderPage(); });
    document.getElementById('stShareBtn').addEventListener('click', doShare);
    document.getElementById('stShareBtnTop').addEventListener('click', doShare);
    document.getElementById('stTextInp').addEventListener('input', e => {
      cap = e.target.value;
      const pt = document.getElementById('stPrevText'); if (pt) pt.textContent = cap || 'Your story caption...';
    });
    document.getElementById('stImgFile').addEventListener('change', e => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader(); rd.onload = () => { pickedImg = rd.result; renderPage(); }; rd.readAsDataURL(f);
    });
    const clr = document.getElementById('stClrImg'); if (clr) clr.addEventListener('click', () => { pickedImg = ''; renderPage(); });
    document.querySelectorAll('[data-stbg]').forEach(b => b.addEventListener('click', () => { pickedImg = ''; pickedBg = b.dataset.stbg; renderPage(); }));
    document.querySelectorAll('[data-ststk]').forEach(b => b.addEventListener('click', () => { pickedSticker = b.dataset.ststk; renderPage(); }));
    document.getElementById('stAudAll').addEventListener('click', () => { pickedAud = 'Everyone (L1)'; renderPage(); });
    document.getElementById('stAudCF').addEventListener('click', () => { pickedAud = 'Close Friends'; renderPage(); });
    document.getElementById('stRepBtn').addEventListener('click', () => { allowReplies = !allowReplies; renderPage(); });
    document.getElementById('stShrBtn').addEventListener('click', () => { allowShare = !allowShare; renderPage(); });
    document.getElementById('stArcBtn').addEventListener('click', () => { saveArchive = !saveArchive; renderPage(); });
  };
  renderPage();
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
        ${imgData ? `<img class="post-media-img" src="${cvSafeImgUrl(imgData)}" alt="Preview" style="max-height:190px;">` : `<div class="card-flat subtle" style="text-align:center;padding:24px;">Pick a photo from your device or use the sample snapshot.</div>`}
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
      <img class="post-media-img" src="${cvSafeImgUrl(msg.imgData)}" alt="Disappearing photo" style="max-height:360px;margin-top:0;">
      <div class="card-flat mt-12" style="background:var(--amber-soft);text-align:center;font-weight:800;font-size:13px;">
        ${remaining > 0 ? `${remaining} view remaining before this photo locks.` : 'Final view — this photo is now locked & expired.'}
      </div>`);
    document.getElementById('clPvPh').addEventListener('click', () => { closeModal(); renderMessages(); });
    renderMessages();
  } else {
    openModal(`<div class="modal-head"><h3>Photo</h3><button class="icon-btn" id="clPvPh">×</button></div>
      <img class="post-media-img" src="${cvSafeImgUrl(msg.imgData)}" alt="Shared photo" style="max-height:420px;margin-top:0;">`);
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
      const _dmHost = document.getElementById('vcStatus')?.parentElement;
      const _stopDmWave = (typeof cvAttachLiveWaveform === 'function') ? cvAttachLiveWaveform(stream, _dmHost, 16) : () => {};
      const _origDmStop = recorder.onstop;
      recorder.onstop = (...a) => { _stopDmWave(); return _origDmStop.apply(recorder, a); };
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
  function cvScanPdfSafety(file) {
    return new Promise(resolve => {
      if (!file || file.size > 15 * 1024 * 1024) { resolve({ ok: false, reason: 'File too large (max 15 MB).' }); return; }
      const rd = new FileReader();
      rd.onload = () => {
        const bytes = new Uint8Array(rd.result || []);
        const head = new TextDecoder('latin1').decode(bytes.slice(0, 8));
        if (!head.startsWith('%PDF-')) { resolve({ ok: false, reason: 'Not a valid PDF file header.' }); return; }
        const body = new TextDecoder('latin1').decode(bytes.slice(0, Math.min(bytes.length, 400000)));
        const bad = /\/(JavaScript|JS|Launch|OpenAction|AA|EmbeddedFile|RichMedia)\b/.test(body);
        if (bad) resolve({ ok: false, suspicious: true, reason: 'PDF contains active scripts or embedded executables.' });
        else resolve({ ok: true });
      };
      rd.onerror = () => resolve({ ok: false, reason: 'Could not read PDF file.' });
      rd.readAsArrayBuffer(file);
    });
  }
  document.getElementById('dmPdFile').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    const scan = await cvScanPdfSafety(f);
    if (!scan.ok) {
      if (scan.suspicious) {
        state.pdfStrikes = (Number(state.pdfStrikes) || 0) + 1;
        state.profile.pdfWarning = 'Flagged for attempting to upload a suspicious PDF (' + state.pdfStrikes + '/3).';
        if (state.pdfStrikes >= 3) { state.profile.suspended = true; }
        saveState();
        toast('🚨 Blocked suspicious PDF! Strike ' + state.pdfStrikes + '/3 recorded.', 'error');
      } else {
        toast('PDF blocked: ' + scan.reason, 'error');
      }
      e.target.value = '';
      return;
    }
    toast('✓ Basic check passed — queued for 24h admin verification.', 'warning');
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
    <div id="cmGifBar" class="card-flat" style="display:none;padding:10px;gap:8px;flex-direction:column;max-height:290px;overflow-y:auto;">
      <div class="flex items-center gap-6">
        <input class="input" id="cmGifSearch" placeholder="Search GIFs (study, laugh, gg, brain, fire)..." style="flex:1;padding:6px 10px;font-size:12px;">
        <a class="btn btn-surface btn-sm" href="https://giphy.com/search/reaction" target="_blank" rel="noopener" style="font-size:11px;white-space:nowrap;">🌐 GIPHY ↗</a>
      </div>
      <div class="grid-2" id="cmGifGrid" style="gap:6px;">
        ${[
          { tags: 'study focus typing homework', label: 'Studying', url: 'https://media.giphy.com/media/LmNwrBhejkK9EFP504/giphy.gif' },
          { tags: 'gg win celebrate party happy', label: 'GG / Celebrate', url: 'https://media.giphy.com/media/g9582DNuQppxC/giphy.gif' },
          { tags: 'laugh funny lol meme haha', label: 'Laughing', url: 'https://media.giphy.com/media/3o6ozvv0zsJskzOCbu/giphy.gif' },
          { tags: 'mind blown brain smart genius', label: 'Mind Blown', url: 'https://media.giphy.com/media/xT0xeJpnrWC4XWblEk/giphy.gif' },
          { tags: 'fire lit awesome hype', label: 'This is Fine', url: 'https://media.giphy.com/media/QMHoU66sBXqqLqYvGO/giphy.gif' },
          { tags: 'applause clap respect bravo', label: 'Applause', url: 'https://media.giphy.com/media/l3q2XhfQ8oCkm1Ts4/giphy.gif' }
        ].map(g => `<button type="button" class="card-flat" data-pick-gif-url="${g.url}" data-gif-tags="${g.tags}" style="padding:0;overflow:hidden;border-radius:10px;cursor:pointer;position:relative;aspect-ratio:16/10;background:var(--soft);">
          <img src="${cvSafeImgUrl(g.url)}" alt="${g.label}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;">
          <span style="position:absolute;bottom:3px;left:4px;background:rgba(0,0,0,.65);color:#fff;font-size:10px;font-weight:800;padding:1px 6px;border-radius:6px;">${g.label}</span>
        </button>`).join('')}
      </div>
      <div class="flex gap-6 wrap">${presetGifs.map((g,i) => `<button type="button" class="btn btn-sm" data-pick-gif="${i}" style="background:${g.bg};color:#fff;border:1.5px solid var(--border);font-size:11px;">${esc(g.label)}</button>`).join('')}</div>
      <div class="flex gap-6 items-center">
        <input class="input" id="cmGifUrlInp" placeholder="Paste any GIF URL (https://...gif)" style="flex:1;padding:6px 10px;font-size:12px;">
        <button type="button" class="btn btn-accent btn-sm" id="cmGifUrlSend">Post</button>
      </div>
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
  const gifSearch = document.getElementById('cmGifSearch');
  if (gifSearch) gifSearch.addEventListener('input', () => {
    const q = gifSearch.value.trim().toLowerCase();
    dc.querySelectorAll('[data-pick-gif-url]').forEach(btn => {
      const match = !q || (btn.dataset.gifTags || '').includes(q);
      btn.style.display = match ? '' : 'none';
    });
  });
  dc.querySelectorAll('[data-pick-gif-url]').forEach(b => b.addEventListener('click', () => requireAuth(() => {
    p.comments.push({ id: 'cm'+Date.now(), author: state.user.name, major: state.user.major, text: '', gifImg: b.dataset.pickGifUrl, reactions: {}, replies: [] });
    saveState(); renderFeed(); openCommentsDrawer(pid); toast('GIF comment posted!');
  })));
  const gifUrlSend = document.getElementById('cmGifUrlSend');
  if (gifUrlSend) gifUrlSend.addEventListener('click', () => requireAuth(() => {
    const u = (document.getElementById('cmGifUrlInp')?.value || '').trim();
    if (!/^https?:\/\//i.test(u)) { toast('Paste a valid https:// GIF URL', 'error'); return; }
    p.comments.push({ id: 'cm'+Date.now(), author: state.user.name, major: state.user.major, text: '', gifImg: u, reactions: {}, replies: [] });
    saveState(); renderFeed(); openCommentsDrawer(pid); toast('GIF comment posted!');
  }));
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
  document.getElementById('aqF').addEventListener('submit', e => { e.preventDefault(); const _qObj = { id: 'q'+Date.now(), major: m.code, modId: document.getElementById('aqMod').value, sem: 1, author: state.user.name, anon: false, votes: 1, voted: true, time: 'Just now', title: document.getElementById('aqTitle').value.trim(), body: document.getElementById('aqBody').value.trim(), answers: [] }; state.qa.unshift(_qObj); saveState(); if (typeof cvSaveQaOnline === 'function') cvSaveQaOnline(_qObj); closeModal(); renderQa(); toast('Question posted online!'); });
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
  document.querySelectorAll('[data-acc-ans]').forEach(b => b.addEventListener('click', () => { q.answers.forEach(a => a.accepted = (a.id === b.dataset.accAns)); saveState(); if (typeof cvUpdateQaOnline === 'function') cvUpdateQaOnline(q); renderQa(); openQaDrawer(qid); toast('Marked as accepted answer!'); }));
  document.getElementById('qaAnsF').addEventListener('submit', e => { e.preventDefault(); requireAuth(() => { q.answers.push({ id: 'a'+Date.now(), author: state.user.name, major: state.user.major, votes: 1, accepted: false, text: document.getElementById('qaAnsInp').value.trim() }); saveState(); if (typeof cvUpdateQaOnline === 'function') cvUpdateQaOnline(q); renderQa(); openQaDrawer(qid); }); });
}

function openCreateCommModal() {
  openModal(`<div class="modal-head"><h3>Create Community</h3><button class="icon-btn" id="clCc">×</button></div>
    <form id="ccF" class="stack"><input class="input" id="ccName" required placeholder="e.g. L1 ST Maths Help"><select class="select" id="ccType"><option>Class Group</option><option>Study Group</option><option>Subject</option><option>Interest</option></select><textarea class="textarea" id="ccDesc" placeholder="What is this community about?"></textarea><button class="btn btn-accent" type="submit">Create</button></form>`);
  document.getElementById('clCc').addEventListener('click', closeModal);
  document.getElementById('ccF').addEventListener('submit', e => { e.preventDefault(); state.communities.unshift({ id: 'co'+Date.now(), name: document.getElementById('ccName').value.trim(), type: document.getElementById('ccType').value, major: state.major, members: 1, joined: true, desc: document.getElementById('ccDesc').value.trim() || 'Student study group.' }); saveState(); closeModal(); renderCommunities(); toast('Community created'); });
}

function openSearch() { nav("search"); if (typeof renderSearchPage === "function") renderSearchPage(); const inp = document.getElementById("srPageInp"); if (inp) setTimeout(() => inp.focus(), 30); }
