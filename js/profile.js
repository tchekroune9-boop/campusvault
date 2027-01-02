/* CampusVault: profile.js */
/* CampusVault: profile.js */
const PROFILE_THEMES = [
  {
    id: 'classic', name: 'Classic Paper', icon: '📄', task: 'Unlocked by default',
    progText: '1 / 1', pct: 100,
    cardBg: 'var(--surface)', cardText: 'var(--text)', mutedText: 'var(--muted)',
    borderColor: 'var(--border)', shadow: '0 3px 0 var(--border)',
    bannerBg: 'linear-gradient(135deg, #2563EB, #F59E0B, #E11D48, #1A1816)',
    badgeBg: '#FEF3C7', badgeText: '#1A1816', tag: 'Default'
  },
  {
    id: 'hollow', name: 'Hallownest', icon: '🦋', task: 'Invite 5 friends with your link',
    progText: '0 / 5', pct: 0,
    cardBg: '#0F172A', cardText: '#E2E8F0', mutedText: '#94A3B8',
    borderColor: '#93C5FD', shadow: '0 4px 0 #1E3A8A',
    bannerBg: 'linear-gradient(135deg, #020617 0%, #1E293B 45%, #3B82F6 100%)',
    badgeBg: '#1E293B', badgeText: '#BFDBFE', tag: '5 Invites'
  },
  {
    id: 'anime', name: 'Sakura Sunset', icon: '🌸', task: 'Spend 1 hour (60m) on CampusVault',
    progText: '0 / 60 min', pct: 0,
    cardBg: 'linear-gradient(180deg, #FFF1F2 0%, #FEF3C7 100%)', cardText: '#1A1816', mutedText: '#7F1D1D',
    borderColor: '#BE123C', shadow: '0 4px 0 #BE123C',
    bannerBg: 'linear-gradient(135deg, #FB7185 0%, #F472B6 45%, #F59E0B 100%)',
    badgeBg: '#FFE4E6', badgeText: '#9F1239', tag: '1h Active'
  },
  {
    id: 'tomjerry', name: 'Cartoon Chase', icon: '🧀', task: 'Reach 1,000 Followers',
    progText: '0 / 1,000', pct: 0,
    cardBg: '#FEF9C3', cardText: '#1A1816', mutedText: '#713F12',
    borderColor: '#DC2626', shadow: '0 4px 0 #0284C7',
    bannerBg: 'linear-gradient(135deg, #FACC15 0%, #EF4444 55%, #0284C7 100%)',
    badgeBg: '#FDE047', badgeText: '#1A1816', tag: '1K Followers'
  },
  {
    id: 'midnight', name: 'Midnight Ink', icon: '🌙', task: 'Spend 30 min on CampusVault',
    progText: '0 / 30 min', pct: 0,
    cardBg: '#18181B', cardText: '#F4F4F5', mutedText: '#A1A1AA',
    borderColor: '#38BDF8', shadow: '0 4px 0 #0EA5E9',
    bannerBg: 'linear-gradient(135deg, #09090B 0%, #1E3A8A 60%, #0EA5E9 100%)',
    badgeBg: '#27272A', badgeText: '#7DD3FC', tag: '30m Active'
  },
  {
    id: 'emerald', name: 'Forest Scholar', icon: '🍃', task: 'Invite 10 friends with your link',
    progText: '0 / 10', pct: 0,
    cardBg: '#ECFDF5', cardText: '#064E3B', mutedText: '#047857',
    borderColor: '#059669', shadow: '0 4px 0 #D97706',
    bannerBg: 'linear-gradient(135deg, #065F46 0%, #10B981 55%, #F59E0B 100%)',
    badgeBg: '#D1FAE5', badgeText: '#065F46', tag: '10 Invites'
  },
  {
    id: 'galaxy', name: 'Galaxy', icon: '🌌', task: 'Reach 100 real followers',
    cardBg: '#11112B', cardText: '#F5F3FF', mutedText: '#C4B5FD', borderColor: '#8B5CF6', shadow: '0 4px 0 #4C1D95',
    bannerBg: 'linear-gradient(135deg,#09090B 0%,#312E81 48%,#7C3AED 100%)', badgeBg: '#312E81', badgeText: '#DDD6FE', tag: '100 Followers'
  },
  {
    id: 'royal', name: 'Royal Gold', icon: '👑', task: 'Reach 250 real followers',
    cardBg: '#211A0B', cardText: '#FFFBEB', mutedText: '#FDE68A', borderColor: '#D97706', shadow: '0 4px 0 #92400E',
    bannerBg: 'linear-gradient(135deg,#1C1917 0%,#92400E 55%,#FBBF24 100%)', badgeBg: '#78350F', badgeText: '#FDE68A', tag: '250 Followers'
  },
  {
    id: 'cyber', name: 'Cyberpunk', icon: '⚡', task: 'Reach 500 real followers',
    cardBg: '#101827', cardText: '#ECFEFF', mutedText: '#67E8F9', borderColor: '#06B6D4', shadow: '0 4px 0 #7E22CE',
    bannerBg: 'linear-gradient(135deg,#09090B 0%,#164E63 48%,#A21CAF 100%)', badgeBg: '#164E63', badgeText: '#A5F3FC', tag: '500 Followers'
  },
  {
    id: 'inferno', name: 'Inferno', icon: '🔥', task: 'Reach 1,000 real followers',
    cardBg: '#240D0D', cardText: '#FFF7ED', mutedText: '#FDBA74', borderColor: '#EA580C', shadow: '0 4px 0 #991B1B',
    bannerBg: 'linear-gradient(135deg,#1C0707 0%,#991B1B 52%,#F97316 100%)', badgeBg: '#7F1D1D', badgeText: '#FED7AA', tag: '1K Followers'
  },
  {
    id: 'y2k', name: 'Y2K Campus', icon: '💿', task: 'Spend 15 min on CampusVault',
    progText: '0 / 15 min', pct: 0,
    cardBg: 'linear-gradient(180deg, #FFFFFF 0%, #EFF6FF 100%)', cardText: '#0F172A', mutedText: '#475569',
    borderColor: '#3B82F6', shadow: '0 4px 0 #2563EB',
    bannerBg: 'linear-gradient(135deg, #2563EB 0%, #60A5FA 52%, #A3E635 100%)',
    badgeBg: '#111827', badgeText: '#BEF264', tag: '15m Active'
  },
  {
    id: 'signal', name: 'Signal Green', icon: '📡', task: 'Spend 20 min on CampusVault',
    progText: '0 / 20 min', pct: 0,
    cardBg: 'linear-gradient(180deg, #F6F7EE 0%, #EDF2E1 100%)', cardText: '#1F2A14', mutedText: '#4B5A3A',
    borderColor: '#2E531A', shadow: '0 4px 0 #2E531A',
    bannerBg: 'linear-gradient(135deg, #1E3A10 0%, #3F6D22 55%, #BE185D 100%)',
    badgeBg: '#BE185D', badgeText: '#FFFFFF', tag: '20m Active'
  },
  {
    id: 'aero', name: 'Aero Glass', icon: '💠', task: 'Spend 45 min on CampusVault',
    progText: '0 / 45 min', pct: 0,
    cardBg: 'linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(224,242,254,0.88) 100%)', cardText: '#0C4A6E', mutedText: '#0369A1',
    borderColor: '#38BDF8', shadow: '0 6px 18px rgba(14,165,233,0.22)',
    bannerBg: 'linear-gradient(180deg, #7DD3FC 0%, #0EA5E9 52%, #0284C7 100%)',
    badgeBg: '#0284C7', badgeText: '#FFFFFF', tag: '45m Active'
  },
  {
    id: 'frontier', name: 'Frontier Slate', icon: '🧭', task: 'Invite 3 friends with your link',
    progText: '0 / 3', pct: 0,
    cardBg: '#F4F8FB', cardText: '#0F2B46', mutedText: '#486581',
    borderColor: '#1E4E79', shadow: '0 4px 0 #0F3D5E',
    bannerBg: 'linear-gradient(135deg, #0F3D5E 0%, #1E4E79 60%, #3B82A6 100%)',
    badgeBg: '#0F3D5E', badgeText: '#E0F2FE', tag: '3 Invites'
  },
  {
    id: 'softcyber', name: 'Soft Cyber', icon: '🌃', task: 'Spend 90 min on CampusVault',
    progText: '0 / 90 min', pct: 0,
    cardBg: 'linear-gradient(180deg, #13192D 0%, #0D1221 100%)', cardText: '#E2E8F0', mutedText: '#94A3B8',
    borderColor: '#38BDF8', shadow: '0 0 18px rgba(56,189,248,0.2)',
    bannerBg: 'linear-gradient(135deg, #0C1020 0%, #1E293B 48%, #4F46E5 100%)',
    badgeBg: '#38BDF8', badgeText: '#082F49', tag: '90m Active'
  },
  {
    id: 'nostalgia', name: 'Nostalgia Cream', icon: '📜', task: 'Reach 25 real followers',
    progText: '0 / 25', pct: 0,
    cardBg: 'linear-gradient(180deg, #FFF9EC 0%, #F5ECD7 100%)', cardText: '#3E1F1D', mutedText: '#6F4E37',
    borderColor: '#3E1F1D', shadow: '0 4px 0 #3E1F1D',
    bannerBg: 'linear-gradient(135deg, #3E1F1D 0%, #7C2D12 58%, #B45309 100%)',
    badgeBg: '#3E1F1D', badgeText: '#FDE68A', tag: '25 Followers'
  }
];

