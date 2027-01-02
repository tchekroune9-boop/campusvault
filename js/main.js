function cvGetLiveAvatar(name, fallback) {
  const nm = String(name || '').trim();
  if (!nm) return fallback || '';
  if (state.user?.name && nm.toLowerCase() === state.user.name.trim().toLowerCase()) {
    return state.profile?.avatarImg || fallback || '';
  }
  if (typeof PEER_PROFILES === 'object' && PEER_PROFILES) {
    const direct = PEER_PROFILES[nm];
    if (direct?.avatarImg) return direct.avatarImg;
    const foundKey = Object.keys(PEER_PROFILES).find(k => k.toLowerCase() === nm.toLowerCase());
    if (foundKey && PEER_PROFILES[foundKey]?.avatarImg) return PEER_PROFILES[foundKey].avatarImg;
  }
  return fallback || '';
}
/* CampusVault: main.js */
document.querySelectorAll('.brand, .mob-brand').forEach(b => b.addEventListener('click', () => nav('home')));
/* CampusVault: main.js */
document.addEventListener('click', e => { const nb = e.target.closest('[data-nav]'); if (nb) nav(nb.dataset.nav); });
document.getElementById('btnSearch').addEventListener('click', openSearch);
document.getElementById('btnMobSearch').addEventListener('click', openSearch);
const _tsiBtn = document.getElementById('btnTopSignIn'); if (_tsiBtn) _tsiBtn.addEventListener('click', () => state.user ? nav('profile') : openAuthModal());
document.getElementById('btnTopNewPost').addEventListener('click', () => requireAuth(openCreatePostModal));
document.getElementById('mobFab').addEventListener('click', () => requireAuth(openCreatePostModal));
document.addEventListener('click', e => {
  const tb = e.target.closest('#btnTheme, #btnMobTheme');
  if (!tb) return;
  e.preventDefault();
  _previewThemeId = null;
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveState();
  if (typeof cvSmoothThemeSwitch === 'function') cvSmoothThemeSwitch();
  applyTheme();
  toast(state.theme === 'dark' ? '☾ Dark mode' : '☀ Light mode');
});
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
    const myNmLower = String(state.user.name || '').trim().toLowerCase();
    if (Array.isArray(state.posts)) {
      state.posts.forEach(pt => {
        if (!pt.anon && String(pt.author || '').trim().toLowerCase() === myNmLower) {
          pt.authorAvatar = av || '';
        }
      });
    }
    if (typeof PEER_PROFILES === 'object' && PEER_PROFILES && state.user.name && PEER_PROFILES[state.user.name]) {
      PEER_PROFILES[state.user.name].avatarImg = av || '';
      PEER_PROFILES[state.user.name].bannerImg = bn || '';
    }
    saveState();
    if (state.view === 'feed' && typeof renderFeed === 'function') renderFeed();
    sb.from('cv_posts').update({ author_avatar: av || null }).eq('author_id', state.user.id).then(() => {}).catch(() => {});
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
      .select('id,author_id,author_name,author_role,author_avatar,major,cat,text,tags,anon,dms_off,hide_likes,pdf_name,photo_img,reactions,reposts,reacted_by,reposted_by,created_at')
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
        reactedBy: (r.reacted_by && typeof r.reacted_by === 'object') ? r.reacted_by : {},
        repostedBy: Array.isArray(r.reposted_by) ? r.reposted_by : [],
        reactions: (() => {
          const base = { '❤️': 0, '🔥': 0, '💡': 0 };
          const rb = (r.reacted_by && typeof r.reacted_by === 'object') ? r.reacted_by : {};
          const keys = Object.keys(rb);
          if (keys.length) { keys.forEach(uid => { const em = rb[uid]; if (base[em] !== undefined) base[em]++; }); return base; }
          return (r.reactions && typeof r.reactions === 'object') ? r.reactions : base;
        })(),
        myReaction: (state.user?.id && r.reacted_by && r.reacted_by[state.user.id]) ? r.reacted_by[state.user.id] : null,
        reposts: Array.isArray(r.reposted_by) ? r.reposted_by.length : Number(r.reposts || 0),
        reposted: !!(state.user?.id && Array.isArray(r.reposted_by) && r.reposted_by.includes(state.user.id)),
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


async function cvLoadPublicProfiles() {
  if (!sb) return;
  try {
    let { data, error } = await sb
      .from('profiles')
      .select('id,display_name,username,major,role,is_verified,bio,university,avatar_img,banner_img,is_private');
    if (error && /is_private/i.test(error.message || '')) {
      const fb = await sb
        .from('profiles')
        .select('id,display_name,username,major,role,is_verified,bio,university,avatar_img,banner_img');
      data = fb.data; error = fb.error;
    }
    if (error || !Array.isArray(data)) return;
    if (typeof PEER_PROFILES === 'object' && PEER_PROFILES) {
      data.forEach(p => {
        if (!p.display_name) return;
        PEER_PROFILES[p.display_name] = {
          id: p.id,
          name: p.display_name,
          handle: p.username || ('@' + p.display_name.toLowerCase().replace(/[^a-z0-9]/g, '')),
          major: p.major || 'ST',
          role: p.role || 'student',
          isVerified: !!p.is_verified,
          isPrivate: !!p.is_private,
          bio: p.bio || 'L1 CampusVault student.',
          univ: p.university || 'Université de Béjaïa',
          avatarImg: p.avatar_img || '',
          bannerImg: p.banner_img || ''
        };
      });
    }
  } catch (e) { console.warn('cvLoadPublicProfiles error:', e); }
}

