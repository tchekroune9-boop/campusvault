/* CampusVault: main.js */
document.querySelectorAll('.brand, .mob-brand').forEach(b => b.addEventListener('click', () => nav('home')));
/* CampusVault: main.js */
document.addEventListener('click', e => { const nb = e.target.closest('[data-nav]'); if (nb) nav(nb.dataset.nav); });
document.getElementById('btnSearch').addEventListener('click', openSearch);
document.getElementById('btnMobSearch').addEventListener('click', openSearch);
const _tsiBtn = document.getElementById('btnTopSignIn'); if (_tsiBtn) _tsiBtn.addEventListener('click', () => state.user ? nav('profile') : openAuthModal());
document.getElementById('btnTopNewPost').addEventListener('click', () => requireAuth(openCreatePostModal));
document.getElementById('mobFab').addEventListener('click', () => requireAuth(openCreatePostModal));
document.getElementById('btnTheme').addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; saveState(); applyTheme(); toast(state.theme === 'dark' ? '☾ Dark mode' : '☀ Light mode'); });
document.getElementById('miniTimer').addEventListener('click', () => nav('study'));
document.querySelectorAll('#langSwitch button').forEach(b => b.addEventListener('click', () => { state.lang = b.dataset.lang; saveState(); renderAll(); toast(t('lang_updated')); }));
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); } if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z') { if (state.user?.role === 'founder' || state.user?.role === 'admin') { e.preventDefault(); openFounderCommandPrompt(); } } if (e.key === 'Escape') { if (!_modalLocked) closeModal(); closeDrawer(); } });
let _cvRzT; window.addEventListener('resize', () => { clearTimeout(_cvRzT); _cvRzT = setTimeout(renderNav, 150); });

async function cvRefreshFollowerCount() {
  if (!sb || !state.user?.id) return;
  const { data, error } = await sb.rpc('campusvault_my_follower_count');
  if (error) { console.warn('Follower count could not be refreshed:', error.message); return; }
  const count = Number(data);
  const prevCount = Number(state.profile.followersCount || 0);
  if (Number.isFinite(count) && count !== prevCount) {
    if (count > prevCount) {
      const gained = count - prevCount;
      if (!Array.isArray(state.notifs)) state.notifs = [];
      state.notifs.unshift({
        id: 'nf' + Date.now(),
        type: 'follow',
        text: gained === 1 ? `🎉 You got a new follower! (${count} total)` : `🎉 You got ${gained} new followers! (${count} total)`,
        time: 'Just now',
        read: false
      });
      toast(gained === 1 ? '🎉 New follower!' : `🎉 +${gained} new followers!`);
      if (typeof renderNav === 'function') renderNav();
    }
    state.profile.followersCount = count; saveState();
    if (state.view === 'profile' && !state.viewingPeer) renderProfile();
  }
}

async function cvSyncProfile(authUser) {
  if (!authUser || !sb) return;
  // Attribute a referral only to a newly-created account. The database RPC
  // enforces one reward per account and prevents self-referrals.
  const referralCode = String(authUser.user_metadata?.referral_code || '').trim().replace(/^@/, '').toLowerCase();
  if (referralCode) {
    const { error: referralError } = await sb.rpc('claim_campusvault_referral', { p_referrer_username: referralCode });
    if (referralError) console.warn('Referral attribution was not completed:', referralError.message);
  }
  const { data: prof, error: profErr } = await sb.from('profiles').select('display_name,username,major,role,is_verified,bio,university,feed_score,referral_count,banned_at,avatar_img,banner_img').eq('id', authUser.id).maybeSingle();
  if (profErr) {
    console.error('Supabase profile sync error:', profErr);
    toast('Profile sync error: ' + profErr.message);
  }
  if (prof && prof.banned_at) {
    await sb.auth.signOut();
    state.user = null; saveState(); renderAll();
    toast('This account is suspended.');
    return;
  }
  const role = (prof && prof.role) || 'student';
  const name = (prof && prof.display_name) || authUser.user_metadata?.display_name || authUser.email.split('@')[0];
  const major = (prof && prof.major) || authUser.user_metadata?.major || state.major;
  state.major = major;
  state.user = { id: authUser.id, name, email: authUser.email, major, role };
  state.profile.name = name;
  if (prof && prof.username) state.profile.handle = prof.username;
  else if (authUser.user_metadata?.username) state.profile.handle = authUser.user_metadata.username;
  if (authUser.email) state.profile.lastEmail = authUser.email;
  if (prof) {
    if (prof.bio) state.profile.bio = prof.bio;
    if (prof.university) state.profile.univ = prof.university;
    if (typeof prof.is_verified === 'boolean') state.verifyStatus = prof.is_verified ? 'verified' : (state.verifyStatus === 'verified' ? 'none' : state.verifyStatus);
    if (typeof prof.feed_score === 'number' && prof.feed_score > 0) state.myScore = prof.feed_score;
    if (typeof prof.referral_count === 'number') state.referrals = prof.referral_count;
    if (prof.avatar_img) state.profile.avatarImg = prof.avatar_img;
    if (prof.banner_img) state.profile.bannerImg = prof.banner_img;
  }
  saveState();
  await cvRefreshFollowerCount();
}