const FOLLOWER_BADGES = [
  { id:'rising', icon:'🌱', name:'Rising Student', goal:10, desc:'Reach 10 followers' },
  { id:'community', icon:'⭐', name:'Community Star', goal:25, desc:'Reach 25 followers' },
  { id:'popular', icon:'💎', name:'Popular Scholar', goal:50, desc:'Reach 50 followers' },
  { id:'celebrity', icon:'👑', name:'Campus Celebrity', goal:100, desc:'Reach 100 followers' },
  { id:'legend', icon:'🔥', name:'Campus Legend', goal:250, desc:'Reach 250 followers' },
  { id:'elite', icon:'🏆', name:'Elite Creator', goal:500, desc:'Reach 500 followers' },
  { id:'icon', icon:'🌟', name:'CampusVault Icon', goal:1000, desc:'Reach 1,000 followers' }
];
function getCampusBadges(followers) {
  const isOwner = state.user?.role === 'founder';
  const refs = Number(state.referrals || 0), streak = Number(state.streak || 0), minutes = Number(state.minutesSpent || 0);
  const raw = [
    ...FOLLOWER_BADGES.map(b => ({...b, done: isOwner || followers >= b.goal, progress: isOwner ? 100 : Math.min(100, Math.round(followers / b.goal * 100)), current: isOwner ? 'Owner 👑' : `${Math.min(followers,b.goal)} / ${b.goal}`})),
    {id:'ambassador',icon:'📣',name:'Campus Ambassador',desc:'Invite 5 new students',done:isOwner||refs>=5,progress:isOwner?100:Math.min(100,refs/5*100),current:isOwner?'Owner 👑':`${Math.min(refs,5)} / 5`},
    {id:'founder-sharer',icon:'⚡',name:'Founding Sharer',desc:'Invite 10 new students',done:isOwner||refs>=10,progress:isOwner?100:Math.min(100,refs/10*100),current:isOwner?'Owner 👑':`${Math.min(refs,10)} / 10`},
    {id:'streak-7',icon:'🔥',name:'7-Day Streak',desc:'Study on 7 different days',done:isOwner||streak>=7,progress:isOwner?100:Math.min(100,streak/7*100),current:isOwner?'Owner 👑':`${Math.min(streak,7)} / 7 days`},
    {id:'active-60',icon:'⏱️',name:'Campus Regular',desc:'Spend 60 minutes on CampusVault',done:isOwner||minutes>=60,progress:isOwner?100:Math.min(100,minutes/60*100),current:isOwner?'Owner 👑':`${Math.min(minutes,60)} / 60 min`}
  ];
  return raw;
}

