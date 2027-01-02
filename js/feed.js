/* CampusVault: feed.js */
/* CampusVault: feed.js */
// 6. COMMUNITY FEED
function postCardHtml(p, compact = false) {
  const pm = mj(p.major);
  const saved = state.savedPosts.includes(p.id);
  const isF = (state.following || []).some(fn => String(fn || '').trim().toLowerCase() === String(p.author || '').trim().toLowerCase());
  const isMine = state.user && !p.anon && p.author === state.user.name;
  const totVotes = p.poll ? p.poll.reduce((s, o) => s + o.votes, 0) : 0;
  return `<article class="post-card">
    <div class="flex items-center justify-between gap-10">
      <div class="flex items-center gap-10">
        ${(() => { const liveAv = p.anon ? '' : (typeof cvGetLiveAvatar === 'function' ? cvGetLiveAvatar(p.author, p.authorAvatar) : p.authorAvatar); return `<span class="avatar ${p.anon ? 'anon' : ''}" style="overflow:hidden;${p.anon ? '' : `background:${pm.color};cursor:pointer;`}" ${p.anon ? '' : `data-view-profile="${esc(p.author)}" data-view-maj="${esc(p.major)}" title="View profile"`}>${p.anon ? '?' : (liveAv ? `<img src="${liveAv}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;">` : esc(p.author.slice(0,2).toUpperCase()))}</span>`; })()}
        <div>
          <div class="flex items-center gap-6 wrap">
            <strong style="font-size:13.5px;${p.anon ? '' : 'cursor:pointer;text-decoration:underline;text-decoration-color:rgba(0,0,0,0.2);'}" ${p.anon ? '' : `data-view-profile="${esc(p.author)}" data-view-maj="${esc(p.major)}"`}>${esc(p.anon ? 'Anonymous Student' : p.author)}</strong>
            ${p.anon ? '' : verBadge(p.author)}
            <span class="sticker st-soft" style="color:${pm.color};font-size:10px;padding:1px 7px;">${esc(p.major)}</span>
            ${p.cat === 'announcement' ? '<span class="sticker st-amber" style="font-size:10px;">Announcement</span>' : ''}
          </div>
          <div class="subtle">${esc(p.time)}</div>
        </div>
      </div>
      <div class="flex items-center gap-6">
        ${p.anon ? '<span class="sticker st-soft">? Anonymous</span>' : (isMine ? `<button class="btn btn-surface btn-sm" data-edit-post="${p.id}">✎ Edit</button><button class="btn btn-surface btn-sm" data-del-post="${p.id}">Delete</button>` : (!compact ? `<button class="btn btn-sm ${isF ? 'btn-dark' : 'btn-surface'}" data-follow="${esc(p.author)}">${isF ? 'Following' : 'Follow'}</button>` : ''))}
        <button type="button" class="icon-btn cv-post-more-btn" style="width:28px;height:28px;font-size:15px;" data-post-sheet="${p.id}" aria-label="Post options" title="More options">⋯</button>
        ${(state.user?.role === 'founder' || state.user?.role === 'admin') ? `<button type="button" class="icon-btn" style="width:28px;height:28px;font-size:15px;" data-mod-post="${p.id}" title="Moderation Menu">⋮</button>` : ''}
      </div>
    </div>
    <p class="post-body">${esc(p.text)}</p>
    ${p.tags && p.tags.length ? `<div class="flex gap-6 wrap" style="margin-top:-2px;">${p.tags.map(t => `<span class="subtle" style="color:var(--accent);font-weight:800;">#${esc(t.replace(/^#/,''))}</span>`).join('')}</div>` : ''}
    ${!compact && p.photoImg ? `<img class="post-media-img" src="${cvSafeImgUrl(p.photoImg)}" alt="Post attachment">` : ''}
    ${p.voiceData ? `<div class="card-flat flex items-center gap-10" style="padding:10px 12px;background:var(--soft);margin-top:6px;"><span class="sticker st-blue" style="font-size:10.5px;">🎤 ${esc(p.voiceDur || 'Voice')}</span><audio controls src="${cvSafeMediaUrl(p.voiceData)}" style="flex:1;height:34px;min-width:140px;"></audio></div>` : ''}
    ${!compact && p.pdfName ? `<div class="post-pdf-pill"><div class="flex items-center gap-8"><span class="dm-pdf-ico">PDF</span><strong style="font-size:13px;">${esc(p.pdfName)}</strong></div><span class="sticker st-soft">Save-only</span></div>` : ''}
    ${!compact && p.photoCaption ? `<div class="post-photo"><span class="sticker st-amber" style="width:fit-content;margin-bottom:4px;">Study Photo</span><strong>${esc(p.photoCaption)}</strong></div>` : ''}
    ${p.poll ? `<div class="stack" style="gap:7px;">${p.poll.map(o => { const pct = totVotes ? Math.round((o.votes/totVotes)*100) : 0; return `<button class="poll-opt ${p.pickedPoll === o.id ? 'picked' : ''}" data-vp="${p.id}" data-vo="${o.id}"><div class="poll-fill" style="width:${pct}%"></div><span>${esc(o.label)}</span><span>${pct}%</span></button>`; }).join('')}<div class="subtle">${totVotes} votes · Live Poll</div></div>` : ''}
    <div class="post-actions">
      ${Object.entries(p.reactions || { '❤️': 0, '🔥': 0, '💡': 0 }).map(([em, ct]) => `<button type="button" class="act-pill ${p.myReaction === em ? 'liked' : ''}" data-react="${p.id}" data-em="${em}"><span class="cv-act-ico">${em}</span>${p.hideLikes && em === '❤️' ? '' : ` <span class="cv-cnt-wrap"><span class="cv-cnt-num" data-cnt>${ct}</span></span>`}</button>`).join('')}
      <button type="button" class="act-pill" data-open-cm="${p.id}"><span class="cv-act-ico">💬</span> <span class="cv-cnt-num">${p.comments.length}</span></button>
      <button type="button" class="act-pill ${p.reposted ? 'saved' : ''}" data-repost="${p.id}"><span class="cv-act-ico">↻</span> <span class="cv-cnt-wrap"><span class="cv-cnt-num" data-cnt>${p.reposts || 0}</span></span></button>
      <button type="button" class="act-pill ${saved ? 'saved' : ''}" data-save-post="${p.id}"><span class="cv-act-ico">🔖</span></button>
      <button class="act-pill" data-report="post:${p.id}" title="Report">⚑</button>
      ${(p.anon || p.dmsOff) ? `<span class="subtle" style="margin-inline-start:auto;font-weight:700;">DMs off</span>` : `<button class="act-pill" style="margin-inline-start:auto;" data-dm-name="${esc(p.author)}" data-dm-maj="${esc(p.major)}">✉ DM</button>`}
    </div>
  </article>`;
}