async function cvLoadStories() {
  if (!sb) return;
  try {
    const cutoff = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const { data, error } = await sb
      .from('cv_stories')
      .select('id,author_id,name,init,major,text,sticker,audience,allow_replies,bg,img,created_at')
      .gte('created_at', cutoff)
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) { console.warn('cv_stories load error:', error.message); return; }
    if (Array.isArray(data)) {
      const fmtTime = iso => {
        try {
          const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
          if (s < 60) return 'Just now';
          if (s < 3600) return Math.floor(s / 60) + 'm ago';
          return Math.floor(s / 3600) + 'h ago';
        } catch (e) { return 'Recent'; }
      };
      state.stories = data.map(r => ({
        id: r.id,
        authorId: r.author_id,
        name: r.name || 'Student',
        init: r.init || 'ST',
        major: r.major || 'ST',
        time: fmtTime(r.created_at),
        text: r.text || '',
        sticker: r.sticker || '',
        audience: r.audience || 'All L1 Campus',
        allowReplies: r.allow_replies !== false,
        bg: r.bg || 'linear-gradient(135deg,#2563EB,#1E3A8A)',
        img: r.img || '',
        seen: false
      }));
      saveState();
      if (state.view === 'feed' && typeof renderFeed === 'function') renderFeed();
      if (state.view === 'home' && typeof renderHome === 'function') renderHome();
    }
  } catch (e) { console.warn('cvLoadStories error:', e); }
}

function cvParseDmPayload(rawText) {
  const txt = String(rawText || '');
  const m = txt.match(/^\[CV_VOICE:([0-9:]+)\](.+)$/s);
  if (m) return { text: '', mediaType: 'voice', voiceDur: m[1], voiceUrl: m[2] };
  return { text: txt };
}

async function cvLoadDms() {
  if (!sb || !state.user?.name) return;
  try {
    const me = state.user.name.trim().toLowerCase();
    let qDm = sb
      .from('cv_messages')
      .select('id,thread_key,sender_name,receiver_name,sender_major,text,created_at')
      .or(`sender_name.ilike.${state.user.name},receiver_name.ilike.${state.user.name}`)
      .order('created_at', { ascending: true });
    if (window._cvLastDmIso) {
      qDm = qDm.gt('created_at', window._cvLastDmIso).limit(80);
    } else {
      qDm = qDm.limit(200);
    }
    const { data, error } = await qDm;
    if (error) { console.warn('cv_messages load error:', error.message); return; }
    if (!Array.isArray(data) || !data.length) return;
    if (!Array.isArray(state.dms)) state.dms = [];
    const byPeer = new Map();
    for (const m of data) {
      const fromMe = (m.sender_name || '').trim().toLowerCase() === me;
      const peerName = fromMe ? (m.receiver_name || 'Student') : (m.sender_name || 'Student');
      if (!byPeer.has(peerName.toLowerCase())) byPeer.set(peerName.toLowerCase(), { name: peerName, major: m.sender_major || 'ST', msgs: [] });
      const t = new Date(m.created_at);
      const timeLbl = isNaN(t.getTime()) ? 'Now' : t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      byPeer.get(peerName.toLowerCase()).msgs.push({
        id: m.id,
        from: fromMe ? 'me' : 'them',
        ...cvParseDmPayload(await cvDecryptDmText(m.thread_key || [m.sender_name, m.receiver_name].map(x => String(x || '').trim().toLowerCase()).sort().join('__'), m.text)),
        time: timeLbl,
        seen: true
      });
    }
    const lastRow = data[data.length - 1];
    if (lastRow && lastRow.created_at) window._cvLastDmIso = lastRow.created_at;
    byPeer.forEach((info, key) => {
      let existing = state.dms.find(d => (d.name || '').trim().toLowerCase() === key && !d.isGroup);
      if (!existing) {
        existing = { id: 'dm_' + key.replace(/[^a-z0-9]/g, '_'), name: info.name, major: info.major, unread: 0, msgs: [] };
        state.dms.unshift(existing);
      }
      const seenIds = new Set((existing.msgs || []).map(x => x.id));
      info.msgs.forEach(nm => { if (!seenIds.has(nm.id)) existing.msgs.push(nm); });
    });
    saveState();
    if (state.view === 'messages' && typeof renderMessages === 'function') renderMessages();
  } catch (e) { console.warn('cvLoadDms error:', e); }
}


async function cvSyncPostReactions(p) {
  if (!sb || !p?.id || state.user?.isLocalTest || String(p.id).startsWith('test-')) return;
  try {
    const { error } = await sb.from('cv_posts').update({
      reactions: p.reactions || { '❤️': 0, '🔥': 0, '💡': 0 },
      reposts: Number(p.reposts || 0),
      reacted_by: p.reactedBy || {},
      reposted_by: Array.isArray(p.repostedBy) ? p.repostedBy : []
    }).eq('id', p.id);
    if (error) console.warn('cvSyncPostReactions:', error.message);
  } catch (e) {}
}

async function cvDeletePostOnline(pid) {
  if (!sb || !pid) return;
  try {
    const { error } = await sb.from('cv_posts').delete().eq('id', pid);
    if (error) console.warn('cvDeletePostOnline:', error.message);
  } catch (e) {}
}

async function cvAddCommentOnline(postId, text) {
  if (!sb || !state.user?.id || !postId || !text) return;
  try {
    const cid = 'cm' + Date.now();
    await sb.from('cv_comments').insert({
      id: cid, post_id: postId, author_id: state.user.id,
      author_name: state.user.name, author_role: state.user.role || 'student', text
    });
  } catch (e) {}
}

async function cvLoadComments() {
  if (!sb || !Array.isArray(state.posts) || !state.posts.length) return;
  try {
    const { data, error } = await sb.from('cv_comments')
      .select('id,post_id,author_name,author_role,text,created_at')
      .order('created_at', { ascending: true }).limit(500);
    if (error || !Array.isArray(data)) return;
    const byPost = new Map();
    data.forEach(c => {
      if (!byPost.has(c.post_id)) byPost.set(c.post_id, []);
      byPost.get(c.post_id).push({ id: c.id, author: c.author_name || 'Student', role: c.author_role || 'student', text: c.text || '', time: 'Online' });
    });
    state.posts.forEach(p => { if (byPost.has(p.id)) p.comments = byPost.get(p.id); });
    saveState();
    if (state.view === 'feed' && typeof renderFeed === 'function') renderFeed();
  } catch (e) {}
}

