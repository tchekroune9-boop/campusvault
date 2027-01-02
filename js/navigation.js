/* CampusVault: navigation.js */
/* CampusVault: navigation.js */
function renderNav() {
  const unreadDm = state.dms.filter(d => !d.archived).reduce((s, c) => s + (c.unread || 0), 0);
  const unreadNf = state.notifs.filter(n => !n.read).length;
  document.getElementById('notifBadge').textContent = unreadNf;
  document.getElementById('notifBadge').style.display = unreadNf > 0 ? 'grid' : 'none';

  const ico = d => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="${d}"/></svg>`;
  const ICONS = {
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    majors: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z',
    vault: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm0-2v2m0 6v2m3-5h2m-10 0h2',
    calc: 'M6 9H4.5a2.5 2.5 0 0 1 0-5H6m12 5h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22m7-7.34V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2z',
    study: 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 5v5l3 2',
    feed: 'M13 2 3 14h9l-1 8 10-12h-9l1-8z',
    qa: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
    communities: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm14 14v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    messages: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm16 2-8 6-8-6',
    collections: 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z',
    support: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
    profile: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
    settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.4-3a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'
  };
  const groups = [
    { label: t('grp_main'), items: [
      { id: 'home', label: t('home') },
      { id: 'majors', label: t('majors') },
      { id: 'vault', label: t('vault') },
      { id: 'feed', label: t('feed') },
      { id: 'messages', label: t('messages'), count: unreadDm }
    ]},
    { label: t('grp_tools'), items: [
      { id: 'calc', label: t('calc') },
      { id: 'study', label: t('study') },
      { id: 'collections', label: t('collections') },
      { id: 'profile', label: t('profile') },
      { id: 'settings', label: t('settings') }
    ]}
  ];
  window.__cvNavGroups = groups;
  window.__cvIcons = ICONS;
  document.getElementById('sideNav').innerHTML = groups.map(g =>
    `<div class="side-group-label">${g.label}</div>` +
    g.items.map(it => `<button class="side-btn ${state.view === it.id || (it.id === 'majors' && (state.view === 'major-detail' || state.view === 'module-detail')) || (it.id === 'feed' && state.view === 'qa') || (it.id === 'messages' && state.view === 'communities') || (it.id === 'settings' && (state.view === 'support' || state.view === 'founder')) ? 'active' : ''}" data-nav="${it.id}">
      ${ico(ICONS[it.id])}<span>${it.label}</span>${it.count ? `<span class="nav-count">${it.count}</span>` : ''}
    </button>`).join('')
  ).join('');

  const mob = [
    { id: 'home', label: t('home') },
    { id: 'majors', label: t('majors') },
    { id: 'feed', label: t('feed') },
    { id: 'messages', label: t('messages') },
    { id: 'profile', label: t('profile') }
  ];
  const inMore = ['vault', 'calc', 'study', 'collections', 'qa', 'communities', 'support', 'team', 'settings'].includes(state.view);
  document.getElementById('mobileNav').innerHTML = mob.map(it => {
    const isAct = state.view === it.id || (it.id === 'majors' && (state.view === 'major-detail' || state.view === 'module-detail'));
    const bCount = it.id === 'messages' ? unreadDm : 0;
    return `<button type="button" class="cv-tab-btn ${isAct ? 'active' : ''}" ${isAct ? 'aria-current="page"' : ''} data-nav="${it.id}"><span class="cv-tab-ico-wrap">${ico(ICONS[it.id])}${bCount ? `<span class="cv-tab-badge">${bCount > 9 ? '9+' : bCount}</span>` : ''}</span><span>${it.label}</span></button>`;
  }).join('') + `<button type="button" id="btnMobMore" class="cv-tab-btn ${inMore ? 'active' : ''}" ${inMore ? 'aria-current="page"' : ''}><span class="cv-tab-ico-wrap">${ico('M4 6h16M4 12h16M4 18h16')}${unreadNf ? `<span class="cv-tab-badge">${unreadNf > 9 ? '9+' : unreadNf}</span>` : ''}</span><span>More</span></button>`;
  const _mm = document.getElementById('btnMobMore');
  if (_mm) _mm.addEventListener('click', openMobileMoreSheet);

  const slot = document.getElementById('sideAuthSlot');
  slot.innerHTML = state.user
    ? `<button class="btn btn-surface btn-sm" style="width:100%;" id="btnSignOutSide">${esc(state.user.name)} · ${t('out')}</button>`
    : `<button class="btn btn-surface btn-sm" style="width:100%;" id="btnSignInSide">${t('signin')}</button>`;
  const so = document.getElementById('btnSignOutSide'); if (so) so.addEventListener('click', () => cvSignOut());
  const si = document.getElementById('btnSignInSide'); if (si) si.addEventListener('click', () => openAuthModal());

  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const cur = document.getElementById('view-' + state.view);
  if (cur) cur.classList.add('active');
  document.getElementById('btnMobSearch').style.display = window.innerWidth <= 640 ? 'grid' : 'none';
  const tsi = document.getElementById('btnTopSignIn');
  if (tsi) {
    if (state.user) {
      const rIco = state.user.role === 'founder' ? '👑 ' : state.user.role === 'admin' ? '🛡️ ' : '';
      tsi.textContent = rIco + state.user.name.split(' ')[0];
      tsi.className = 'btn btn-surface btn-sm';
    } else {
      tsi.textContent = 'Sign in';
      tsi.className = 'btn btn-accent btn-sm';
    }
  }
}

function getProgress(code = state.major) {
  let total = 0, done = 0;
  mj(code).modules.forEach(m => m.chapters.forEach((_, i) => { total++; if (state.checked[`${m.id}:${i}`]) done++; }));
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

function openMobileMoreSheet() {
  const items = [
    { id: 'vault', icon: '🔐', title: 'Vault (PDFs)', sub: 'L1 documents & exams' },
    { id: 'collections', icon: '🧠', title: 'Personal Space', sub: 'Notes, Mind Map & Reminders' },
    { id: 'study', icon: '👥', title: 'Study Space', sub: 'Co-watch & Whiteboard' },
    { id: 'calc', icon: '🧮', title: 'LMD Calc & XP', sub: 'GPA, Daily XP & Shop' },
    { id: 'qa', icon: '❓', title: 'Academic Q&A', sub: 'Ask classmates' },
    { id: 'communities', icon: '🏛', title: 'Communities', sub: 'Study groups' },
    { id: 'support', icon: '🛟', title: 'Support', sub: 'Tickets & help' },
    { id: 'team', icon: '🤝', title: 'Team & Sponsors', sub: 'Contributors' },
    { id: 'settings', icon: '⚙️', title: 'Settings', sub: 'Theme, language & account' }
  ];
  const html = `
    <div class="cv-sheet-title-row">
      <div><strong style="font-size:16px;">✨ All Campus Tools</strong><div class="subtle" style="font-size:12px;">Every desktop feature, one tap away.</div></div>
      <button type="button" class="icon-btn" id="clMobMore" aria-label="Close">×</button>
    </div>
    <div class="grid-2" style="gap:8px;padding-bottom:8px;">
      ${items.map(it => `<button type="button" class="card card-click" data-mobnav="${it.id}" style="padding:11px;text-align:left;display:flex;align-items:center;gap:9px;">
        <span style="font-size:20px;">${it.icon}</span>
        <span style="min-width:0;"><strong style="display:block;font-size:13px;">${it.title}</strong><span class="subtle" style="font-size:11px;">${it.sub}</span></span>
      </button>`).join('')}
    </div>`;
  const bind = root => {
    root.querySelector('#clMobMore')?.addEventListener('click', () => typeof cvCloseSheet === 'function' ? cvCloseSheet() : closeModal());
    root.querySelectorAll('[data-mobnav]').forEach(b => b.addEventListener('click', () => {
      if (typeof cvCloseSheet === 'function') cvCloseSheet(); else closeModal();
      nav(b.dataset.mobnav);
    }));
  };
  if (typeof cvOpenSheet === 'function') cvOpenSheet(html, bind);
  else { openModal(html); bind(document.getElementById('modalContent')); }
}
