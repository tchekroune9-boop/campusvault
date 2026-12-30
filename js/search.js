/* CampusVault: search.js */
/* CampusVault: search.js */
function openMobileAllMenu() {
  const groups = window.__cvNavGroups || [];
  const ICONS = window.__cvIcons || {};
  const ico = d => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="${d}"/></svg>`;
  openDrawer(`
    <div class="modal-head"><h3>All Menu</h3><button class="icon-btn" id="clMobM">×</button></div>
    <div class="stack" style="gap:6px;">
      ${groups.map(g => `<div class="side-group-label">${g.label}</div>` + g.items.map(it =>
        `<button class="side-btn ${state.view === it.id ? 'active' : ''}" data-mob-go="${it.id}">${ico(ICONS[it.id] || '')}<span>${it.label}</span>${it.count ? `<span class="nav-count">${it.count}</span>` : ''}</button>`
      ).join('')).join('')}
      <div class="side-group-label">Community</div>
      <button class="side-btn ${state.view === 'team' ? 'active' : ''}" data-mob-go="team"><span style="width:16px;text-align:center;">🤝</span><span>Team &amp; Sponsors</span></button>
    </div>
    <div class="flex items-center justify-between gap-8 mt-12" style="padding-top:12px;border-top:1.5px solid var(--border-soft);">
      <div class="lang-switch">
        <button data-mlang-dr="en" class="${state.lang==='en'?'active':''}">EN</button>
        <button data-mlang-dr="fr" class="${state.lang==='fr'?'active':''}">FR</button>
        <button data-mlang-dr="ar" class="${state.lang==='ar'?'active':''}">AR</button>
      </div>
      <button class="btn btn-surface btn-sm" id="mobDrTheme">${state.theme==='dark'?'☀ Light':'☾ Dark'}</button>
    </div>
    <button class="btn btn-accent mt-8" id="mobDrAuth">${state.user ? 'Sign out (' + esc(state.user.name) + ')' : '→ Sign in / Test Roles'}</button>
  `);
  document.getElementById('clMobM').addEventListener('click', closeDrawer);
  document.querySelectorAll('[data-mob-go]').forEach(b => b.addEventListener('click', () => { closeDrawer(); nav(b.dataset.mobGo); }));
  document.querySelectorAll('[data-mlang-dr]').forEach(b => b.addEventListener('click', () => { state.lang = b.dataset.mlangDr; saveState(); renderAll(); openMobileAllMenu(); }));
  document.getElementById('mobDrTheme').addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; saveState(); applyTheme(); openMobileAllMenu(); });
  document.getElementById('mobDrAuth').addEventListener('click', () => { closeDrawer(); if (state.user) { cvSignOut(); } else openAuthModal(); });
}

let searchQuery = '';
let searchTab = 'all';

function renderSearchPage() {
  const q = searchQuery.trim().toLowerCase();

  // Build deduplicated People list from active user + real post/QA/DM records
  const pMap = new Map();
  const addP = (name, handle, major, info) => {
    if (!name || name === 'Anonymous Student') return;
    const k = name.toLowerCase();
    if (!pMap.has(k)) pMap.set(k, { name, handle: handle || '@' + name.toLowerCase().replace(/[^a-z0-9]/g,''), major: major || state.major, info: info || 'Student' });
  };
  if (state.user) addP(state.user.name, state.profile?.handle || '@student', state.major, state.user.role === 'founder' ? 'Founder' : state.user.role === 'admin' ? 'Admin' : 'Student');
  (state.posts || []).forEach(p => { if (!p.anon) addP(p.author, p.handle, p.major, p.authorRole || 'Student'); });
  (state.qa || []).forEach(x => addP(x.author, '', x.major, 'Q&A Member'));
  (state.dms || []).forEach(d => addP(d.name, d.handle, d.major, 'Chat Contact'));
  if (typeof PEER_PROFILES === 'object' && PEER_PROFILES) { Object.values(PEER_PROFILES).forEach(pp => addP(pp.name, pp.handle, pp.major, pp.role === 'founder' ? 'Founder' : pp.role === 'admin' ? 'Admin' : 'Student')); }
  const PEOPLE = Array.from(pMap.values());

  const SECTIONS = [
    { id: 'home', icon: '🏠', name: 'Home', desc: 'Dashboard & University Calendar' },
    { id: 'majors', icon: '🎓', name: 'Majors', desc: 'ST, SM, SNV, Informatique, Médecine' },
    { id: 'vault', icon: '📁', name: 'Resource Vault', desc: 'Exams, TDs & Saved PDFs' },
    { id: 'feed', icon: '⚡', name: 'Campus Feed', desc: 'Student posts & updates' },
    { id: 'qa', icon: '❓', name: 'Academic Q&A', desc: 'Ask & answer questions' },
    { id: 'messages', icon: '💬', name: 'Messages / Chat', desc: 'Direct messages & study rooms' },
    { id: 'calc', icon: '🏆', name: 'XP Shop & Leaders', desc: 'Leaderboard & spend XP' },
    { id: 'study', icon: '⏱️', name: 'Study Space', desc: 'Pomodoro, checklists & YouTube lectures' },
    { id: 'collections', icon: '🔖', name: 'Saved Collections', desc: 'Bookmarked PDFs & posts' },
    { id: 'team', icon: '🤝', name: 'Team & Sponsors', desc: 'Who builds CampusVault' },
    { id: 'settings', icon: '⚙️', name: 'Settings & Studio', desc: 'Account, theme & moderation' }
  ];

  const sectionHits = SECTIONS.filter(s => !q || (s.name + ' ' + s.desc).toLowerCase().includes(q));
  const majorHits = Object.values(MAJORS).filter(m => !q || (m.code + m.name.en + m.name.fr).toLowerCase().includes(q));
  const modHits = Object.values(MAJORS).flatMap(m => m.modules.map(mod => ({ mod, major: m }))).filter(x => !q || (x.mod.name + x.major.code).toLowerCase().includes(q)).slice(0, 6);
  const peopleHits = PEOPLE.filter(p => !q || (p.name + p.handle + p.major + p.info).toLowerCase().includes(q));
  const resHits = state.resources.filter(r => !q || (r.title + r.type + r.major + (findMod(r.modId).mod.name||'')).toLowerCase().includes(q));
  const postHits = state.posts.filter(p => !q || (p.text + p.author + p.major).toLowerCase().includes(q)).slice(0, 4);
  const qaHits = state.qa.filter(x => !q || (x.title + x.body).toLowerCase().includes(q)).slice(0, 4);
  const total = sectionHits.length + majorHits.length + modHits.length + peopleHits.length + resHits.length + postHits.length + qaHits.length;

  const el = document.getElementById('view-search');
  el.innerHTML = `
    <div class="sec-head">
      <div><h2>Search &amp; Explore</h2><div class="subtle">${total} results — Sections, Majors, People, Modules, PDFs, Feed &amp; Q&amp;A</div></div>
      <button class="btn btn-surface btn-sm" data-nav="home">Close</button>
    </div>
    <div class="card mb-12">
      <div class="flex gap-8 mb-12">
        <input class="input" id="srPageInp" value="${esc(searchQuery)}" placeholder="Search people, majors, sections, modules, PDFs, or questions...">
        <button class="btn btn-surface btn-sm" id="srClear">Clear</button>
      </div>
      <div class="flex items-center gap-6 wrap">
        <span class="subtle">Quick:</span>
        ${['ST','SM','SNV','Informatique','Médecine','Analyse','Physique','Exam'].map(t => `<button class="chip" data-sr-rec="${t}">${t}</button>`).join('')}
      </div>
    </div>
    <div class="pill-row mb-12">
      ${[
        ['all','All ('+total+')'],
        ['sections','🧭 Sections ('+sectionHits.length+')'],
        ['majors','🎓 Majors ('+majorHits.length+')'],
        ['people','👤 People ('+peopleHits.length+')'],
        ['mods','📘 Modules ('+modHits.length+')'],
        ['vault','📄 PDFs ('+resHits.length+')'],
        ['feed','⚡ Feed ('+postHits.length+')'],
        ['qa','❓ Q&A ('+qaHits.length+')']
      ].map(([id,lb]) => `<button class="chip ${searchTab===id?'active':''}" data-sr-tab="${id}">${lb}</button>`).join('')}
    </div>
    <div class="grid-2">
      ${(searchTab==='all'||searchTab==='sections') ? `<div class="card"><strong style="font-size:15px;">🧭 App Sections</strong><div class="stack mt-12">${sectionHits.map(s => `<button class="vault-row" data-sr-sec="${s.id}"><div class="vault-row-left"><span style="font-size:18px;">${s.icon}</span><div><strong>${esc(s.name)}</strong><div class="subtle">${esc(s.desc)}</div></div></div><span class="subtle">Go →</span></button>`).join('') || '<div class="subtle">No matching sections.</div>'}</div></div>` : ''}
      ${(searchTab==='all'||searchTab==='majors') ? `<div class="card"><strong style="font-size:15px;">🎓 Majors</strong><div class="stack mt-12">${majorHits.map(m => `<button class="vault-row" data-sr-maj="${m.code}"><div class="vault-row-left"><span style="font-size:20px;">${m.icon}</span><div><strong>${esc(m.name[state.lang])}</strong><div class="subtle">${m.code} · L1 Active</div></div></div><span class="sticker" style="background:${m.color};color:#fff;">Open</span></button>`).join('') || '<div class="subtle">No matching majors.</div>'}</div></div>` : ''}
      ${(searchTab==='all'||searchTab==='people') ? `<div class="card"><strong style="font-size:15px;">👤 People &amp; Students</strong><div class="stack mt-12">${peopleHits.map(p => `<div class="vault-row" style="cursor:pointer;" data-view-profile="${esc(p.name)}" data-view-maj="${p.major}"><div class="vault-row-left"><span class="avatar" style="background:${mj(p.major).color}">${p.name.slice(0,2).toUpperCase()}</span><div><strong>${esc(p.name)}</strong><div class="subtle">${esc(p.handle)} · ${p.major} · ${esc(p.info)}</div></div></div><div class="flex gap-6"><button class="btn btn-surface btn-sm" data-view-profile="${esc(p.name)}" data-view-maj="${p.major}">Profile</button><button class="btn btn-accent btn-sm" data-dm-name="${esc(p.name)}" data-dm-maj="${p.major}">DM</button></div></div>`).join('') || '<div class="subtle">No matching students yet. Sign in or post to appear here!</div>'}</div></div>` : ''}
      ${(searchTab==='all'||searchTab==='mods') ? `<div class="card"><strong style="font-size:15px;">📘 Modules</strong><div class="stack mt-12">${modHits.map(x => `<button class="vault-row" data-sr-m="${x.mod.id}"><div class="vault-row-left"><span class="sticker" style="background:${x.major.color};color:#fff;">${x.major.code}</span><strong>${esc(x.mod.name)}</strong></div><span class="subtle">${semLabel(x.mod.sem)} →</span></button>`).join('') || '<div class="subtle">No matching modules.</div>'}</div></div>` : ''}
      ${(searchTab==='all'||searchTab==='vault') ? `<div class="card"><strong style="font-size:15px;">📄 Vault PDFs</strong><div class="stack mt-12">${resHits.slice(0,5).map(r => vaultRowHtml(r)).join('') || '<div class="subtle">No matching PDFs.</div>'}</div></div>` : ''}
      ${(searchTab==='all'||searchTab==='feed') ? `<div class="card"><strong style="font-size:15px;">⚡ Campus Feed</strong><div class="stack mt-12">${postHits.map(p => `<div class="card-flat"><strong>${esc(p.anon?'Anonymous Student':p.author)} · ${p.major}</strong><div class="muted" style="font-size:13px;">${esc(p.text.slice(0,110))}</div></div>`).join('') || '<div class="subtle">No matching posts.</div>'}</div></div>` : ''}
      ${(searchTab==='all'||searchTab==='qa') ? `<div class="card"><strong style="font-size:15px;">❓ Academic Q&amp;A</strong><div class="stack mt-12">${qaHits.map(q => `<button class="vault-row" data-sr-q="${q.id}"><strong>${esc(q.title)}</strong><span class="sticker st-soft">${q.major}</span></button>`).join('') || '<div class="subtle">No matching questions.</div>'}</div></div>` : ''}
    </div>
  `;
  const inp = document.getElementById('srPageInp');
  inp.addEventListener('input', () => { searchQuery = inp.value; const at = inp.selectionStart; renderSearchPage(); const next = document.getElementById('srPageInp'); if (next) { next.focus(); next.setSelectionRange(at, at); } });
  document.getElementById('srClear').addEventListener('click', () => { searchQuery = ''; renderSearchPage(); });
  el.querySelectorAll('[data-sr-rec]').forEach(b => b.addEventListener('click', () => { searchQuery = b.dataset.srRec; renderSearchPage(); }));
  el.querySelectorAll('[data-sr-tab]').forEach(b => b.addEventListener('click', () => { searchTab = b.dataset.srTab; renderSearchPage(); }));
  el.querySelectorAll('[data-sr-sec]').forEach(b => b.addEventListener('click', () => nav(b.dataset.srSec)));
  el.querySelectorAll('[data-sr-maj]').forEach(b => b.addEventListener('click', () => openMajorPage(b.dataset.srMaj)));
  el.querySelectorAll('[data-sr-m]').forEach(b => b.addEventListener('click', () => openModulePage(b.dataset.srM)));
  el.querySelectorAll('[data-sr-q]').forEach(b => b.addEventListener('click', () => { nav('qa'); openQaDrawer(b.dataset.srQ); }));
  bindCommon(el);
  if (!q && inp) { setTimeout(() => inp.focus(), 40); }
}