async function cvToggleFollowOnline(targetName, isNowFollowing) {
  if (!sb || !state.user?.id || state.user?.isLocalTest || !targetName) return { ok: true };
  try {
    const me = String(state.user.name || '').trim();
    const tgt = String(targetName || '').trim();
    if (!me || !tgt) return { ok: false, error: 'Missing account name' };
    if (me.toLowerCase() === tgt.toLowerCase()) return { ok: false, error: 'You cannot follow yourself' };
    if (isNowFollowing) {
      let { error } = await sb.from('cv_follows').upsert(
        { follower_name: me, target_name: tgt, follower_id: state.user.id },
        { onConflict: 'follower_name,target_name' }
      );
      if (error && /column .*follower_id|on conflict|unique/i.test(error.message || '')) {
        let ins = await sb.from('cv_follows').insert({ follower_name: me, target_name: tgt, follower_id: state.user.id });
        if (ins.error && /column .*follower_id/i.test(ins.error.message || '')) {
          ins = await sb.from('cv_follows').insert({ follower_name: me, target_name: tgt });
        }
        error = ins.error && !/duplicate|23505/i.test(ins.error.message || '') ? ins.error : null;
      }
      if (error && !/duplicate|23505/i.test(error.message || '')) {
        console.warn('cvToggleFollowOnline follow error:', error);
        return { ok: false, error: error.message };
      }
      sb.from('cv_notifications').insert({
        id: 'nf' + Date.now(), target_name: tgt, type: 'follow',
        text: `🎉 ${me} started following you!`
      }).then(() => {}).catch(() => {});
    } else {
      const { error } = await sb.from('cv_follows').delete().ilike('follower_name', me).ilike('target_name', tgt);
      if (error) { console.warn('cvToggleFollowOnline unfollow error:', error); return { ok: false, error: error.message }; }
    }
    return { ok: true };
  } catch (e) { console.warn('cvToggleFollowOnline:', e); return { ok: false, error: e.message || 'Network error' }; }
}