function cvCompressDataUrl(dataUrl, maxW, maxH, quality) {
  return new Promise(resolve => {
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/') || dataUrl.startsWith('data:image/svg+xml') || dataUrl.startsWith('data:image/gif')) {
      resolve(dataUrl || '');
      return;
    }
    const img = new Image();
    img.onload = () => {
      try {
        let w = img.width, h = img.height;
        const ratio = Math.min(1, maxW / w, maxH / h);
        w = Math.max(1, Math.round(w * ratio));
        h = Math.max(1, Math.round(h * ratio));
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL('image/jpeg', quality));
      } catch (e) { resolve(dataUrl); }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

async function cvSaveProfileMedia() {
  if (!sb || !state.user?.id || !state.profile) return;
  try {
    let av = state.profile.avatarImg || '';
    let bn = state.profile.bannerImg || '';
    if (av && av.length > 50000) {
      av = await cvCompressDataUrl(av, 256, 256, 0.82);
      state.profile.avatarImg = av;
    }
    if (bn && bn.length > 150000) {
      bn = await cvCompressDataUrl(bn, 1200, 360, 0.8);
      state.profile.bannerImg = bn;
    }
    saveState();
    const patch = {
      avatar_img: av || null,
      banner_img: bn || null
    };
    const { error } = await sb.from('profiles').update(patch).eq('id', state.user.id);
    if (error) {
      console.warn('Profile media sync error:', error.message);
      toast('Could not sync PFP/banner: ' + error.message);
    } else {
      toast('✓ Saved to your account!');
    }
  } catch (e) {
    console.warn('cvSaveProfileMedia error:', e);
    toast('Could not save photo — try a smaller image.');
  }
}

async function cvLoadPosts() {
  if (!sb) return;
  try {
    const { data, error } = await sb
      .from('cv_posts')
      .select('id,author_id,author_name,author_role,author_avatar,major,cat,text,tags,anon,dms_off,hide_likes,pdf_name,photo_img,reactions,reposts,created_at')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) { console.warn('cv_posts load error:', error.message); return; }
    if (Array.isArray(data)) {
      const fmtTime = iso => {
        try {
          const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
          if (s < 60) return 'Just now';
          if (s < 3600) return Math.floor(s / 60) + 'm ago';
          if (s < 86400) return Math.floor(s / 3600) + 'h ago';
          return Math.floor(s / 86400) + 'd ago';
        } catch (e) { return 'Recent'; }
      };
      state.posts = data.map(r => ({
        id: r.id,
        authorId: r.author_id,
        author: r.anon ? 'Anonymous Student' : (r.author_name || 'Student'),
        authorRole: r.anon ? null : (r.author_role || 'student'),
        authorAvatar: r.anon ? '' : (r.author_avatar || ((state.user && r.author_id === state.user.id) ? (state.profile?.avatarImg || '') : '')),
        major: r.major || 'ST',
        cat: r.cat || 'note',
        text: r.text || '',
        tags: Array.isArray(r.tags) ? r.tags : [],
        anon: !!r.anon,
        dmsOff: !!r.dms_off,
        hideLikes: !!r.hide_likes,
        pdfName: r.pdf_name || '',
        photoImg: r.photo_img || '',
        time: fmtTime(r.created_at),
        reactions: r.reactions && typeof r.reactions === 'object' ? r.reactions : { '❤️': 0, '🔥': 0, '💡': 0 },
        myReaction: null,
        reposts: Number(r.reposts || 0),
        reposted: false,
        comments: []
      }));
      saveState();
      if (state.view === 'feed' && typeof renderFeed === 'function') renderFeed();
      if (state.view === 'home' && typeof renderHome === 'function') renderHome();
    }
  } catch (e) {
    console.warn('cvLoadPosts exception:', e);
  }
}

async function cvSignOut() {
  if (sb) { try { await sb.auth.signOut(); } catch (e) {} }
  state.user = null; saveState(); renderAll(); toast('Signed out');
  openAuthModal(null, 'signin', false);
}

setInterval(() => { state.minutesSpent = (Number(state.minutesSpent) || 0) + 1; saveState(); cvRefreshFollowerCount(); }, 60000);
setInterval(() => { if (state.view === 'feed' || state.view === 'home') cvLoadPosts(); }, 30000);
renderAll();
(async () => {
  if (sb) {
    try {
      await cvLoadPosts();
      const { data } = await sb.auth.getSession();
      if (data?.session?.user) {
        await cvSyncProfile(data.session.user);
        renderAll();
      } else {
        state.user = null; saveState();
        renderAll();
        if (!state.user) openAuthModal(null, 'signin', false);
      }
      sb.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_OUT') { state.user = null; saveState(); renderAll(); }
      });
    } catch (e) {
      if (!state.user) openAuthModal(null, 'signin', false);
    }
  } else if (!state.user) {
    openAuthModal(null, 'signin', false);
  }
})();