// 12. COMPLETE STUDENT PROFILE
function renderProfile() {
  if (state.viewingPeer) {
    const vp = state.viewingPeer;
    const peer = { name: vp.name, handle: vp.handle || ('@' + vp.name.toLowerCase().replace(/[^a-z0-9]/g, '')), major: vp.major || 'ST', univ: vp.univ || 'CampusVault', bio: vp.bio || 'L1 CampusVault student.', followers: Number(vp.followers ?? 0), following: 0, streak: 'Student', badge: 'L1 Peer', isPrivate: false, theme: 'classic', ...(PEER_PROFILES[vp.name] || {}) };
    const pm = mj(peer.major);
    const pt = PROFILE_THEMES.find(t => t.id === (peer.theme || 'classic')) || PROFILE_THEMES[0];
    const isF = (state.following || []).some(fn => String(fn || '').trim().toLowerCase() === String(peer.name || '').trim().toLowerCase());
    const pLocked = peer.isPrivate && !isF;
    const pPosts = state.posts.filter(x => !x.anon && String(x.author || '').trim().toLowerCase() === String(peer.name || '').trim().toLowerCase());
    const pRes = state.resources.filter(r => r.major === peer.major).slice(0, 4);
    const elp = document.getElementById('view-profile');
    elp.innerHTML = `
      <div class="mb-12"><button class="btn btn-surface btn-sm" id="btnBackMyProfile">← Back to My Profile</button></div>
      <div class="card" style="padding:0;overflow:hidden;background:${pt.cardBg};color:${pt.cardText};border-color:${pt.borderColor};box-shadow:${pt.shadow};">
        <div class="profile-cover" style="${peer.bannerImg ? '' : `background:${pt.bannerBg};`}">${peer.bannerImg ? `<img src="${cvSafeImgUrl(peer.bannerImg)}" alt="Banner" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;">` : ''}</div>
        <div style="padding:0 20px 20px;">
          <div class="flex items-center justify-between wrap gap-10">
            <div class="profile-avatar-lg" style="overflow:hidden;background:${pm.color};border-color:${pt.borderColor};">${peer.avatarImg ? `<img src="${peer.avatarImg}" alt="Avatar" style="width:100%;height:100%;object-fit:cover;display:block;">` : esc(peer.name.slice(0,2).toUpperCase())}</div>
            <div class="flex gap-8 mt-8 wrap">
              <button class="btn ${isF ? 'btn-dark' : 'btn-accent'} btn-sm" id="btnPeerFollow">${isF ? 'Following ✓' : (peer.isPrivate ? 'Request Follow' : '+ Follow')}</button>
              <button class="btn btn-surface btn-sm" data-dm-name="${esc(peer.name)}" data-dm-maj="${esc(peer.major)}">✉ Message</button>
              <button class="btn btn-surface btn-sm" id="btnPeerBlock">${(state.profile.blocked||[]).includes(peer.name) ? 'Unblock' : 'Block'}</button>
              <button class="btn btn-surface btn-sm" data-report="user:${esc(peer.name)}">Report</button>
            </div>
          </div>
          <div class="flex items-center gap-8 wrap mt-8">
            <h2 style="margin:0;color:${pt.cardText};">${esc(peer.name)}</h2>${verBadge(peer.name)}
            <span style="font-size:13px;color:${pt.mutedText};">${esc(peer.handle)}</span>
            ${peer.isPrivate ? `<span class="sticker" style="background:${pt.badgeBg};color:${pt.badgeText};">🔒 Private</span>` : `<span class="sticker st-green">Public</span>`}
            ${pt.id !== 'classic' ? `<span class="sticker" style="background:${pt.badgeBg};color:${pt.badgeText};">${pt.icon} ${esc(pt.name)}</span>` : ''}
          </div>
          <div style="font-size:13.5px;color:${pt.mutedText};margin-top:6px;">${esc(peer.univ)} · <strong style="color:${pt.cardText};">${esc(peer.major)} · L1</strong></div>
          <p style="margin:6px 0 12px;font-size:14px;color:${pt.cardText};">${esc(peer.bio)}</p>
          <div class="flex items-center gap-12 wrap">
            ${pLocked ? `<span style="font-size:13px;color:${pt.mutedText};">🔒 Followers & Following hidden</span>` : `<button type="button" class="link-btn" id="btnPeerShowFollowers" style="font-size:13px;color:${pt.cardText};"><strong id="peerFolCnt">${peer.followers + (isF ? 1 : 0)}</strong> Followers</button><button type="button" class="link-btn" id="btnPeerShowFollowing" style="font-size:13px;color:${pt.cardText};"><strong id="peerFwingCnt">${peer.following}</strong> Following</button>`}
            <span class="sticker st-amber">🔥 ${esc(peer.streak)}</span>
            <span class="sticker" style="background:${pt.badgeBg};color:${pt.badgeText};">★ ${esc(peer.badge)}</span>
          </div>
        </div>
      </div>
      ${pLocked ? `<div class="card mt-16" style="text-align:center;padding:34px;">
        <div style="font-size:32px;margin-bottom:8px;">🔒</div>
        <h3 style="margin:0 0 6px;">This account is private</h3>
        <p class="muted" style="margin:0;">Tap <strong>Request Follow</strong> to unlock ${esc(peer.name)}'s posts, reposts, followers, and shared Vault files.</p>
      </div>` : `
        <div class="pill-row mt-16 mb-12">${[['posts','Posts'],['resources','Shared Resources']].map(([id,lb]) => `<button class="chip ${state.profileTab === id ? 'active' : ''}" data-ptab="${id}">${lb}</button>`).join('')}</div>
        <div class="stack">
          ${state.profileTab === 'resources' ? pRes.map(r => vaultRowHtml(r)).join('') : (pPosts.length ? pPosts.map(x => postCardHtml(x, true)).join('') : `<div class="card-flat muted">${esc(peer.name)} hasn't posted yet.</div>`)}
        </div>
      `}
    `;
    document.getElementById('btnBackMyProfile').addEventListener('click', () => { state.viewingPeer = null; renderProfile(); });
    const pFolBtn = document.getElementById('btnPeerShowFollowers');
    if (pFolBtn) pFolBtn.addEventListener('click', () => openFollowListModal(peer.name, 'followers'));
    const pFwingBtn = document.getElementById('btnPeerShowFollowing');
    if (pFwingBtn) pFwingBtn.addEventListener('click', () => openFollowListModal(peer.name, 'following'));
    if (typeof cvGetLiveFollowCounts === 'function') cvGetLiveFollowCounts(peer.name).then(c => { if (!c) return; const a = document.getElementById('peerFolCnt'); const b = document.getElementById('peerFwingCnt'); if (a) a.textContent = c.followers; if (b) b.textContent = c.following; });
    document.getElementById('btnPeerFollow').addEventListener('click', () => requireAuth(async () => {
      const btn = document.getElementById('btnPeerFollow');
      const targetName = String(peer.name || '').trim();
      if (!targetName) { toast('Cannot follow this profile.'); return; }
      if (state.user?.name && targetName.toLowerCase() === state.user.name.trim().toLowerCase()) { toast('You cannot follow yourself.'); return; }
      const i = state.following.findIndex(x => String(x || '').trim().toLowerCase() === targetName.toLowerCase());
      const nowFollowing = i < 0;
      if (btn) { btn.disabled = true; btn.textContent = nowFollowing ? 'Following...' : 'Removing...'; }
      if (nowFollowing) state.following.push(targetName);
      else state.following.splice(i, 1);
      saveState();
      if (typeof cvToggleFollowOnline === 'function') {
        const res = state.user?.isLocalTest ? { ok: true } : await cvToggleFollowOnline(targetName, nowFollowing);
        if (res && res.ok === false) {
          // revert if server refused
          if (nowFollowing) state.following = state.following.filter(x => String(x || '').trim().toLowerCase() !== targetName.toLowerCase());
          else state.following.push(targetName);
          saveState();
          renderProfile();
          toast('Follow failed: ' + (res.error || 'Try again'));
          return;
        }
      }
      toast(nowFollowing ? `Following ${peer.name}!` : `Unfollowed ${peer.name}`);
      renderProfile();
    }));
    const pb = document.getElementById('btnPeerBlock');
    if (pb) pb.addEventListener('click', () => {
      if (!Array.isArray(state.profile.blocked)) state.profile.blocked = [];
      const bi = state.profile.blocked.indexOf(peer.name);
      if (bi >= 0) { state.profile.blocked.splice(bi, 1); toast(`Unblocked ${peer.name}`); }
      else { state.profile.blocked.push(peer.name); toast(`Blocked ${peer.name}`); }
      saveState(); renderProfile();
    });
    elp.querySelectorAll('[data-ptab]').forEach(b => b.addEventListener('click', () => { state.profileTab = b.dataset.ptab; renderProfile(); }));
    bindCommon(elp);
    return;
  }
  const p = state.profile; const m = mj();
  if (!Array.isArray(p.unlockedThemes)) p.unlockedThemes = ['classic'];
  const activeTheme = PROFILE_THEMES.find(t => t.id === (p.theme || 'classic')) || PROFILE_THEMES[0];
  const myPosts = state.posts.filter(x => !x.anon && x.author === (state.user?.name || p.name));
  const myReposts = state.posts.filter(x => x.reposted);
  const el = document.getElementById('view-profile');
  const locked = p.isPrivate && state.viewProfileAsGuest;
  const followerCount = typeof p.followersCount === 'number' ? p.followersCount : 0;

  el.innerHTML = `
    <div class="card" style="padding:0;overflow:hidden;background:${activeTheme.cardBg};color:${activeTheme.cardText};border-color:${activeTheme.borderColor};box-shadow:${activeTheme.shadow};">
      <div class="profile-cover ${p.bannerMoving && !p.bannerImg ? 'moving' : ''}" style="${p.bannerImg ? '' : `background:${activeTheme.bannerBg};`}">
        ${p.bannerImg ? `<img src="${cvSafeImgUrl(p.bannerImg)}" alt="Profile banner" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;">` : ''}
        <div class="profile-cover-actions">
          ${!state.viewProfileAsGuest ? `
            <label class="btn btn-white btn-sm" style="cursor:pointer;">📷 Banner / GIF<input type="file" id="inpBannerFile" accept="image/*,.gif" style="display:none;"></label>
            <button class="btn btn-white btn-sm" id="btnToggleMoving">${p.bannerMoving ? 'Stop Motion' : '✨ Moving'}</button>
            ${p.bannerImg ? `<button class="btn btn-white btn-sm" id="btnClrBanner">Reset</button>` : ''}
          ` : ''}
          <button class="btn btn-white btn-sm" id="btnPrevGuest">${state.viewProfileAsGuest ? 'Exit Guest Preview' : 'Preview as Non-Follower'}</button>
        </div>
      </div>
      <div style="padding:0 20px 20px;">
        <div class="flex items-center justify-between wrap gap-10">
          <div class="pfp-wrap">
            <label class="profile-avatar-lg" for="inpAvatarFile" style="background:${m.color};border-color:${activeTheme.borderColor};cursor:${state.viewProfileAsGuest ? 'default' : 'pointer'};overflow:hidden;" title="Click to upload profile picture or GIF">
              ${p.avatarImg ? `<img src="${p.avatarImg}" alt="Profile picture" style="width:100%;height:100%;object-fit:cover;display:block;">` : esc(p.name.slice(0,2).toUpperCase())}
            </label>
            ${!state.viewProfileAsGuest ? `<label class="pfp-cam-badge" for="inpAvatarFile" title="Change PFP">📷</label><input type="file" id="inpAvatarFile" accept="image/*,.gif" style="display:none;">` : ''}
          </div>
          <div class="flex gap-6 wrap mt-8">
            ${state.viewProfileAsGuest
              ? `<button class="btn btn-accent btn-sm" id="btnReqFollow">${p.isPrivate ? (p.reqSent ? 'Requested ✓' : 'Request Follow') : 'Follow'}</button>`
              : `
                <label class="btn btn-surface btn-sm" for="inpAvatarFile" style="cursor:pointer;">📷 Change PFP</label>
                <button class="btn btn-surface btn-sm" id="btnTogglePrivate">${p.isPrivate ? '🔒 Private' : '🌐 Public'}</button>
                <button class="btn btn-surface btn-sm" id="btnOpenThemes">🎨 Theme</button>
                <button class="btn btn-surface btn-sm" data-nav="settings">⚙ Settings & Support</button>
              `}
          </div>
        </div>
        <div class="flex items-center gap-8 wrap mt-8">
          <h2 style="margin:0;color:${activeTheme.cardText};">${esc(p.name)}</h2>
          <span style="font-size:13px;color:${activeTheme.mutedText};">${esc(p.handle)}</span>
          ${state.user?.role === 'founder' ? `<span class="sticker st-dark">👑 Founder</span>` : (state.user?.role === 'admin' ? `<span class="sticker st-blue">🛡️ Admin</span>` : '')}
          ${p.isPrivate ? `<span class="sticker" style="background:${activeTheme.badgeBg};color:${activeTheme.badgeText};">🔒 Private</span>` : `<span class="sticker st-green">Public</span>`}
          ${activeTheme.id !== 'classic' ? `<span class="sticker" style="background:${activeTheme.badgeBg};color:${activeTheme.badgeText};">${activeTheme.icon} ${esc(activeTheme.name)}</span>` : ''}
        </div>
        <div style="font-size:13.5px;color:${activeTheme.mutedText};margin-top:6px;">${esc(p.univ)} · <strong style="color:${activeTheme.cardText};">${esc(m.code)} · L1</strong></div>
        <p style="margin:6px 0 8px;font-size:14px;color:${activeTheme.cardText};">${esc(p.bio)}</p>
        <div class="flex items-center gap-8 wrap mb-12">
          ${state.studyStatus && state.studyStatus.text && (!state.studyStatus.expiresAt || state.studyStatus.expiresAt > Date.now())
            ? `<span class="status-pill-live">${esc(state.studyStatus.text)} <span style="opacity:.65;font-weight:700;">· 2h</span></span>`
            : ''}
          ${!state.viewProfileAsGuest ? `<button type="button" class="btn btn-surface btn-sm" id="btnSetStatus" style="font-size:11.5px;padding:3px 10px;">📚 ${state.studyStatus?.text ? 'Update Status' : 'Set Studying Status'}</button>` : ''}
          ${(state.bioLinks || []).map(lk => {
            const pIco = lk.platform === 'instagram' ? '📸' : (lk.platform === 'twitter' ? '𝕏' : (lk.platform === 'youtube' ? '▶️' : '🔗'));
            return `<a class="bio-link-pill" href="${esc(lk.url)}" target="_blank" rel="noopener">${pIco} ${esc(lk.label)}</a>`;
          }).join('')}
          ${!state.viewProfileAsGuest ? `<button type="button" class="btn btn-surface btn-sm" id="btnAddBioLink" style="font-size:11.5px;padding:3px 10px;">+ Social Link</button><button type="button" class="btn btn-accent btn-sm" id="btnInviteFriends" style="font-size:11.5px;padding:3px 10px;">🎁 Invite (${state.referrals||0}/10)</button>${state.verifyStatus==='verified' ? `<span class="sticker st-blue">✓ Verified Student</span>` : (state.verifyStatus==='pending' ? `<span class="sticker st-amber">⏳ ID Under Review</span>` : `<button type="button" class="btn btn-surface btn-sm" id="btnVerifyId" style="font-size:11.5px;padding:3px 10px;">🪪 Optional: Trusted Badge</button>`)}` : ''}
        </div>
        <div class="flex items-center gap-12 wrap">
          ${locked
            ? `<span style="font-size:13px;color:${activeTheme.mutedText};">🔒 Followers & Following hidden</span>`
            : `<button type="button" class="link-btn" id="btnShowFollowers" style="font-size:13px;color:${activeTheme.cardText};"><strong>${followerCount}</strong> Followers</button>
               <button type="button" class="link-btn" id="btnShowFollowing" style="font-size:13px;color:${activeTheme.cardText};"><strong>${state.following.length}</strong> Following</button>`}
          <span class="sticker st-amber">🔥 ${state.streak || 0}-Day Streak</span>
          ${(state.referrals||0) >= 10 ? `<span class="sticker st-dark">⚡ Founding Sharer (10+)</span>` : ((state.referrals||0) >= 5 ? `<span class="sticker st-blue">📣 Campus Ambassador (5+)</span>` : '')}
          <span class="sticker" style="background:${activeTheme.badgeBg};color:${activeTheme.badgeText};">★ Helper Badge</span>
        </div>
      </div>
    </div>

    ${locked ? `<div class="card mt-16" style="text-align:center;padding:36px;">
      <div style="font-size:34px;margin-bottom:8px;">🔒</div>
      <h3 style="margin:0 0 6px;">This account is private</h3>
      <p class="muted" style="margin:0 0 14px;">Follow to see ${esc(p.name)}'s posts, reposts, followers, following, shared resources, and saved collections.</p>
      <button class="btn btn-accent btn-sm" id="btnReqFollowCard">${p.reqSent ? 'Follow Request Sent ✓' : 'Send Follow Request'}</button>
    </div>` : `
      <div class="pill-row mt-16 mb-12">
        ${[['posts','Posts'],['reposts','↻ Reposts'],['saved','🔖 Saved'],['resources','Shared Resources'],['badges','Badges & Activity'],['stickers','🏷 Stickers'],['themes','🎨 Themes']].map(([id,lb]) => `<button class="chip ${state.profileTab === id || (id === 'saved' && state.profileTab === 'collections') ? 'active' : ''}" data-ptab="${id}">${lb}</button>`).join('')}
      </div>
      <div class="stack">
        ${state.profileTab === 'posts' ? (myPosts.length ? myPosts.map(x => postCardHtml(x, true)).join('') : `<div class="card-flat muted">No public posts yet.</div>`) : ''}
        ${state.profileTab === 'reposts' ? (myReposts.length ? myReposts.map(x => postCardHtml(x, true)).join('') : `<div class="card-flat muted">No reposts yet — tap ↻ on any post in Campus Feed to repost it here.</div>`) : ''}
        ${state.profileTab === 'resources' ? state.resources.filter(r => r.major === m.code).slice(0,4).map(r => vaultRowHtml(r)).join('') : ''}
        ${(state.profileTab === 'saved' || state.profileTab === 'collections') ? (() => {
          const savedItems = (state.savedRes || []).map(id => state.resources.find(x => x.id === id)).filter(Boolean);
          return `<div class="stack" style="gap:12px;">
            <div class="card-flat">
              <div class="flex items-center justify-between wrap gap-8 mb-8">
                <div><strong>🔖 Saved PDFs &amp; Exams (${savedItems.length})</strong><div class="subtle">Open any saved PDF here or inside Study Space</div></div>
                <button type="button" class="btn btn-surface btn-sm" data-nav="vault">Browse Vault →</button>
              </div>
              <div class="stack" style="gap:7px;">
                ${savedItems.length ? savedItems.map(r => `<div class="vault-row" style="align-items:center;">
                  <div style="flex:1;min-width:0;cursor:pointer;" data-prev-res="${r.id}">
                    <strong style="font-size:13.5px;">${esc(r.title)}</strong>
                    <div class="subtle">${esc(r.major)} · ${esc(r.type)} · ${esc(r.year || '')}</div>
                  </div>
                  <div class="flex gap-6">
                    <button type="button" class="btn btn-dark btn-sm" data-prev-res="${r.id}">Open</button>
                    <button type="button" class="btn btn-surface btn-sm" data-save-res="${r.id}" title="Remove from Saved">✕</button>
                  </div>
                </div>`).join('') : `<div class="subtle">Nothing saved yet — tap 🔖 on any PDF in Vault or Majors to save it here.</div>`}
              </div>
            </div>
            <div class="card-flat">
              <div class="flex items-center justify-between wrap gap-8 mb-8">
                <strong>📁 Folders &amp; Collections</strong>
                <button type="button" class="btn btn-accent btn-sm" data-nav="collections">Manage Folders →</button>
              </div>
              <div class="stack" style="gap:7px;">
                ${(state.collections || []).map(c => `<div class="card-flat flex justify-between" style="padding:9px 12px;"><strong>📁 ${esc(c.name)}</strong><span class="subtle">${esc(c.privacy)} · ${c.items.length} items</span></div>`).join('')}
              </div>
            </div>
          </div>`;
        })() : ''}
        ${state.profileTab === 'badges' ? `<div class="stack" style="gap:12px;">
          <div class="card-flat" style="background:var(--amber-soft);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <div style="flex:1;min-width:200px;">
              <strong style="font-size:14px;">🎁 Invite Friends → Unlock Rewards</strong>
              <div class="subtle">5 verified joins unlock Campus Ambassador · 10 unlock Founding Sharer.</div>
              <div class="theme-prog" style="height:8px;margin-top:6px;"><span style="width:${Math.min(100, (state.referrals||0)*10)}%;"></span></div>
              <div class="subtle">${state.referrals||0} / 10 verified joins</div>
            </div>
            <button type="button" class="btn btn-accent btn-sm" id="btnOpenRefCard">Share Link</button>
          </div>
          <div class="flex items-center justify-between wrap gap-8"><strong>🏅 Achievement Collection</strong><span class="sticker st-dark">${getCampusBadges(followerCount).filter(b=>b.done).length} / ${getCampusBadges(followerCount).length} unlocked</span></div>
          <div class="grid-3">${getCampusBadges(followerCount).map(b => `<div class="card-flat" style="opacity:${b.done?1:.78};border:1px solid ${b.done?'var(--accent)':'var(--border)'};">
            <div class="flex items-center justify-between gap-6"><span style="font-size:25px;filter:${b.done?'none':'grayscale(1)'};">${b.icon}</span><span class="sticker ${b.done?'st-green':'st-soft'}">${b.done?'Unlocked':'Locked'}</span></div>
            <strong style="display:block;margin-top:7px;font-size:13px;">${esc(b.name)}</strong><div class="subtle" style="font-size:11px;min-height:30px;">${esc(b.desc)}</div>
            <div class="theme-prog" style="margin-top:7px;"><span style="width:${b.done?100:b.progress}%;"></span></div><div class="subtle" style="font-size:10.5px;margin-top:4px;">${esc(b.current)}</div>
          </div>`).join('')}</div>
          <div class="subtle">Follower achievements use the real follower count from Supabase. They cannot be unlocked by following other accounts.</div>
        </div>` : ''}
        ${state.profileTab === 'stickers' ? `<div class="card stack" style="gap:12px;">
          <div class="flex items-center justify-between wrap gap-8">
            <div><strong style="font-size:15px;">🏷 My Custom Stickers</strong><div class="subtle" style="font-size:12px;">Upload images or GIFs here — tap them anytime in Private DMs or as reactions!</div></div>
            <label class="btn btn-accent btn-sm" style="cursor:pointer;">+ Add Sticker<input type="file" id="profAddStickerInp" accept="image/*" hidden></label>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:10px;">
            ${(state.customStickers || []).map((st, idx) => `<div class="card-flat" style="padding:6px;text-align:center;position:relative;">
              <img src="${cvSafeImgUrl(st.dataUrl)}" alt="${esc(st.name || 'Sticker')}" style="width:100%;height:72px;object-fit:contain;display:block;border-radius:8px;">
              <div class="subtle" style="font-size:10.5px;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(st.name || 'Sticker')}</div>
              <button type="button" class="icon-btn" data-del-sticker="${idx}" title="Delete sticker" style="position:absolute;top:2px;right:2px;width:20px;height:20px;font-size:11px;">×</button>
            </div>`).join('') || '<div class="subtle" style="grid-column:1/-1;text-align:center;padding:18px;">No custom stickers yet — tap <strong>+ Add Sticker</strong> above!</div>'}
          </div>
        </div>` : ''}
        ${state.profileTab === 'themes' ? `
          <div class="card-flat mb-8" style="background:var(--amber-soft);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
            <div><strong style="font-size:13.5px;">🎨 Unlockable Profile Themes</strong><div class="subtle">Unlock themes through real followers, verified invites, and CampusVault activity.</div></div>
            <span class="sticker st-dark">${state.user?.role === 'founder' ? `${PROFILE_THEMES.length} / ${PROFILE_THEMES.length} Unlocked 👑` : `${p.unlockedThemes.length} / ${PROFILE_THEMES.length} Unlocked`}</span>
          </div>
          ${_previewThemeId ? `<div class="card-flat mb-8" style="background:var(--accent-soft);display:flex;align-items:center;justify-content:space-between;gap:8px;"><strong>👁 Previewing theme site-wide</strong><button type="button" class="btn btn-dark btn-sm" id="btnExitThemePrev">Exit Preview</button></div>` : ''}
          <div class="theme-grid">
            ${PROFILE_THEMES.map(t => {
              const st = getThemeProgress(t.id);
              const isUnl = state.user?.role === 'founder' || st.done || p.unlockedThemes.includes(t.id);
              const isEq = (p.theme || 'classic') === t.id;
              const isPrev = _previewThemeId === t.id;
              return `<div class="theme-card ${isEq ? 'equipped' : ''}">
                <div class="theme-swatch-band" style="background:${t.bannerBg};color:#fff;border-color:${t.borderColor};">
                  <span>${t.icon} ${esc(t.name)}</span>
                  <span class="sticker" style="background:rgba(255,255,255,0.92);color:#1A1816;font-size:9.5px;">${esc(t.tag)}</span>
                </div>
                <div style="padding:11px;display:flex;flex-direction:column;gap:6px;flex:1;">
                  <div style="font-size:12px;font-weight:800;">Task: ${esc(t.task)}</div>
                  <div class="theme-prog"><span style="width:${isUnl ? 100 : st.pct}%;"></span></div>
                  <div class="subtle" style="font-size:11px;">${isUnl ? 'Unlocked ✓' : st.text}</div>
                  <div class="flex gap-6 mt-8" style="margin-top:auto;">
                    ${isUnl
                      ? `<button type="button" class="btn ${isEq ? 'btn-dark' : 'btn-accent'} btn-sm" style="flex:1;" data-equip-theme="${t.id}">${isEq ? 'Active Site-Wide ✓' : 'Use Site-Wide'}</button>`
                      : `<button type="button" class="btn btn-surface btn-sm" style="flex:1;" disabled>🔒 Locked</button><button type="button" class="btn btn-accent btn-sm" data-preview-theme="${t.id}">${isPrev ? 'Previewing' : '👁 Try'}</button>`}
                  </div>
                </div>
              </div>`;
            }).join('')}
          </div>` : ''}
      </div>
    `}
  `;

  document.getElementById('btnPrevGuest').addEventListener('click', () => { state.viewProfileAsGuest = !state.viewProfileAsGuest; renderProfile(); });
  const bf = document.getElementById('inpBannerFile');
  if (bf) bf.addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { p.bannerImg = r.result; saveState(); if (typeof cvSaveProfileMedia === 'function') cvSaveProfileMedia(); renderProfile(); toast('Banner saved to your account!'); };
    r.readAsDataURL(f);
  });
  const af = document.getElementById('inpAvatarFile');
  if (af) af.addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { p.avatarImg = r.result; saveState(); if (typeof cvSaveProfileMedia === 'function') cvSaveProfileMedia(); renderProfile(); toast('Profile photo saved to your account!'); };
    r.readAsDataURL(f);
  });
  const tm = document.getElementById('btnToggleMoving');
  if (tm) tm.addEventListener('click', () => { p.bannerImg = ''; p.bannerMoving = !p.bannerMoving; saveState(); renderProfile(); toast(p.bannerMoving ? 'Animated banner ON' : 'Animated banner OFF'); });
  const cb = document.getElementById('btnClrBanner');
  if (cb) cb.addEventListener('click', () => { p.bannerImg = ''; saveState(); if (typeof cvSaveProfileMedia === 'function') cvSaveProfileMedia(); renderProfile(); });
  const tp = document.getElementById('btnTogglePrivate');
  if (tp) tp.addEventListener('click', () => {
    p.isPrivate = !p.isPrivate;
    saveState(); renderProfile();
    toast(p.isPrivate ? 'Account is now Private (posts, reposts & followers hidden from non-followers)' : 'Account is now Public');
  });
  const stB = document.getElementById('btnSetStatus');
  if (stB) stB.addEventListener('click', () => {
    openModal(`<div class="modal-head"><h3>📚 Currently Studying (2h)</h3><button class="icon-btn" id="clStS">×</button></div>
      <form id="stSF" class="stack">
        <input class="input" id="stSInp" value="${esc(state.studyStatus?.text || '')}" placeholder="e.g. 📚 Revising Analyse 1 · Table 4">
        <div class="pill-row">${['📚 Revising Analyse 1 · Table 4','⚡ Grinding Physique TD 3','🧠 120 Anatomie QCMs','☕ Coffee break · Amphi A'].map(p => `<button type="button" class="chip" data-pick-st="${esc(p)}">${esc(p)}</button>`).join('')}</div>
        <div class="flex gap-8"><button type="button" class="btn btn-surface" id="clrStS" style="flex:1;">Clear</button><button class="btn btn-accent" type="submit" style="flex:1;">Set for 2 Hours</button></div>
      </form>`);
    document.getElementById('clStS').addEventListener('click', closeModal);
    document.getElementById('clrStS').addEventListener('click', () => { state.studyStatus = null; saveState(); closeModal(); renderProfile(); toast('Status cleared'); });
    document.querySelectorAll('[data-pick-st]').forEach(b => b.addEventListener('click', () => { document.getElementById('stSInp').value = b.dataset.pickSt; }));
    document.getElementById('stSF').addEventListener('submit', e => {
      e.preventDefault();
      const v = document.getElementById('stSInp').value.trim();
      state.studyStatus = v ? { text: v, expiresAt: Date.now() + 2*3600000 } : null;
      saveState(); closeModal(); renderAll(); toast('Live studying status updated (expires in 2h)!');
    });
  });
  const blB = document.getElementById('btnAddBioLink');
  if (blB) blB.addEventListener('click', () => {
    openModal(`<div class="modal-head"><h3>🔗 Add Social Link to Bio</h3><button class="icon-btn" id="clBl">×</button></div>
      <form id="blF" class="stack">
        <select class="select" id="blPlat">
          <option value="instagram">📸 Instagram</option>
          <option value="twitter">𝕏 X / Twitter</option>
          <option value="youtube">▶️ YouTube</option>
          <option value="link">🔗 Custom Link</option>
        </select>
        <input class="input" id="blLbl" required placeholder="@username or channel name">
        <input class="input" id="blUrl" type="url" placeholder="Optional full URL (auto-filled for IG/X/YT)">
        <button class="btn btn-accent" type="submit">Add to Profile Bio</button>
      </form>`);
    document.getElementById('clBl').addEventListener('click', closeModal);
    document.getElementById('blF').addEventListener('submit', e => {
      e.preventDefault();
      const plat = document.getElementById('blPlat').value;
      const lbl = document.getElementById('blLbl').value.trim();
      const cleanHandle = lbl.replace(/^@/, '');
      let url = document.getElementById('blUrl').value.trim();
      if (!url) {
        if (plat === 'instagram') url = 'https://www.instagram.com/' + encodeURIComponent(cleanHandle);
        else if (plat === 'twitter') url = 'https://x.com/' + cleanHandle;
        else if (plat === 'youtube') url = 'https://youtube.com/@' + cleanHandle;
        else url = 'https://campusvault.app';
      }
      if (!Array.isArray(state.bioLinks)) state.bioLinks = [];
      state.bioLinks.push({ platform: plat, label: lbl, url });
      saveState(); closeModal(); renderProfile(); toast('Social link added to your bio!');
    });
  });
  const openRefModal = () => {
    const refs = state.referrals || 0;
    const inviteUrl = new URL(window.location.pathname || '/', window.location.origin);
    inviteUrl.searchParams.set('ref', (p.handle || state.profile?.handle || '').replace(/^@/, '').toLowerCase());
    const link = inviteUrl.toString();
    openModal(`<div class="modal-head"><h3>🎁 Invite Friends & Unlock Banners</h3><button class="icon-btn" id="clRef">×</button></div>
      <div class="card-flat mb-12" style="background:var(--amber-soft);text-align:center;">
        <div style="font-size:26px;font-weight:950;">${refs} / 10 Joined</div>
        <div class="subtle">When a new student creates an account using your link, the join is added to your total. 5 joins → <strong>📣 Campus Ambassador Banner</strong> · 10 joins → <strong>⚡ Founding Sharer Gold Banner</strong></div>
        <div class="theme-prog" style="height:8px;margin-top:8px;"><span style="width:${Math.min(100, refs*10)}%;"></span></div>
      </div>
      <div class="flex gap-8 mb-12">
        <input class="input" readonly value="${esc(link)}" id="refLinkInp">
        <button type="button" class="btn btn-accent btn-sm" id="copyRefBtn">Copy</button>
      </div>
      <div class="flex gap-8">
        
      </div>`);
    document.getElementById('clRef').addEventListener('click', closeModal);
    document.getElementById('copyRefBtn').addEventListener('click', () => {
      try { navigator.clipboard.writeText(link); } catch {}
      toast('Invite link copied!');
    });
  };
  const vBtn = document.getElementById('btnVerifyId'); if (vBtn) vBtn.addEventListener('click', openVerifyIdModal);
  const refBtn = document.getElementById('btnInviteFriends'); if (refBtn) refBtn.addEventListener('click', openRefModal);
  const refCardBtn = document.getElementById('btnOpenRefCard'); if (refCardBtn) refCardBtn.addEventListener('click', openRefModal);
  const ot = document.getElementById('btnOpenThemes');
  if (ot) ot.addEventListener('click', () => { state.profileTab = 'themes'; saveState(); renderProfile(); });

  const reqAction = () => {
    if (p.isPrivate) { p.reqSent = !p.reqSent; saveState(); renderProfile(); toast(p.reqSent ? 'Follow request sent!' : 'Follow request canceled'); }
    else toast('Now following!');
  };
  const rf = document.getElementById('btnReqFollow'); if (rf) rf.addEventListener('click', reqAction);
  const rfc = document.getElementById('btnReqFollowCard'); if (rfc) rfc.addEventListener('click', reqAction);

  const sfol = document.getElementById('btnShowFollowers');
  if (sfol) sfol.addEventListener('click', () => openFollowListModal(p.name, 'followers'));
  const sfing = document.getElementById('btnShowFollowing');
  if (sfing) sfing.addEventListener('click', () => openFollowListModal(p.name, 'following'));
  
  const stInp = document.getElementById('profAddStickerInp');
  if (stInp) stInp.addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    if (!Array.isArray(state.customStickers)) state.customStickers = [];
    const rd = new FileReader();
    rd.onload = () => {
      const saveSticker = url => {
        state.customStickers.unshift({ id: 'stk' + Date.now(), name: (f.name || 'Sticker').replace(/\.[^.]+$/, '').slice(0, 18), dataUrl: url });
        saveState(); renderProfile(); toast('Sticker added! Use it inside DMs.');
      };
      if (f.type === 'image/gif' || f.size < 180000) { saveSticker(rd.result); return; }
      const im = new Image();
      im.onload = () => {
        const sc = Math.min(1, 180 / Math.max(im.width, im.height));
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(im.width * sc));
        cv.height = Math.max(1, Math.round(im.height * sc));
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        saveSticker(cv.toDataURL('image/webp', 0.86));
      };
      im.onerror = () => saveSticker(rd.result);
      im.src = rd.result;
    };
    rd.readAsDataURL(f);
  });
  el.querySelectorAll('[data-del-sticker]').forEach(b => b.addEventListener('click', () => {
    const idx = Number(b.dataset.delSticker);
    if (Array.isArray(state.customStickers)) state.customStickers.splice(idx, 1);
    saveState(); renderProfile(); toast('Sticker removed', 'info');
  }));
  el.querySelectorAll('[data-ptab]').forEach(b => b.addEventListener('click', () => { state.profileTab = b.dataset.ptab; saveState(); renderProfile(); }));
  const exPr = document.getElementById('btnExitThemePrev');
  if (exPr) exPr.addEventListener('click', () => { _previewThemeId = null; applyTheme(); renderProfile(); toast('Exited theme preview'); });
  el.querySelectorAll('[data-equip-theme]').forEach(b => b.addEventListener('click', () => {
    const tid = b.dataset.equipTheme;
    const st = getThemeProgress(tid);
    if (state.user?.role !== 'founder' && !st.done && !p.unlockedThemes.includes(tid)) { toast('Complete the task to unlock this theme!'); return; }
    _previewThemeId = null;
    p.theme = tid;
    p.bannerImg = '';
    saveState(); applyTheme(); renderProfile();
    const th = PROFILE_THEMES.find(x => x.id === p.theme);
    toast(`Applied ${th ? th.name : 'theme'} across the whole site!`);
  }));
  el.querySelectorAll('[data-preview-theme]').forEach(b => b.addEventListener('click', () => {
    _previewThemeId = b.dataset.previewTheme;
    applyTheme(); renderProfile();
    const th = PROFILE_THEMES.find(x => x.id === _previewThemeId);
    toast(`Previewing ${th ? th.name : 'theme'} (complete task to keep it!)`);
  }));
  bindCommon(el);
}


async function openFollowListModal(ownerName, kind) {
  const title = kind === 'followers' ? 'Followers' : 'Following';
  const myName = String(state.user?.name || '').trim().toLowerCase();
  const isFolFn = nm => state.following.some(x => String(x || '').trim().toLowerCase() === String(nm || '').trim().toLowerCase());
  const renderRows = (names) => {
    if (!names.length) return `<div class="subtle" style="padding:18px;text-align:center;">No ${title.toLowerCase()} yet.</div>`;
    return names.map(n => {
      const peerObj = (typeof PEER_PROFILES === 'object' && PEER_PROFILES[n]) ? PEER_PROFILES[n] : null;
      const mjCode = peerObj?.major || 'ST';
      const mjColor = (typeof mj === 'function' && mj(mjCode)?.color) ? mj(mjCode).color : '#2563EB';
      const isMe = myName && n.trim().toLowerCase() === myName;
      const isF = isFolFn(n);
      const btnLbl = isF ? 'Following' : (kind === 'followers' ? 'Follow Back' : '+ Follow');
      return `<div class="vault-row" style="gap:10px;align-items:center;">
        <button type="button" class="flex items-center gap-10" data-open-fol-prof="${esc(n)}" data-open-fol-maj="${esc(mjCode)}" style="flex:1;min-width:0;background:none;border:0;padding:0;text-align:left;cursor:pointer;color:inherit;">
          <span class="avatar" style="width:36px;height:36px;font-size:12px;flex-shrink:0;background:${mjColor};">${esc(n.slice(0,2).toUpperCase())}</span>
          <div style="min-width:0;">
            <strong style="display:block;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(n)}</strong>
            <span class="subtle" style="font-size:11.5px;">${esc(mjCode)} · Tap to view profile</span>
          </div>
        </button>
        ${isMe ? '<span class="sticker st-soft">You</span>' : `<button type="button" class="btn ${isF ? 'btn-dark' : 'btn-accent'} btn-sm" data-modal-follow="${esc(n)}">${btnLbl}</button>`}
      </div>`;
    }).join('');
  };

  openModal(`<div class="modal-head"><h3>${esc(ownerName)} · ${title}</h3><button class="icon-btn" id="clFol">×</button></div>
    <div id="folListBody" class="stack" style="gap:8px;max-height:380px;overflow-y:auto;"><div class="subtle" style="padding:18px;text-align:center;">Loading ${title.toLowerCase()}...</div></div>`);
  const cl = document.getElementById('clFol');
  if (cl) cl.addEventListener('click', closeModal);

  let names = [];
  if (typeof cvGetFollowListOnline === 'function') {
    names = await cvGetFollowListOnline(ownerName, kind);
  }
  if (!names.length && kind === 'following' && myName && ownerName.trim().toLowerCase() === myName) {
    names = [...state.following];
  }

  const body = document.getElementById('folListBody');
  if (!body) return;
  body.innerHTML = renderRows(names);

  const wire = () => {
    body.querySelectorAll('[data-open-fol-prof]').forEach(el => {
      el.addEventListener('click', () => {
        const nm = el.dataset.openFolProf;
        const mjCode = el.dataset.openFolMaj || 'ST';
        closeModal();
        if (nm.trim().toLowerCase() === myName) {
          state.viewingPeer = null;
          nav('profile');
        } else {
          openPeerProfile(nm, mjCode);
        }
      });
    });
    body.querySelectorAll('[data-modal-follow]').forEach(btn => {
      btn.addEventListener('click', () => requireAuth(async () => {
        const tgt = String(btn.dataset.modalFollow || '').trim();
        const idx = state.following.findIndex(x => String(x || '').trim().toLowerCase() === tgt.toLowerCase());
        const nowF = idx < 0;
        if (nowF) state.following.push(tgt); else state.following.splice(idx, 1);
        saveState();
        btn.disabled = true;
        btn.textContent = nowF ? 'Following...' : 'Removing...';
        if (typeof cvToggleFollowOnline === 'function') {
          const res = state.user?.isLocalTest ? { ok: true } : await cvToggleFollowOnline(tgt, nowF);
          if (res && res.ok === false) {
            if (nowF) state.following = state.following.filter(x => String(x || '').trim().toLowerCase() !== tgt.toLowerCase());
            else state.following.push(tgt);
            saveState();
            toast('Follow failed: ' + (res.error || 'Try again'));
          } else {
            toast(nowF ? `Following ${tgt}!` : `Unfollowed ${tgt}`);
          }
        }
        const stillF = isFolFn(tgt);
        btn.disabled = false;
        btn.className = `btn ${stillF ? 'btn-dark' : 'btn-accent'} btn-sm`;
        btn.textContent = stillF ? 'Following' : (kind === 'followers' ? 'Follow Back' : '+ Follow');
        renderProfile();
      }));
    });
  };
  wire();
}