async function cvGetFollowListOnline(displayName, kind) {
  if (!sb || !displayName) return [];
  try {
    const col = kind === 'followers' ? 'target_name' : 'follower_name';
    const ret = kind === 'followers' ? 'follower_name' : 'target_name';
    const { data, error } = await sb.from('cv_follows').select(ret).ilike(col, String(displayName).trim()).limit(200);
    if (error || !Array.isArray(data)) return [];
    const seen = new Set();
    return data.map(r => String(r[ret] || '').trim()).filter(n => {
      if (!n) return false;
      const k = n.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  } catch (e) {
    return [];
  }
}


async function cvGetLiveFollowCounts(displayName) {
  if (!sb || !displayName) return null;
  try {
    const [{ count: followers }, { count: following }] = await Promise.all([
      sb.from('cv_follows').select('*', { count: 'exact', head: true }).ilike('target_name', String(displayName).trim()),
      sb.from('cv_follows').select('*', { count: 'exact', head: true }).ilike('follower_name', String(displayName).trim())
    ]);
    return { followers: Number(followers || 0), following: Number(following || 0) };
  } catch (e) { return null; }
}

async function cvLoadFollows() {
  if (!sb || !state.user?.name) return;
  try {
    const meNm = String(state.user.name).trim();
    const { data: myFol } = await sb.from('cv_follows').select('target_name').ilike('follower_name', meNm);
    if (Array.isArray(myFol)) state.following = myFol.map(r => r.target_name);
    const { count } = await sb.from('cv_follows').select('*', { count: 'exact', head: true }).ilike('target_name', meNm);
    if (typeof count === 'number') state.profile.followersCount = count;
    const { count: fwing } = await sb.from('cv_follows').select('*', { count: 'exact', head: true }).ilike('follower_name', meNm);
    if (typeof fwing === 'number') state.profile.followingCount = fwing;
    saveState();
  } catch (e) {}
}

async function cvLoadNotifications() {
  if (!sb || !state.user?.name) return;
  try {
    const { data, error } = await sb.from('cv_notifications')
      .select('id,type,text,created_at')
      .eq('target_name', state.user.name)
      .order('created_at', { ascending: false }).limit(40);
    if (error || !Array.isArray(data) || !data.length) return;
    if (!Array.isArray(state.notifs)) state.notifs = [];
    const seen = new Set(state.notifs.map(n => n.id));
    let added = 0;
    data.forEach(r => {
      if (!seen.has(r.id)) {
        state.notifs.unshift({ id: r.id, type: r.type || 'info', cat: (r.type === 'follow' || r.type === 'like' || r.type === 'comment' || r.type === 'dm') ? 'social' : 'system', text: r.text, time: r.created_at ? new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Live', read: false });
        added++;
      }
    });
    if (added > 0) {
      saveState();
      if (typeof renderNav === 'function') renderNav();
    }
  } catch (e) {}
}

async function cvSaveAnnouncementOnline(text) {
  if (!sb || !state.user?.id) return;
  try {
    await sb.from('cv_site_settings').upsert({ key: 'global_announcement', value: text || '', updated_at: new Date().toISOString() }, { onConflict: 'key' });
  } catch (e) { console.warn('cvSaveAnnouncementOnline:', e); }
}

async function cvLoadSiteSettings() {
  if (!sb) return;
  try {
    const { data } = await sb.from('cv_site_settings').select('key,value').eq('key', 'global_announcement').maybeSingle();
    if (data && typeof data.value === 'string' && data.value !== state.globalAnnouncement) {
      state.globalAnnouncement = data.value;
      saveState();
      if (state.view === 'home' && typeof renderHome === 'function') renderHome();
    }
  } catch (e) {}
}

async function cvSaveStudyRoomOnline(room) {
  if (!sb || !room?.id) return;
  try {
    await sb.from('cv_study_rooms').upsert({
      id: room.id,
      host: room.host || (state.user?.name || 'Student'),
      members: Array.isArray(room.members) ? room.members : [],
      video_url: room.videoUrl || '',
      updated_at: new Date().toISOString()
    }, { onConflict: 'id' });
  } catch (e) { console.warn('cvSaveStudyRoomOnline:', e); }
}

async function cvLoadStudyRooms() {
  if (!sb || !state.studyRoom?.id) return;
  try {
    const { data } = await sb.from('cv_study_rooms').select('id,host,members,video_url').eq('id', state.studyRoom.id).maybeSingle();
    if (data) {
      if (Array.isArray(data.members)) state.studyRoom.members = data.members;
      if (data.host) state.studyRoom.host = data.host;
      if (data.video_url) state.studyRoom.videoUrl = data.video_url;
      saveState();
      if (state.view === 'study' && typeof renderStudy === 'function') renderStudy();
    }
  } catch (e) {}
}


let _cvDmChannel = null;
window._cvTypingPeers = window._cvTypingPeers || {};
function cvBroadcastTyping(peerName) {
  try {
    if (!_cvDmChannel || !state.user?.name || !peerName) return;
    _cvDmChannel.send({ type: 'broadcast', event: 'typing', payload: { from: state.user.name, to: peerName, ts: Date.now() } });
  } catch (e) {}
}
function cvBroadcastRead(peerName) {
  try {
    if (!_cvDmChannel || !state.user?.name || !peerName) return;
    _cvDmChannel.send({ type: 'broadcast', event: 'read', payload: { from: state.user.name, to: peerName, ts: Date.now() } });
  } catch (e) {}
}

function cvSubscribeRealtimeDms() {
  if (!sb || !state.user?.name || _cvDmChannel) return;
  try {
    const me = state.user.name.trim().toLowerCase();
    _cvDmChannel = sb.channel('cv_messages_live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'cv_messages' }, async payload => {
        const m = payload?.new;
        if (!m) return;
        const sender = (m.sender_name || '').trim();
        const receiver = (m.receiver_name || '').trim();
        const fromMe = sender.toLowerCase() === me;
        const toMe = receiver.toLowerCase() === me;
        if (!fromMe && !toMe) return;
        const peerName = fromMe ? receiver : sender;
        if (!Array.isArray(state.dms)) state.dms = [];
        let conv = state.dms.find(d => (d.name || '').trim().toLowerCase() === peerName.toLowerCase() && !d.isGroup);
        if (!conv) {
          conv = { id: 'dm_' + peerName.toLowerCase().replace(/[^a-z0-9]/g, '_'), name: peerName, major: m.sender_major || 'ST', unread: 0, msgs: [] };
          state.dms.unshift(conv);
        }
        if (conv.msgs.some(x => x.id === m.id)) return;
        const t = new Date(m.created_at || Date.now());
        conv.msgs.push({ id: m.id, from: fromMe ? 'me' : 'them', ...cvParseDmPayload(await cvDecryptDmText(m.thread_key || [sender, receiver].map(x => String(x || '').trim().toLowerCase()).sort().join('__'), m.text)), time: t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), seen: true });
        if (!fromMe) {
          const isOpenNow = state.view === 'messages' && state.activeDm === conv.id;
          conv.unread = isOpenNow ? 0 : (Number(conv.unread) || 0) + 1;
          if (isOpenNow && typeof cvBroadcastRead === 'function') cvBroadcastRead(sender); else if (typeof cvPlayDmChime === 'function') cvPlayDmChime();
          const previewTxt = String(m.text || '').startsWith('[CV_VOICE:') ? '🎤 Voice note' : (m.text || '').slice(0, 40);
          if (!isOpenNow) toast(`💬 ${peerName}: ${previewTxt}`);
        }
        saveState();
        if (typeof renderNav === 'function') renderNav();
        if (state.view === 'messages' && typeof renderMessages === 'function') renderMessages();
      })
      .on('broadcast', { event: 'dm_live' }, ({ payload }) => {
        if (!payload || !payload.id || !payload.receiver_name) return;
        const sender = String(payload.sender_name || '').trim();
        const receiver = String(payload.receiver_name || '').trim();
        if (receiver.toLowerCase() !== me) return;
        if (!Array.isArray(state.dms)) state.dms = [];
        let conv = state.dms.find(d => (d.name || '').trim().toLowerCase() === sender.toLowerCase() && !d.isGroup);
        if (!conv) {
          conv = { id: 'dm_' + sender.toLowerCase().replace(/[^a-z0-9]/g, '_'), name: sender, major: payload.sender_major || 'ST', unread: 0, msgs: [] };
          state.dms.unshift(conv);
        }
        if (conv.msgs.some(x => x.id === payload.id)) return;
        const t = new Date();
        conv.msgs.push({ id: payload.id, from: 'them', ...cvParseDmPayload(payload.text), time: t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), seen: true });
        const isOpenNow = state.view === 'messages' && state.activeDm === conv.id;
        conv.unread = isOpenNow ? 0 : (Number(conv.unread) || 0) + 1;
        if (isOpenNow && typeof cvBroadcastRead === 'function') cvBroadcastRead(sender);
        saveState();
        if (typeof renderNav === 'function') renderNav();
        if (state.view === 'messages' && typeof renderMessages === 'function') renderMessages();
      })
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (!payload || !payload.to || payload.to.trim().toLowerCase() !== me) return;
        const from = String(payload.from || '').trim().toLowerCase();
        if (!from) return;
        window._cvTypingPeers[from] = Date.now() + 3500;
        const tEl = document.getElementById('dmTypingLive');
        if (tEl && state.view === 'messages') {
          const active = (state.dms || []).find(d => d.id === state.activeDm);
          if (active && active.name.trim().toLowerCase() === from) {
            tEl.textContent = `${active.name} is typing...`;
            tEl.style.display = 'inline-block';
          }
        }
        setTimeout(() => {
          if ((window._cvTypingPeers[from] || 0) <= Date.now()) {
            delete window._cvTypingPeers[from];
            const el2 = document.getElementById('dmTypingLive');
            if (el2) el2.style.display = 'none';
          }
        }, 3600);
      })
      .on('broadcast', { event: 'read' }, ({ payload }) => {
        if (!payload || !payload.to || payload.to.trim().toLowerCase() !== me) return;
        const reader = String(payload.from || '').trim().toLowerCase();
        const conv = (state.dms || []).find(d => !d.isGroup && d.name.trim().toLowerCase() === reader);
        if (!conv) return;
        let changed = false;
        conv.msgs.forEach(msg => { if (msg.from === 'me' && !msg.seen && msg.time !== 'Failed') { msg.seen = true; changed = true; } });
        if (changed) {
          saveState();
          if (state.view === 'messages' && state.activeDm === conv.id && typeof renderMessages === 'function') renderMessages();
        }
      })
      .subscribe();
  } catch (e) { console.warn('Realtime DM subscribe error:', e); }
}