function renderFeed() {
  const tabs = [['for_you','All'],['following','Following'],['major','My Major'],['question','Questions'],['resource','Resources'],['announcement','Announcements'],['poll','Polls'],['anon','Anon']];
  const list = state.posts.filter(p => {
    if (state.feedTab === 'for_you') return true;
    if (state.feedTab === 'following') return !p.anon && (state.following || []).some(fn => String(fn || '').trim().toLowerCase() === String(p.author || '').trim().toLowerCase());
    if (state.feedTab === 'major') return p.major === state.major;
    if (state.feedTab === 'poll') return !!p.poll;
    if (state.feedTab === 'anon') return p.anon;
    return p.cat === state.feedTab;
  });
  const el = document.getElementById('view-feed');
  el.innerHTML = `
    ${state.globalAnnouncement ? `<div class="card-flat mb-12" style="background:var(--amber-soft);border-color:var(--border);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
      <div><span class="sticker st-dark" style="margin-inline-end:8px;">👑 Announcement</span><strong>${esc(state.globalAnnouncement)}</strong></div>
      ${state.user?.role === 'founder' ? `<button class="btn btn-surface btn-sm" id="btnClrAnnBanner">Clear</button>` : ''}
    </div>` : ''}
    <div class="feed-split">
      <div>
        ${(() => {
          const allStories = Array.isArray(state.stories) ? state.stories : [];
          const meName = String(state.user?.name || '').trim().toLowerCase();
          const meFirst = meName.split(' ')[0];
          const folSet = new Set((state.following || []).map(x => String(x || '').trim().toLowerCase()));
          const folFirsts = new Set((state.following || []).map(x => String(x || '').trim().toLowerCase().split(' ')[0]));
          const allowed = allStories.filter(s => {
            const sn = String(s.name || '').trim().toLowerCase();
            if (!sn) return false;
            if (meName && (sn === meName || sn === meFirst || (s.authorId && state.user?.id && s.authorId === state.user.id))) return true;
            return folSet.has(sn) || folFirsts.has(sn);
          });
          const groupedMap = new Map();
          allowed.forEach(s => {
            const gk = String(s.name || 'Student').trim().toLowerCase();
            if (!groupedMap.has(gk)) groupedMap.set(gk, { key: gk, name: s.name, init: s.init, major: s.major, items: [] });
            groupedMap.get(gk).items.push(s);
          });
          const storyGroups = Array.from(groupedMap.values());
          return `<div class="stories-card">
            <div class="flex items-center justify-between"><strong style="font-size:14px;">Stories · Following &amp; You</strong><span class="subtle">${storyGroups.length} ${storyGroups.length === 1 ? 'person' : 'people'}</span></div>
            <div class="stories-row">
              <button class="story-item" id="btnAddStory"><span class="story-ring add"><span class="story-avatar">+</span></span><span>+ Story</span></button>
              ${storyGroups.length ? storyGroups.map(g => {
                const latest = g.items[0];
                const allSeen = g.items.every(x => x.seen);
                const liveAv = typeof cvGetLiveAvatar === 'function' ? cvGetLiveAvatar(g.name, latest.img) : latest.img;
                const badge = g.items.length > 1 ? `<span style="position:absolute;bottom:-2px;right:-2px;background:var(--accent);color:#fff;font-size:9.5px;font-weight:900;min-width:17px;height:17px;border-radius:99px;display:flex;align-items:center;justify-content:center;border:1.5px solid var(--surface);padding:0 3px;">${g.items.length}</span>` : '';
                return `<button class="story-item" data-story="${latest.id}" title="${g.items.length} ${g.items.length === 1 ? 'story' : 'stories'}"><span class="story-ring" style="position:relative;--ring-color:${allSeen ? '#A8A29E' : mj(g.major).color};--ring-soft:${allSeen ? 'var(--soft)' : mj(g.major).soft};"><span class="story-avatar" style="${liveAv ? `background-image:url('${liveAv}');background-size:cover;background-position:center;color:transparent;` : ''}">${esc(g.init)}</span>${badge}</span><span>${esc(g.name)}</span></button>`;
              }).join('') : `<span class="subtle" style="align-self:center;font-size:12px;padding-inline-start:6px;">Follow students to see their 24h stories here.</span>`}
            </div>
          </div>`;
        })()}
        <div class="pill-row mb-12">
          ${tabs.map(([id,lb]) => `<button class="chip ${state.feedTab === id ? 'active' : ''}" data-ftab="${id}">${lb}</button>`).join('')}
          <button class="chip" style="border-color:var(--violet);color:var(--violet);" data-nav="qa">❓ Academic Q&A</button>
        </div>
        <div class="card mb-12 flex items-center justify-between gap-10">
          <span class="muted" style="font-size:13.5px;">Share notes, PDFs, polls, questions, or anonymous updates…</span>
          <button class="btn btn-accent btn-sm" id="feedNewPostBtn">+ Create Post</button>
        </div>
        <div class="stack">${list.length ? list.map(p => postCardHtml(p, false)).join('') : `<div class="card-flat muted">No posts in this filter.</div>`}</div>
      </div>
      <div class="stack">
        <div class="card"><strong>Trending on Campus</strong><div class="stack mt-12" style="gap:7px;">${(() => {
          const counts = {};
          (state.posts || []).forEach(p => (p.tags || []).forEach(t => { const k = '#' + t.replace(/^#/, ''); counts[k] = (counts[k] || 0) + 1; }));
          const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 4);
          return top.length ? top.map(([tag, c]) => `<div class="trend-row"><span>${esc(tag)}</span><span class="subtle">${c}</span></div>`).join('') : '<div class="subtle">No trending tags yet — add #hashtags when you post!</div>';
        })()}</div></div>
        ${(() => {
          const myPts = state.myScore || 0;
          const myNm = (state.user?.name || state.profile.name || 'You');
          const _bMap = new Map();
          const _bAdd = (nm, maj, pts, isMe) => {
            if (!nm || nm === 'Anonymous Student') return;
            const k = nm.trim().toLowerCase();
            const cur = _bMap.get(k) || { name: nm, maj: maj || 'ST', pts: 0, isMe: false };
            cur.pts = Math.max(cur.pts, Number(pts || 0));
            if (isMe) cur.isMe = true;
            _bMap.set(k, cur);
          };
          if (state.user) _bAdd(myNm, state.user.major || state.major, myPts, true);
          if (typeof PEER_PROFILES === 'object' && PEER_PROFILES) {
            Object.values(PEER_PROFILES).forEach(pr => {
              if (!pr || !pr.name) return;
              _bAdd(pr.name, pr.major, 0, state.user && pr.name.toLowerCase() === myNm.toLowerCase());
            });
          }
          (state.posts || []).forEach(pt => {
            if (!pt.author || pt.anon) return;
            const k = pt.author.trim().toLowerCase();
            const likes = pt.reactions ? Object.values(pt.reactions).reduce((a, b) => a + (Number(b) || 0), 0) : Number(pt.likes || 0);
            _bAdd(pt.author, pt.major, (_bMap.get(k)?.pts || 0) + 3 + likes, state.user && k === myNm.toLowerCase());
          });
          (state.qa || []).forEach(q => {
            if (!q.author) return;
            const k = q.author.trim().toLowerCase();
            _bAdd(q.author, q.major, (_bMap.get(k)?.pts || 0) + 5, state.user && k === myNm.toLowerCase());
          });
          const board = Array.from(_bMap.values()).sort((a, b) => b.pts - a.pts);
          const myRank = board.findIndex(x => x.isMe) + 1;
          const top3Cutoff = board[2] ? board[2].pts : 0;
          const gap = myRank <= 3 ? 0 : Math.max(1, top3Cutoff - myPts + 1);
          const rankLine = myRank <= 3
            ? `You are in Top 3 (#${myRank}) right now!`
            : `Rank #${myRank} · +${gap} pts to enter Top 3!`;
          const medals = ['🥇','🥈','🥉'];
          return `<div class="card" style="background:var(--amber-soft);border-color:var(--border);">
            <div class="flex items-center justify-between mb-8"><strong>Your Feed Score</strong><span class="sticker st-dark" id="top3Countdown">Next Top 3 (DZ) · --:--:--</span></div>
            <div class="flex items-center justify-between">
              <div><div style="font-size:26px;font-weight:950;">${myPts} pts</div><div class="subtle">${rankLine}</div></div>
              <button class="btn btn-dark btn-sm" id="btnSimTop3">Preview Pop-Up</button>
            </div>
          </div>
          <div class="card">
            <div class="flex items-center justify-between mb-12"><strong>Top 3 Right Now</strong><span class="sticker st-amber">Every 5h</span></div>
            <div class="stack" style="gap:7px;">
              ${board.slice(0, 3).map((u, idx) => `<button type="button" class="leader-row ${idx === 0 ? 'top' : ''}" ${u.isMe ? 'data-nav="profile"' : `data-view-profile="${esc(u.name)}" data-view-maj="${u.maj}"`}><strong>${medals[idx]} ${esc(u.name)}${u.isMe ? ' (You)' : ''}</strong><span class="sticker ${idx === 0 ? 'st-amber' : 'st-soft'}">${u.pts} pts</span></button>`).join('')}
              ${myRank > 3 ? `<div class="leader-row" style="border:1.5px dashed var(--accent);background:var(--accent-soft);cursor:default;"><strong>#${myRank} ${esc(myNm)} (You)</strong><span class="sticker st-blue">${myPts} pts</span></div>` : ''}
            </div>
          </div>`;
        })()}
        <div class="card" style="padding:12px;">
          <div class="flex items-center justify-between mb-8"><span class="sticker st-soft" style="font-size:10px;">Ad · External Partner</span><button type="button" class="link-btn" id="btnBuyAdFeed" style="font-size:11px;">📣 Promote Here</button></div>
          ${(state.partnerAds || []).slice(0, 1).map(ad => `<a href="${esc(ad.url)}" target="_blank" rel="noopener" style="display:block;text-decoration:none;color:inherit;"><strong style="font-size:13.5px;">${esc(ad.title)} ↗</strong><div class="subtle" style="margin-top:2px;">${esc(ad.text)}</div></a>`).join('') || '<div class="subtle">No active partner ads right now.</div>'}
        </div>
        <div class="card" style="padding:12px;">
          <div class="flex items-center justify-between mb-8"><strong style="font-size:13px;">Follow &amp; Contact</strong></div>
          <div class="flex gap-6 wrap">
            <a class="btn btn-surface btn-sm" style="padding:4px 9px;font-size:11.5px;" href="${esc((state.siteSocials||{}).instagram || 'https://www.instagram.com/campusvault_dz?lqvp=MTl4YTFuZ2xxZTdlOA%3D%3D')}" target="_blank" rel="noopener">📸 Instagram</a>
            <a class="btn btn-surface btn-sm" style="padding:4px 9px;font-size:11.5px;" href="${esc((state.siteSocials||{}).twitter || 'https://x.com/')}" target="_blank" rel="noopener">𝕏 Twitter</a>
            <a class="btn btn-surface btn-sm" style="padding:4px 9px;font-size:11.5px;" href="${esc((state.siteSocials||{}).youtube || 'https://youtube.com/')}" target="_blank" rel="noopener">▶️ YouTube</a>
            <a class="btn btn-surface btn-sm" style="padding:4px 9px;font-size:11.5px;" href="mailto:${esc((state.siteSocials||{}).gmail || 'moderator@campusvault.app')}">✉️ Email Mod</a>
          </div>
        </div>
      </div>
    </div>
  `;
  const baBtn = document.getElementById('btnBuyAdFeed'); if (baBtn) baBtn.addEventListener('click', openBuyAdModal);
  const clrAnn = document.getElementById('btnClrAnnBanner'); if (clrAnn) clrAnn.addEventListener('click', () => { state.globalAnnouncement = ''; saveState(); renderFeed(); toast('Announcement cleared'); });
  document.getElementById('feedNewPostBtn').addEventListener('click', () => requireAuth(openCreatePostModal));
  document.getElementById('btnAddStory').addEventListener('click', () => requireAuth(openCreateStoryModal));
  el.querySelectorAll('[data-ftab]').forEach(b => b.addEventListener('click', () => { state.feedTab = b.dataset.ftab; saveState(); renderFeed(); }));
  el.querySelectorAll('[data-story]').forEach(b => b.addEventListener('click', () => openStoryViewer(b.dataset.story)));
  const simBtn = document.getElementById('btnSimTop3');
  if (simBtn) simBtn.addEventListener('click', () => {
    openModal(`<div class="modal-head"><h3>🏆 New Top 3 Spotlight!</h3><button class="icon-btn" id="clTop3">×</button></div>
      ${(() => {
        const myPts = state.myScore || 0;
        const myNm = esc(state.user?.name || state.profile.name || 'You');
        return `<div class="card-flat" style="background:var(--amber-soft);text-align:center;padding:22px;">
          <div class="sticker st-dark mb-8">5-Hour Leaderboard Update</div>
          <h2 style="margin:6px 0;">Live Rankings</h2>
          <p class="muted" style="margin:0 0 10px;">Currently tracked: <strong>#1 ${myNm} (${myPts} pts)</strong>. More real students appear here as they post &amp; contribute!</p>
          <div class="sticker st-blue">🏆 Real Accounts Only</div>
        </div>`;
      })()}
      <button class="btn btn-accent mt-12" id="goTop3Feed" style="width:100%;">Keep Contributing to Climb</button>`);
    document.getElementById('clTop3').addEventListener('click', closeModal);
    document.getElementById('goTop3Feed').addEventListener('click', closeModal);
  });
  bindCommon(el);
}

function _cvUpdateAlgiersTop3Timer() {
  const el = document.getElementById('top3Countdown');
  if (!el) return;
  // Synced strictly to Algeria time (Africa/Algiers, UTC+1 — resets at 00:00, 05:00, 10:00, 15:00, 20:00 DZ)
  const DZ_OFFSET_MS = 3600 * 1000;
  const FIVE_H = 5 * 3600 * 1000;
  const dzNowMs = Date.now() + DZ_OFFSET_MS;
  const msInDay = ((dzNowMs % 86400000) + 86400000) % 86400000;
  const slotEnd = (Math.floor(msInDay / FIVE_H) + 1) * FIVE_H;
  const rem = Math.max(0, slotEnd - msInDay);
  const hh = String(Math.floor(rem / 3600000)).padStart(2, '0');
  const mm = String(Math.floor((rem % 3600000) / 60000)).padStart(2, '0');
  const ss = String(Math.floor((rem % 60000) / 1000)).padStart(2, '0');
  const str = `${hh}:${mm}:${ss}`;
  if (el.dataset.lastStr === str) return;
  const prev = el.dataset.lastStr || '';
  el.dataset.lastStr = str;
  el.innerHTML = `<span style="margin-right:4px;">Next Top 3 (DZ)</span>` + [...str].map((ch, idx) => {
    if (ch === ':') return `<span class="cv-roll-sep">:</span>`;
    const changed = prev[idx] !== ch;
    return `<span class="cv-roll-box"><span class="cv-roll-num ${changed ? 'slide' : ''}">${ch}</span></span>`;
  }).join('');
}
if (!window._cvTop3Ticker) {
  window._cvTop3Ticker = setInterval(_cvUpdateAlgiersTop3Timer, 1000);
}