let _cvFeedChannel = null;
function cvSubscribeRealtimeFeed() {
  if (!sb || _cvFeedChannel) return;
  try {
    _cvFeedChannel = sb.channel('cv_feed_live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cv_posts' }, () => { cvScheduleFeedRefresh(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cv_stories' }, () => { cvScheduleStoryRefresh(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cv_comments' }, () => { cvScheduleFeedRefresh(); })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'cv_notifications' }, () => { if (state.user) cvLoadNotifications(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cv_tickets' }, () => { if (state.user) cvLoadTickets(); })
      .subscribe();
  } catch (e) { console.warn('Realtime feed subscribe error:', e); }
}

async function cvLoadQa() {
  if (!sb) return;
  try {
    const { data, error } = await sb.from('cv_qa').select('*').order('created_at', { ascending: false }).limit(80);
    if (error || !Array.isArray(data) || !data.length) return;
    state.qa = data.map(q => ({
      id: q.id, title: q.title || '', body: q.body || '', author: q.author_name || 'Student',
      major: q.major || 'ST', votes: Number(q.votes || 0), solved: !!q.solved,
      answers: Array.isArray(q.answers) ? q.answers : [], time: 'Online'
    }));
    saveState();
    if (state.view === 'qa' && typeof renderQa === 'function') renderQa();
  } catch (e) {}
}

async function cvLoadResources() {
  if (!sb) return;
  try {
    const { data, error } = await sb.from('cv_resources').select('*').order('created_at', { ascending: false }).limit(120);
    if (error || !Array.isArray(data) || !data.length) return;
    const existingIds = new Set((state.resources || []).map(r => r.id));
    data.forEach(r => {
      if (!existingIds.has(r.id)) {
        state.resources.unshift({
          id: r.id, modId: r.mod_id || 'st-ana1', major: r.major || 'ST', type: r.type || 'Exam',
          title: r.title || 'PDF Resource', year: r.year || '2025', hasCorrection: !!r.has_correction,
          rating: Number(r.rating || 5), author: r.author_name || 'Founder', url: r.file_url || ''
        });
      }
    });
    saveState();
    if (state.view === 'vault' && typeof renderVault === 'function') renderVault();
  } catch (e) {}
}

async function cvSignOut() {
  if (sb) { try { await sb.auth.signOut(); } catch (e) {} }
  state.user = null; saveState(); renderAll(); toast('Signed out');
  openAuthModal(null, 'signin', false);
}

setInterval(() => { state.minutesSpent = (Number(state.minutesSpent) || 0) + 1; saveState(); cvRefreshFollowerCount(); }, 60000);
async function cvSmartRefresh() {
  if (document.hidden || !sb || state.user?.isLocalTest) return;
  try {
    if (state.view === 'feed' || state.view === 'home') {
      await Promise.all([cvLoadPosts(), cvLoadStories(), cvLoadSiteSettings()]);
      await cvLoadComments();
    } else if (state.view === 'messages' && state.user) {
      await cvLoadDms();
    } else if (state.view === 'study' && state.user) {
      await cvLoadStudyRooms();
    }
    if (state.user) cvLoadNotifications();
  } catch (e) {}
}
setInterval(cvSmartRefresh, 15000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) cvSmartRefresh(); });
renderAll();
(async () => {
  if (sb) {
    try {
      if (typeof cvSkeletonHtml === 'function' && !state.user?.isLocalTest && (!state.posts || state.posts.length === 0)) {
        const fv = document.getElementById('view-feed');
        if (fv && state.view === 'feed') fv.innerHTML = `<div class="sec-head"><h2>Campus Feed</h2></div><div class="stack">${cvSkeletonHtml('feed', 3)}</div>`;
        const nv = document.getElementById('view-notifications');
        if (nv && state.view === 'notifications') nv.innerHTML = `<div class="sec-head"><h2>Notifications</h2></div><div class="stack">${cvSkeletonHtml('notifications', 4)}</div>`;
        const mv = document.getElementById('view-messages');
        if (mv && state.view === 'messages') mv.innerHTML = `<div class="card stack">${cvSkeletonHtml('messages', 4)}</div>`;
      }
      await Promise.all([cvLoadPublicProfiles(), cvLoadPosts(), cvLoadStories(), cvLoadSiteSettings(), cvLoadQa(), cvLoadResources()]);
      cvSubscribeRealtimeFeed();
      await cvLoadComments();
      const { data } = await sb.auth.getSession();
      if (data?.session?.user) {
        await cvSyncProfile(data.session.user);
        await Promise.all([cvLoadDms(), cvLoadFollows(), cvLoadNotifications(), cvLoadStudyRooms(), cvLoadTickets()]);
        cvSubscribeRealtimeDms();
        renderAll();
      } else if (state.user?.isLocalTest) {
        renderAll();
      } else {
        state.user = null; saveState();
        renderAll();
        if (!state.langChosen && typeof openLanguagePickerModal === 'function') {
          openLanguagePickerModal(() => { if (!state.user) openAuthModal(null, 'signin', false); });
        } else if (!state.user) {
          openAuthModal(null, 'signin', false);
        }
      }
      sb.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_OUT') { state.user = null; saveState(); renderAll(); }
        if (event === 'SIGNED_IN' && session?.user && window.location.hash.includes('access_token')) { await cvSyncProfile(session.user); renderAll(); toast('✓ Email verified! Welcome to CampusVault!'); history.replaceState(null, '', window.location.pathname); }
      });
    } catch (e) {
      if (!state.user) openAuthModal(null, 'signin', false);
    }
  } else if (!state.user) {
    openAuthModal(null, 'signin', false);
  }
})();

async function cvSaveTicketOnline(t) {
  if (!sb || !t?.id) return;
  try {
    await sb.from('cv_tickets').upsert({
      id: t.id,
      owner_id: t.ownerId || null,
      owner_name: t.ownerName || 'Student',
      assigned_admin: t.assignedAdmin || '',
      cat: t.cat || 'Bug Report',
      prio: t.prio || 'Normal',
      status: t.status || 'Open',
      subject: t.subject || '',
      msgs: Array.isArray(t.msgs) ? t.msgs : [],
      updated_at: new Date().toISOString()
    }, { onConflict: 'id' });
  } catch (e) { console.warn('cvSaveTicketOnline:', e); }
}

async function cvLoadTickets() {
  if (!sb || !state.user?.id) return;
  try {
    const { data, error } = await sb.from('cv_tickets').select('*').order('updated_at', { ascending: false }).limit(80);
    if (error || !Array.isArray(data)) return;
    state.tickets = data.map(r => ({
      id: r.id,
      ownerId: r.owner_id,
      ownerName: r.owner_name || 'Student',
      assignedAdmin: r.assigned_admin || '',
      cat: r.cat || 'Bug Report',
      prio: r.prio || 'Normal',
      status: r.status || 'Open',
      subject: r.subject || '',
      updated: r.updated_at ? new Date(r.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Live',
      msgs: Array.isArray(r.msgs) ? r.msgs : []
    }));
    saveState();
    if (state.view === 'support' && typeof renderSupport === 'function') renderSupport();
  } catch (e) {}
}

window._cvOnlineCount = window._cvOnlineCount || 1;
window._cvLiveStats = window._cvLiveStats || null;
let _cvPresenceChannel = null;

function cvGetDeviceId() {
  try {
    let id = localStorage.getItem('cv_device_id');
    if (!id) {
      id = 'dev_' + (crypto.randomUUID ? crypto.randomUUID() : (Date.now() + '_' + Math.random().toString(36).slice(2, 12)));
      localStorage.setItem('cv_device_id', id);
    }
    return id;
  } catch (e) {
    return 'dev_sess_' + Date.now();
  }
}

async function cvTrackUniqueVisitor() {
  if (!sb) return;
  try {
    const devId = cvGetDeviceId();
    await sb.from('cv_visitors').upsert(
      { device_id: devId, last_seen: new Date().toISOString() },
      { onConflict: 'device_id' }
    );
  } catch (e) {}
}

function cvStartOnlinePresence() {
  if (!sb || _cvPresenceChannel) return;
  try {
    const devId = cvGetDeviceId();
    _cvPresenceChannel = sb.channel('cv_online_now', { config: { presence: { key: devId } } });
    _cvPresenceChannel
      .on('presence', { event: 'sync' }, () => {
        const st = _cvPresenceChannel.presenceState();
        window._cvOnlineCount = Math.max(1, Object.keys(st || {}).length);
        const onEl = document.getElementById('fsOnlineNow');
        if (onEl) onEl.textContent = String(window._cvOnlineCount);
      })
      .subscribe(async status => {
        if (status === 'SUBSCRIBED') {
          await _cvPresenceChannel.track({ online_at: new Date().toISOString(), role: state.user?.role || 'guest' });
        }
      });
  } catch (e) {}
}

async function cvLoadLiveAnalytics() {
  if (!sb) return null;
  try {
    const safeCount = async (table, extraFn) => {
      try {
        let q = sb.from(table).select('*', { count: 'exact', head: true });
        if (extraFn) q = extraFn(q);
        const { count, error } = await q;
        return error ? null : Number(count || 0);
      } catch (e) { return null; }
    };
    const [visitors, accounts, posts, comments, stories, dms, tickets] = await Promise.all([
      safeCount('cv_visitors'),
      safeCount('profiles'),
      safeCount('cv_posts'),
      safeCount('cv_comments'),
      safeCount('cv_stories'),
      safeCount('cv_messages'),
      safeCount('cv_tickets', q => q.neq('status', 'Resolved'))
    ]);
    window._cvLiveStats = {
      onlineNow: Number(window._cvOnlineCount || 1),
      uniqueVisitors: visitors,
      accounts,
      posts: posts != null ? posts : (state.posts || []).length,
      comments: comments != null ? comments : (state.posts || []).reduce((s, p) => s + ((p.comments || []).length), 0),
      stories: stories != null ? stories : (state.stories || []).length,
      dms,
      openTickets: tickets,
      resources: (state.resources || []).length,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
    if (state.view === 'founder' && typeof renderFounderStudio === 'function') renderFounderStudio();
    return window._cvLiveStats;
  } catch (e) { return null; }
}

setTimeout(() => { cvTrackUniqueVisitor(); cvStartOnlinePresence(); cvLoadLiveAnalytics(); }, 1500);
setInterval(() => { if (!document.hidden && state.view === 'founder') cvLoadLiveAnalytics(); }, 15000);

const CV_FOUNDER_UID = 'b3df7d7e-19ea-4abf-b056-92d02535d985';
window._cvVerifiedRole = window._cvVerifiedRole || null;
window._cvSecurityBans = window._cvSecurityBans || [];

function cvShowBanScreen(reason) {
  if (document.getElementById('cvBanOverlay')) return;
  const ov = document.createElement('div');
  ov.id = 'cvBanOverlay';
  ov.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#0F0F12;color:#F5F5F7;display:flex;align-items:center;justify-content:center;padding:24px;font-family:inherit;text-align:center;';
  ov.innerHTML = `<div style="max-width:440px;background:#1A1A20;border:2px solid #E11D48;border-radius:18px;padding:28px;box-shadow:0 20px 60px rgba(0,0,0,0.6);">
    <div style="font-size:44px;margin-bottom:8px;">⛔</div>
    <h2 style="margin:0 0 8px;color:#FB7185;">Access Blocked</h2>
    <p style="margin:0 0 12px;color:#D4D4D8;font-size:14px;line-height:1.5;">Your device/account has been banned by CampusVault Security.</p>
    <div style="background:#0F0F12;border:1px solid #3F3F46;border-radius:10px;padding:10px 12px;font-size:12.5px;color:#FCA5A5;margin-bottom:14px;"><strong>Reason:</strong> ${esc(reason || 'Security policy violation')}</div>
    <p style="margin:0;color:#A1A1AA;font-size:12px;">Only the CampusVault Founder can review and remove this ban.</p>
  </div>`;
  document.body.innerHTML = '';
  document.body.appendChild(ov);
}

async function cvCheckSecurityBan() {
  if (!sb) return false;
  if (state.user?.id === CV_FOUNDER_UID) return false;
  try {
    const devId = typeof cvGetDeviceId === 'function' ? cvGetDeviceId() : '';
    const { data, error } = await sb.rpc('campusvault_is_banned', { p_device_id: devId });
    if (error) return false;
    if (data && data.banned) {
      cvShowBanScreen(data.reason || 'Unauthorized access attempt');
      return true;
    }
  } catch (e) {}
  return false;
}

async function cvAutoSecurityBan(reason) {
  if (!sb) return;
  if (state.user?.id === CV_FOUNDER_UID) return;
  try {
    const devId = typeof cvGetDeviceId === 'function' ? cvGetDeviceId() : '';
    await sb.rpc('campusvault_report_ban', {
      p_device_id: devId,
      p_user_name: state.user?.name || 'Guest',
      p_reason: String(reason || 'Tamper / unauthorized admin attempt').slice(0, 180)
    });
  } catch (e) {}
  try {
    if (state.user) { state.user = null; saveState(); }
    await sb.auth.signOut();
  } catch (e) {}
  cvShowBanScreen(reason || 'Tamper / unauthorized admin attempt');
}

async function cvLoadSecurityBans() {
  if (!sb || state.user?.role !== 'founder') return [];
  try {
    const { data, error } = await sb
      .from('cv_security_bans')
      .select('id,device_id,user_id,user_name,reason,banned_at')
      .order('banned_at', { ascending: false })
      .limit(100);
    if (error || !Array.isArray(data)) return [];
    window._cvSecurityBans = data;
    if (state.view === 'founder' && typeof renderFounderStudio === 'function') renderFounderStudio();
    return data;
  } catch (e) { return []; }
}

async function cvRemoveSecurityBan(banId) {
  if (!sb || state.user?.role !== 'founder' || !banId) return false;
  try {
    const { error } = await sb.from('cv_security_bans').delete().eq('id', banId);
    if (error) { toast('Unban failed: ' + error.message); return false; }
    window._cvSecurityBans = (window._cvSecurityBans || []).filter(b => b.id !== banId);
    if (typeof renderFounderStudio === 'function') renderFounderStudio();
    toast('✓ Ban removed by Founder');
    return true;
  } catch (e) { return false; }
}

async function cvManualSecurityBan(targetName, deviceId, reason) {
  if (!sb || state.user?.role !== 'founder') return false;
  try {
    const { error } = await sb.from('cv_security_bans').insert({
      device_id: deviceId || ('manual_' + Date.now()),
      user_name: targetName || 'Unknown',
      reason: reason || 'Banned by Founder'
    });
    if (error) { toast('Ban failed: ' + error.message); return false; }
    await cvLoadSecurityBans();
    toast('⛔ Security ban added');
    return true;
  } catch (e) { return false; }
}

// Tamper monitor: if someone edits DevTools/localStorage to fake founder/admin role
setInterval(() => {
  if (!state.user || state.user.id === CV_FOUNDER_UID) return;
  if (!window._cvVerifiedRole) return;
  if ((state.user.role === 'founder' || state.user.role === 'admin') && window._cvVerifiedRole !== state.user.role) {
    cvAutoSecurityBan('Fake role escalation attempt (' + state.user.role + ')');
  }
}, 5000);

setTimeout(() => { cvCheckSecurityBan(); if (state.user?.role === 'founder') cvLoadSecurityBans(); }, 1800);

let _cvDmOutQueue = [];
let _cvDmFlushTimer = null;
window._cvLastDmIso = window._cvLastDmIso || null;

function cvQueueDmInsert(row, msgObj, peerName) {
  // Instant live delivery over Realtime Broadcast (<0.2s) before DB write finishes
  try {
    if (_cvDmChannel && row) {
      _cvDmChannel.send({ type: 'broadcast', event: 'dm_live', payload: row });
    }
  } catch (e) {}

  _cvDmOutQueue.push({ row, msgObj, peerName });
  if (_cvDmOutQueue.length >= 5) {
    cvFlushDmQueue();
  } else if (!_cvDmFlushTimer) {
    _cvDmFlushTimer = setTimeout(cvFlushDmQueue, 1200);
  }
}

async function cvFlushDmQueue() {
  if (_cvDmFlushTimer) { clearTimeout(_cvDmFlushTimer); _cvDmFlushTimer = null; }
  if (!sb || !_cvDmOutQueue.length) return;
  const batch = _cvDmOutQueue.splice(0, 20);
  const rows = await Promise.all(batch.map(async b => {
    const encText = (typeof cvEncryptDmText === 'function' && b.row.thread_key)
      ? await cvEncryptDmText(b.row.thread_key, b.row.text)
      : b.row.text;
    return { ...b.row, text: encText };
  }));
  try {
    const { error } = await sb.from('cv_messages').insert(rows);
    const nowT = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    batch.forEach(b => {
      if (error) {
        if (b.msgObj) b.msgObj.time = 'Failed';
      } else {
        if (b.msgObj) { b.msgObj.time = nowT; b.msgObj.seen = false; }
      }
    });
    if (error) toast('DM batch failed: ' + error.message);
    saveState();
    if (state.view === 'messages' && typeof renderMessages === 'function') renderMessages();
  } catch (e) {
    batch.forEach(b => { if (b.msgObj) b.msgObj.time = 'Failed'; });
    toast('DM send error — check connection');
  }
}

document.addEventListener('visibilitychange', () => { if (document.hidden) cvFlushDmQueue(); });
window.addEventListener('beforeunload', () => { cvFlushDmQueue(); });

let _cvFeedRefTimer = null;
function cvScheduleFeedRefresh() {
  if (_cvFeedRefTimer) return;
  _cvFeedRefTimer = setTimeout(() => {
    _cvFeedRefTimer = null;
    if (typeof cvLoadPosts === 'function') cvLoadPosts().then(() => { if (typeof cvLoadComments === 'function') cvLoadComments(); });
    if (state.view === 'founder' && typeof cvLoadLiveAnalytics === 'function') cvLoadLiveAnalytics();
  }, 1200);
}

let _cvStoryRefTimer = null;
function cvScheduleStoryRefresh() {
  if (_cvStoryRefTimer) return;
  _cvStoryRefTimer = setTimeout(() => {
    _cvStoryRefTimer = null;
    if (typeof cvLoadStories === 'function') cvLoadStories();
  }, 1200);
}

const _cvReactPending = new Map();
let _cvReactFlushTimer = null;
function cvQueueReactionSync(post) {
  if (!post || !post.id) return;
  _cvReactPending.set(post.id, post);
  if (!_cvReactFlushTimer) {
    _cvReactFlushTimer = setTimeout(async () => {
      _cvReactFlushTimer = null;
      const items = Array.from(_cvReactPending.values());
      _cvReactPending.clear();
      if (!sb || !items.length) return;
      await Promise.all(items.map(p =>
        sb.from('cv_posts').update({
          reactions: p.reactions || {},
          reacted_by: p.reactedBy || {},
          reposts: Number(p.reposts || 0),
          reposted_by: Array.isArray(p.repostedBy) ? p.repostedBy : []
        }).eq('id', p.id)
      )).catch(() => {});
    }, 1200);
  }
}

const _cvKeyCache = new Map();
async function _cvGetThreadCryptoKey(threadKey) {
  const tk = String(threadKey || 'default').trim().toLowerCase();
  if (_cvKeyCache.has(tk)) return _cvKeyCache.get(tk);
  if (!window.crypto || !window.crypto.subtle) return null;
  const enc = new TextEncoder();
  const digest = await crypto.subtle.digest('SHA-256', enc.encode('CampusVault-DZ-DM-v1|' + tk));
  const key = await crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
  _cvKeyCache.set(tk, key);
  return key;
}

function _cvBufToB64(buf) {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function _cvB64ToBuf(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function cvEncryptDmText(threadKey, plainText) {
  const txt = String(plainText || '');
  if (!txt || txt.startsWith('[CV_VOICE:') || txt.startsWith('[CV_ENC:')) return txt;
  try {
    const key = await _cvGetThreadCryptoKey(threadKey);
    if (!key) return txt;
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(txt));
    return `[CV_ENC:${_cvBufToB64(iv)}]${_cvBufToB64(ct)}`;
  } catch (e) {
    return txt;
  }
}

async function cvDecryptDmText(threadKey, rawText) {
  const txt = String(rawText || '');
  const m = txt.match(/^\[CV_ENC:([A-Za-z0-9+/=]+)\]([A-Za-z0-9+/=]+)$/);
  if (!m) return txt;
  try {
    const key = await _cvGetThreadCryptoKey(threadKey);
    if (!key) return '🔒 Encrypted message';
    const iv = _cvB64ToBuf(m[1]);
    const ct = _cvB64ToBuf(m[2]);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
    return new TextDecoder().decode(pt);
  } catch (e) {
    return '🔒 Encrypted message';
  }
}

let _cvAudioCtx = null;
let _cvRingIv = null;
const _CV_BASE_TITLE = document.title || 'CampusVault — L1 University Ecosystem';

function _cvGetAudioCtx() {
  try {
    if (!_cvAudioCtx) _cvAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (_cvAudioCtx.state === 'suspended') _cvAudioCtx.resume().catch(() => {});
    return _cvAudioCtx;
  } catch (e) { return null; }
}

function cvPlayDmChime() {
  const ctx = _cvGetAudioCtx();
  if (!ctx) return;
  try {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(660, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);
    g.gain.setValueAtTime(0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + 0.23);
  } catch (e) {}
}

function cvStartRingtone() {
  cvStopRingtone();
  const beep = () => {
    const ctx = _cvGetAudioCtx();
    if (!ctx) return;
    try {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(523.25, ctx.currentTime);
      o.frequency.setValueAtTime(659.25, ctx.currentTime + 0.16);
      g.gain.setValueAtTime(0.11, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.36);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + 0.38);
    } catch (e) {}
  };
  beep();
  _cvRingIv = setInterval(beep, 1800);
}

function cvStopRingtone() {
  if (_cvRingIv) { clearInterval(_cvRingIv); _cvRingIv = null; }
}

function cvUpdateTabBadge() {
  try {
    const unreadDm = (state.dms || []).reduce((s, d) => s + (Number(d.unread) || 0), 0);
    const unreadNf = (state.notifs || []).filter(n => !n.read).length;
    const total = unreadDm + unreadNf;
    document.title = total > 0 ? `(${total}) ${_CV_BASE_TITLE}` : _CV_BASE_TITLE;
  } catch (e) {}
}
setInterval(cvUpdateTabBadge, 2000);

async function cvSaveQaOnline(qObj) {
  if (!sb || !state.user?.id || !qObj?.id) return;
  try {
    await sb.from('cv_qa').upsert({
      id: qObj.id,
      title: qObj.title || '',
      body: qObj.body || '',
      author_id: state.user.id,
      author_name: qObj.author || state.user.name || 'Student',
      major: qObj.major || state.major || 'ST',
      votes: Number(qObj.votes || 1),
      solved: false,
      answers: Array.isArray(qObj.answers) ? qObj.answers : []
    }, { onConflict: 'id' });
  } catch (e) { console.warn('cvSaveQaOnline:', e); }
}

async function cvUpdateQaOnline(qObj) {
  if (!sb || !qObj?.id) return;
  try {
    await sb.from('cv_qa').update({
      answers: Array.isArray(qObj.answers) ? qObj.answers : [],
      solved: (qObj.answers || []).some(a => a.accepted),
      votes: Number(qObj.votes || 0)
    }).eq('id', qObj.id);
  } catch (e) { console.warn('cvUpdateQaOnline:', e); }
}

async function cvUploadResourcePdfOnline(file, meta) {
  if (!sb || !state.user?.id) return { ok: false, error: 'Sign in required' };
  const role = state.user?.role;
  if (role !== 'founder' && role !== 'admin' && role !== 'moderator') {
    return { ok: false, error: 'Only Founder / Admin / Moderator can upload PDFs' };
  }
  try {
    const rid = 'r' + Date.now();
    const safeName = String(file.name || 'document.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${meta.major || state.major}/${rid}_${safeName}`;
    const up = await sb.storage.from('resources').upload(storagePath, file, { contentType: 'application/pdf', upsert: true });
    if (up.error) return { ok: false, error: up.error.message };
    const pub = sb.storage.from('resources').getPublicUrl(storagePath);
    const url = pub?.data?.publicUrl || '';
    const { error } = await sb.from('cv_resources').insert({
      id: rid,
      major: meta.major || state.major || 'ST',
      mod_id: meta.modId || '',
      type: meta.type || 'EXAM',
      title: meta.title || file.name,
      year: Number(meta.year || 2026),
      url,
      author_name: state.user.name || 'CAMPUSVAULT',
      desc: meta.desc || 'Uploaded via CampusVault'
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true, id: rid, url };
  } catch (e) {
    return { ok: false, error: e.message || 'Upload failed' };
  }
}
