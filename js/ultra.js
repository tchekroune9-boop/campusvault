/* CampusVault: ultra.js */
/* ============================================================
   CampusVault ULTRA layer
   Tutorial tour · ⚡ volt command palette · staff badges &
   exclusive founder/admin tools & themes · Extras in settings
   · support fast-track · Team & Sponsors page · avatar/banner
   presets. Self-contained, never throws, own storage keys.
   ============================================================ */
(function () {
  'use strict';
  if (window.__CV_ULTRA__) return;
  window.__CV_ULTRA__ = true;

  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  function escX(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var APP = {
    nav: function (v) { try { nav(v); } catch (e) { try { state.view = v; saveState(); renderAll(); } catch (e2) {} } },
    toast: function (m) { try { toast(m); } catch (e) { var w = document.getElementById('toastWrap'); if (w) { var el = document.createElement('div'); el.className = 'toast'; el.textContent = m; w.appendChild(el); setTimeout(function () { el.remove(); }, 2400); } } },
    modal: function (h) { try { openModal(h); } catch (e) { APP.toast('Modal unavailable'); } }
  };
  function role() { try { return (state.user && state.user.role) || 'student'; } catch (e) { return 'student'; } }
  function isStaff() { var r = role(); return r === 'founder' || r === 'admin'; }

  /* ---------- role guard for exclusive staff themes ---------- */
  var STAFF_THEMES = { gold: 'founder', emerald: 'admin' };
  setInterval(function () {
    var t = document.documentElement.getAttribute('data-theme');
    if (STAFF_THEMES[t] && role() !== STAFF_THEMES[t]) {
      document.documentElement.setAttribute('data-theme', 'light');
      try { state.theme = 'light'; saveState(); } catch (e) {}
      APP.toast('That theme is reserved for the ' + STAFF_THEMES[t] + ' 👑');
    }
  }, 2500);

  /* ---------- default avatar & banner for fresh users ---------- */
  function svgAvatar(i, ch) {
    var g = [['#2563EB','#7C3AED'],['#16A34A','#0D9488'],['#E11D48','#F59E0B'],['#7C3AED','#DB2777'],['#0D9488','#2563EB'],['#D97706','#E11D48'],['#4F46E5','#06B6D4'],['#DC2626','#7C2D12'],['#059669','#2563EB'],['#7C3AED','#F59E0B'],['#2563EB','#1A1816'],['#B8860B','#7C3AED']][i % 12];
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + g[0] + '"/><stop offset="1" stop-color="' + g[1] + '"/></linearGradient></defs><rect width="80" height="80" rx="40" fill="url(#g)"/><text x="40" y="52" text-anchor="middle" font-family="Arial" font-size="30" font-weight="900" fill="#fff">' + (ch || 'S') + '</text></svg>';
    return 'data:image/svg+xml,' + encodeURIComponent(s);
  }
  function svgBanner(i) {
    var g = [['#2563EB','#7C3AED','#E11D48'],['#0D9488','#2563EB','#7C3AED'],['#F59E0B','#E11D48','#7C3AED'],['#16A34A','#0D9488','#2563EB'],['#1A1816','#7C3AED','#2563EB'],['#B8860B','#F5D061','#D4A017']][i % 6];
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 80"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + g[0] + '"/><stop offset=".5" stop-color="' + g[1] + '"/><stop offset="1" stop-color="' + g[2] + '"/></linearGradient></defs><rect width="300" height="80" fill="url(#b)"/><circle cx="260" cy="18" r="34" fill="rgba(255,255,255,.12)"/><circle cx="40" cy="70" r="26" fill="rgba(255,255,255,.10)"/></svg>';
    return 'data:image/svg+xml,' + encodeURIComponent(s);
  }
  var AV_EMOJI = ['🚀', '⚡', '🌟', '🦅', '🦁', '🐳', '🦋', '🔥', '🌱', '🎧', '📚', '👑'];

  /* ---------- ⚡ VOLT COMMAND PALETTE ---------- */
  var PAL = [
    { sec: 'Pages' },
    { i: '🏠', l: 'Home', fn: function () { APP.nav('home'); } },
    { i: '📚', l: 'Explore Majors', fn: function () { APP.nav('majors'); } },
    { i: '🗂', l: 'The Vault — PDFs & resources', fn: function () { APP.nav('vault'); } },
    { i: '📰', l: 'Campus Feed', fn: function () { APP.nav('feed'); } },
    { i: '❓', l: 'Academic Q&A', fn: function () { APP.nav('qa'); } },
    { i: '👥', l: 'Communities', fn: function () { APP.nav('communities'); } },
    { i: '💬', l: 'Campus Chat', fn: function () { APP.nav('messages'); } },
    { i: '🔔', l: 'Notifications', fn: function () { APP.nav('notifications'); } },
    { i: '⭐', l: 'Collections (saved)', fn: function () { APP.nav('collections'); } },
    { i: '👤', l: 'My Profile', fn: function () { APP.nav('profile'); } },
    { i: '🧮', l: 'LMD Calculator', fn: function () { APP.nav('calc'); } },
    { i: '📖', l: 'Study Space', fn: function () { APP.nav('study'); } },
    { i: '🛟', l: 'Support & Tickets', fn: function () { APP.nav('support'); } },
    { i: '⚙️', l: 'Settings', fn: function () { APP.nav('settings'); } },
    { i: '🤝', l: 'Team & Sponsors', fn: function () { APP.nav('team'); } },
    { sec: 'Quick actions' },
    { i: '➕', l: 'Create Post', fn: function () { try { openCreatePostModal(); } catch (e) { APP.nav('feed'); } } },
    { i: '🔍', l: 'Global Search', fn: function () { try { openSearch(); } catch (e) { APP.nav('search'); } } },
    { i: '🎓', l: 'Replay the tutorial tour', fn: function () { closeModal(); setTimeout(startTour, 150); } },
    { i: '🌗', l: 'Cycle theme', fn: function () { try { document.getElementById('btnTheme').click(); } catch (e) {} } }
  ];
  var STAFF_PAL = [
    { sec: '👑 Staff only', staff: true },
    { i: '📣', l: 'Broadcast a global announcement', fn: function () { try { openBroadcastPopup(); } catch (e) { APP.toast('Open Settings → Admin Panel'); } } },
    { i: '🛡️', l: 'Admin Panel (reports, bans, verify)', fn: function () { try { state.settingsTab = 'admin'; saveState(); APP.nav('settings'); } catch (e) {} } },
    { i: '🚀', l: 'Founder Studio (site builder & ads)', fn: function () { APP.nav('founder'); } },
    { i: '👑', l: 'Founder Command Prompt', fn: function () { try { openFounderCommandPrompt(); } catch (e) { APP.toast('Founder only'); } } },
    { i: '🤝', l: 'Review team applications', fn: function () { showApplications(); } },
    { i: '🟡', l: 'Founder Gold theme', fn: function () { if (role() === 'founder') { try { state.theme = 'gold'; saveState(); applyTheme(); } catch (e) {} } } },
    { i: '🟢', l: 'Admin Emerald theme', fn: function () { if (role() === 'admin') { try { state.theme = 'emerald'; saveState(); applyTheme(); } catch (e) {} } } }
  ];
  function openPalette() {
    var items = PAL.concat(isStaff() ? STAFF_PAL : []);
    APP.modal('<div class="modal-head"><h3>⚡ Quick Vault</h3><button class="icon-btn" id="cvPc">×</button></div>' +
      '<input class="input" id="cvPalInp" placeholder="Jump anywhere: study, team, broadcast...">' +
      '<div class="stack mt-12" id="cvPalOut" style="gap:6px;max-height:55vh;overflow-y:auto;"></div>');
    try { document.getElementById('clSr') && 0; } catch (e) {}
    var inp = document.getElementById('cvPalInp'), out = document.getElementById('cvPalOut');
    function draw() {
      var q = (inp.value || '').trim().toLowerCase();
      var h = '', curSec = '';
      items.forEach(function (it, idx) {
        if (it.sec) { curSec = it.sec; return; }
        if (q && (it.l.toLowerCase().indexOf(q) === -1)) return;
        if (curSec) { h += '<div class="cv-pal-head">' + curSec + '</div>'; curSec = null; }
        h += '<button class="cv-pal-item' + (it.staff ? ' staff' : '') + '" data-cvi="' + idx + '"><span>' + it.i + '</span><span>' + it.l + '</span>' + (it.staff ? '<span class="cv-pal-k">STAFF</span>' : '') + '</button>';
      });
      out.innerHTML = h || '<div class="subtle">Nothing found.</div>';
      out.querySelectorAll('[data-cvi]').forEach(function (b) {
        b.addEventListener('click', function () { try { closeModal(); } catch (e) {} items[+b.getAttribute('data-cvi')].fn(); });
      });
    }
    inp.addEventListener('input', draw); draw();
    var pc = document.getElementById('cvPc'); if (pc) pc.addEventListener('click', function () { try { closeModal(); } catch (e) {} });
    setTimeout(function () { inp.focus(); }, 60);
  }

  /* ---------- 🎓 TUTORIAL TOUR ---------- */
  var TOUR = [
    { sel: '.brand', t: 'Welcome to CampusVault!', d: 'Your all-in-one L1 hub: courses, PDFs, exams, community and study tools. This 60-second tour shows you every page — click Next to glide through.', home: true },
    { sel: '#view-home .cv-plus-bar, #view-home', t: 'Home & Stories', d: 'Your daily dashboard: founder news, exam countdowns and campus stories. Use the filter chips on top to see stories from your major only (ST, SM, SNV, INFO, MED).' },
    { sel: '#btnSearch', t: 'Search everything', d: 'One bar for the whole campus: majors, modules, PDFs, posts, Q&A and students. Press Ctrl+K anywhere.' },
    { sel: '#view-majors, .side-nav', t: 'Majors & Modules', d: 'Pick your major (ST, SM, SNV, Informatique, Médecine) to open courses, chapter resources, past exams and your progress per module.' },
    { sel: '#view-vault, #sideNav', t: 'The Vault', d: 'Every shared PDF, exam and summary, filterable by type and major. Open PDFs right inside the page — no downloads needed.' },
    { sel: '#view-feed, #sideNav', t: 'Campus Feed', d: 'The social heart: posts, polls and founder announcements. Filter by Docs 📄, Exams 📝, Help ❓ or Popular 🔥 — plus keyword search.' },
    { sel: '#view-study, #sideNav', t: 'Study Space', d: 'Focus timer with presets (25/5, 50/10, 90/15), to-do list, flashcards and a distraction-free mode. Sessions count toward your daily quests.' },
    { sel: '#view-support, #sideNav', t: 'Support & Tickets', d: 'Stuck? Banned content? Bug? Open a ticket — admins reply fast, and staff have a private console here.' },
    { sel: '.cv-pill, .topbar-right', t: 'Your streak & quests 🔥', d: 'Check in daily to grow your flame, earn XP, level up and complete 5 daily quests. Come back tomorrow — the streak resets if you skip a day!' },
    { sel: '.cv-volt-fab', t: '⚡ Quick Vault', d: 'The lightning bolt jumps you anywhere in one click. Staff members get exclusive commands here too. You are ready — welcome aboard! 🚀', end: true }
  ];
  var tStep = 0, tOv = null;
  function startTour() {
    tStep = 0;
    if (!tOv) { tOv = document.createElement('div'); tOv.id = 'cvTourOv'; document.body.appendChild(tOv); }
    tOv.style.display = 'block';
    drawTour();
  }
  function syncTourPill() {
    var pill = document.getElementById('btnTutorialPill');
    if (!pill) return;
    var done = Boolean((LS.get('cvultra_tour', null) || {}).done || (typeof state !== 'undefined' && state && state.tutorialCompleted));
    pill.style.display = done ? 'none' : 'inline-flex';
  }
  function stopTour(done) {
    if (tOv) tOv.style.display = 'none';
    LS.set('cvultra_tour', { done: true, at: Date.now() });
    try { if (typeof state !== 'undefined' && state) { state.tutorialCompleted = true; saveState(); } } catch (e) {}
    syncTourPill();
    if (done) APP.toast('🎉 Tour complete! +10 XP for learning the campus');
    try { if (typeof addXP === 'function') addXP(10); } catch (e) {}
  }
  function drawTour() {
    var step = TOUR[tStep];
    var el = null;
    try { el = document.querySelector(step.sel); } catch (e) {}
    var card = '<div class="cv-t-card" id="cvTourCard"><div class="cv-t-step">Step ' + (tStep + 1) + ' / ' + TOUR.length + (isStaff() ? ' · 👑 staff build' : '') + '</div>' +
      '<h4>' + step.t + '</h4><p>' + step.d + '</p>' +
      '<div class="cv-t-btns"><button class="cv-btn" id="cvTourSkip">Skip</button>' +
      (tStep > 0 ? '<button class="cv-btn" id="cvTourBack">Back</button>' : '') +
      '<button class="cv-btn dark" id="cvTourNext">' + (step.end ? 'Finish 🚀' : 'Next →') + '</button></div></div>';
    if (step.home) { try { APP.nav('home'); } catch (e) {} }
    tOv.innerHTML = '<div class="cv-t-spot" id="cvTourSpot"></div>' + card;
    var spot = document.getElementById('cvTourSpot'), cardEl = document.getElementById('cvTourCard');
    var r = null;
    try { if (el) { r = el.getBoundingClientRect(); } } catch (e) {}
    var vw = window.innerWidth, vh = window.innerHeight;
    if (r && r.width > 4) {
      spot.style.display = 'block';
      spot.style.left = Math.max(4, r.left - 6) + 'px'; spot.style.top = Math.max(4, r.top - 6) + 'px';
      spot.style.width = (r.width + 12) + 'px'; spot.style.height = (r.height + 12) + 'px';
    } else {
      spot.style.display = 'none';
    }
    cardEl.style.left = '50%';
    var below = r && (r.bottom + 230 < vh);
    cardEl.style.top = below ? Math.min(vh - 240, r.bottom + 14) + 'px' : Math.max(70, (r ? Math.max(70, r.top - 250) : vh / 2 - 120)) + 'px';
    cardEl.style.transform = 'translateX(-50%)';
    document.getElementById('cvTourNext').addEventListener('click', function () {
      if (step.end) { stopTour(true); return; }
      tStep++; drawTour();
    });
    var bk = document.getElementById('cvTourBack');
    if (bk) bk.addEventListener('click', function () { tStep = Math.max(0, tStep - 1); drawTour(); });
    document.getElementById('cvTourSkip').addEventListener('click', function () { stopTour(false); });
  }

  /* ---------- role badges on post cards (wrap app's postCardHtml) ---------- */
  try {
    if (typeof postCardHtml === 'function' && !postCardHtml.__cvw) {
      var origPCH = postCardHtml;
      var wrapped = function (p, f) {
        var h = origPCH(p, f);
        try {
          var r = p && p.authorRole;
          if (r === 'founder' || r === 'admin') {
            var badge = '<span class="cv-rolebadge ' + r + '">' + (r === 'founder' ? '👑 Founder' : '🛡️ Admin') + '</span>';
            var safeAuthor = (typeof esc === 'function') ? esc(p.author) : p.author;
            var strong = '<strong>' + safeAuthor + '</strong>';
            if (h.indexOf(strong) !== -1) h = h.replace(strong, strong + badge, 1);
            else h = badge + h;
          }
        } catch (e) {}
        return h;
      };
      wrapped.__cvw = true;
      try { postCardHtml = wrapped; } catch (e) {}
    }
  } catch (e) {}

  /* current user pill + staff emoji in sidebar auth slot */
  function staffDecor() {
    try {
      if (state.user && isStaff()) {
        var so = document.getElementById('btnSignOutSide');
        if (so && !so.__cvd) { so.__cvd = 1; so.textContent = (role() === 'founder' ? '👑 ' : '🛡️ ') + so.textContent; }
      }
    } catch (e) {}
  }

  /* ---------- Extras: settings button + panel ---------- */
  function openExtras() {
    var ths = [['light', '☀️ Light'], ['dark', '🌙 Dark'], ['midnight', '🌌 Midnight'], ['sepia', '📜 Sepia'], ['ocean', '🌊 Ocean'], ['charcoal', '⚫ Charcoal']];
    if (role() === 'founder') ths.push(['gold', '👑 Founder Gold']);
    if (role() === 'admin') ths.push(['emerald', '🛡️ Admin Emerald']);
    var p = null; try { p = state.profile; } catch (e) {}
    var avHtml = AV_EMOJI.map(function (e, i) {
      var u = svgAvatar(i, (p && p.name ? p.name[0] : 'S'));
      return '<button class="cv-avatar-dot' + (p && p.avatarImg === u ? ' active' : '') + '" data-cvav="' + i + '" title="' + e + '" style="background-image:url(\'' + u + '\');background-size:cover;"></button>';
    }).join('');
    var bnHtml = [0, 1, 2, 3, 4, 5].map(function (i) {
      var u = svgBanner(i);
      return '<button class="cv-banner-opt' + (p && p.bannerImg === u ? ' active' : '') + '" data-cvbn="' + i + '" style="background-image:url(\'' + u + '\');background-size:cover;"></button>';
    }).join('');
    APP.modal('<div class="modal-head"><h3>✨ CV Ultra Extras</h3><button class="icon-btn" id="cvEc">×</button></div>' +
      '<div class="stack" style="gap:13px;max-height:62vh;overflow-y:auto;">' +
      '<div><label class="field-label">Theme' + (isStaff() ? ' — includes your exclusive staff theme' : '') + '</label><div class="flex gap-6 wrap" id="cvThL">' +
      ths.map(function (t) { var cur = null; try { cur = state.theme; } catch (e) {} return '<button class="cv-chip' + (cur === t[0] ? ' active' : '') + '" data-cvth="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div></div>' +
      '<div><label class="field-label">Default avatars — one tap to wear</label><div class="flex gap-6 wrap" id="cvAvL">' + avHtml + '</div></div>' +
      '<div><label class="field-label">Profile banners</label><div class="flex gap-8 wrap" id="cvBnL">' + bnHtml + '</div></div>' +
      '<div class="flex gap-14 wrap">' +
      '<label class="check-item" style="display:flex;align-items:center;gap:7px;"><input type="checkbox" id="cvLites"' + (document.documentElement.classList.contains('cv-lite') ? ' checked' : '') + '><span>Performance mode (weak PC/phone)</span></label>' +
      '<label class="check-item" style="display:flex;align-items:center;gap:7px;"><input type="checkbox" id="cvCmp"' + (document.documentElement.classList.contains('x-compact') ? ' checked' : '') + '><span>Compact layout</span></label></div>' +
      '<div class="flex gap-8 wrap"><button class="cv-btn" id="cvTour2">🎓 Replay tutorial</button><button class="cv-btn" id="cvPal2">⚡ Quick Vault</button>' +
      '<button class="cv-btn dark" id="cvExp">💾 Export backup</button></div>' +
      (isStaff() ? '<div class="cv-staff-note">👑 Staff tools: use ⚡ Quick Vault → Staff only for Broadcast, Admin Panel, Founder Studio, Gold/Emerald themes and team applications.</div>' : '') +
      '</div>');
    var ec = document.getElementById('cvEc'); if (ec) ec.addEventListener('click', function () { try { closeModal(); } catch (e) {} });
    document.getElementById('cvThL').querySelectorAll('[data-cvth]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-cvth');
        if (STAFF_THEMES[t] && role() !== STAFF_THEMES[t]) { APP.toast('Reserved for the ' + STAFF_THEMES[t] + ' 👑'); return; }
        try { state.theme = t; saveState(); applyTheme(); } catch (e) {}
        openExtras();
      });
    });
    document.getElementById('cvAvL').querySelectorAll('[data-cvav]').forEach(function (b) {
      b.addEventListener('click', function () {
        try {
          var i = +b.getAttribute('data-cvav');
          state.profile.avatarImg = svgAvatar(i, (state.profile.name || 'S')[0]); if (typeof cvSaveProfileMedia === 'function') cvSaveProfileMedia();
          saveState(); renderAll(); APP.toast('Avatar updated ✨'); openExtras();
        } catch (e) {}
      });
    });
    document.getElementById('cvBnL').querySelectorAll('[data-cvbn]').forEach(function (b) {
      b.addEventListener('click', function () {
        try {
          state.profile.bannerImg = svgBanner(+b.getAttribute('data-cvbn')); if (typeof cvSaveProfileMedia === 'function') cvSaveProfileMedia();
          saveState(); renderAll(); APP.toast('Banner updated ✨'); openExtras();
        } catch (e) {}
      });
    });
    document.getElementById('cvLites').addEventListener('change', function (e) {
      document.documentElement.classList.toggle('cv-lite', e.target.checked);
      try { localStorage.setItem('cvshare_lite', e.target.checked ? '1' : '0'); } catch (e2) {}
    });
    document.getElementById('cvCmp').addEventListener('change', function (e) {
      document.documentElement.classList.toggle('x-compact', e.target.checked);
    });
    document.getElementById('cvTour2').addEventListener('click', function () { try { closeModal(); } catch (e) {} setTimeout(startTour, 120); });
    document.getElementById('cvPal2').addEventListener('click', function () { openPalette(); });
    document.getElementById('cvExp').addEventListener('click', function () {
      try {
        var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'campusvault-backup.json';
        document.body.appendChild(a); a.click(); a.remove();
      } catch (e) { APP.toast('Export failed'); }
    });
  }

  /* ---------- Support fast-track card ---------- */
  
  /* ---------- Team & Sponsors page ---------- */
  var TEAM = [
    { n: 'The Founder', role: '👑 Founder & Project Lead', bio: 'Dreamed CampusVault, built the ecosystem, leads the roadmap and the community.', lead: true, c: '#B8860B', e: '👑' },
    { n: 'Admin Corps', role: '🛡️ Administration', bio: 'Verifications, reports, bans, and keeping the campus safe 24/7.', c: '#2563EB', e: '🛡️' },
    { n: 'Dev Team', role: '💻 Development', bio: 'Front-end, Supabase sync, performance for low-end devices, and the PDF vault.', c: '#7C3AED', e: '💻' },
    { n: 'Design Team', role: '🎨 Design & UX', bio: 'Themes, banners, stories and the tactile look you scroll every day.', c: '#E11D48', e: '🎨' },
    { n: 'Content Crew', role: '📚 Content & Resources', bio: 'Curates courses, past exams and QCM banks for all 5 majors.', c: '#16A34A', e: '📚' },
    { n: 'Moderators', role: '🧹 Community', bio: 'Feed quality, Q&A answers, welcoming new students every week.', c: '#D97706', e: '🧹' }
  ];
  var OPEN_ROLES = ['Front-end developer (HTML/CSS/JS)', 'Content curator — SM & SNV', 'Community moderator', 'Mobile testing lead (low-end phones)', 'Designer (banners & themes)'];
  function openJoinModal() {
    APP.modal('<div class="modal-head"><h3>🤝 Join the team</h3><button class="icon-btn" id="cvJc">×</button></div>' +
      '<label class="field-label">Your name</label><input class="input" id="cvJn" placeholder="Ex: Amina B.">' +
      '<label class="field-label">Email or Discord</label><input class="input" id="cvJe" placeholder="you@example.com">' +
      '<label class="field-label">Role you want</label><select class="select" id="cvJr">' + OPEN_ROLES.map(function (r) { return '<option>' + r + '</option>'; }).join('') + '</select>' +
      '<label class="field-label">Why you?</label><textarea class="input" id="cvJw" rows="3" placeholder="Tell us in 2-3 lines…"></textarea>' +
      '<div class="flex gap-8 mt-12"><button class="btn btn-accent" id="cvJSend">Send application</button></div>');
    var jc = document.getElementById('cvJc'); if (jc) jc.addEventListener('click', function () { try { closeModal(); } catch (e) {} });
    document.getElementById('cvJSend').addEventListener('click', function () {
      var n = document.getElementById('cvJn').value.trim(), e = document.getElementById('cvJe').value.trim(), w = document.getElementById('cvJw').value.trim();
      if (!n || !e) { APP.toast('Name and contact are required'); return; }
      var apps = LS.get('cvultra_apps', []);
      apps.push({ n: n, e: e, r: document.getElementById('cvJr').value, w: w, d: new Date().toISOString().slice(0, 10) });
      LS.set('cvultra_apps', apps);
      try { closeModal(); } catch (e2) {}
      location.href = 'mailto:' + ((state.siteSocials && state.siteSocials.gmail) || 'tchekroune9@gmail.com') + '?subject=' + encodeURIComponent('CampusVault team application') + '&body=' + encodeURIComponent(n + ' (' + e + ')\n' + apps[apps.length - 1].r + '\n\n' + w);
      APP.toast('Send the email that just opened to finish applying 🤝');
    });
  }
  function showApplications() {
    var apps = LS.get('cvultra_apps', []);
    APP.modal('<div class="modal-head"><h3>👑 Team applications (' + apps.length + ')</h3><button class="icon-btn" id="cvAc">×</button></div>' +
      '<div class="stack" style="gap:8px;max-height:55vh;overflow-y:auto;">' +
      (apps.length ? apps.map(function (a, i) {
        return '<div class="cv-quest"><div><b>' + escX(a.n) + '</b> — ' + escX(a.r) + '<div class="subtle">' + escX(a.e) + ' · ' + a.d + '</div><div style="font-size:12px;">' + escX(a.w || '') + '</div></div></div>';
      }).join('') : '<div class="subtle">No applications yet.</div>') + '</div>');
    var ac = document.getElementById('cvAc'); if (ac) ac.addEventListener('click', function () { try { closeModal(); } catch (e) {} });
  }
  function renderTeam() {
    var el = document.getElementById('view-team');
    if (!el) return;
    var gm = null; try { gm = state.siteSocials && state.siteSocials.gmail; } catch (e) {}
    el.innerHTML =
      '<div class="cv-team-hero"><h2 style="margin:0 0 6px;">🤝 The Team & Sponsors</h2>' +
      '<div style="font-size:13.5px;color:var(--muted);max-width:640px;line-height:1.55;">CampusVault is 100% <strong>student-to-student</strong> — built to make studying engaging, organized, and accessible for <strong>free</strong>. Optional sponsor support only helps us keep servers running and add new tools and resources.</div></div>' +
      '<div class="cv-pal-head">Leadership</div>' +
      '<div class="cv-team-grid">' + TEAM.map(function (m) {
        return '<div class="cv-member' + (m.lead ? ' leader' : '') + '"><div class="cv-m-av" style="background:' + m.c + ';">' + m.e + '</div>' +
          '<h4>' + m.n + (m.lead ? ' <span class="cv-rolebadge founder">👑 Founder</span>' : m.role.indexOf('🛡️') !== -1 ? ' <span class="cv-rolebadge admin">🛡️ Admin</span>' : '') + '</h4>' +
          '<div class="cv-m-role">' + m.role + '</div><div class="cv-m-bio">' + m.bio + '</div></div>';
      }).join('') + '</div>' +
      '<div class="cv-pal-head" style="margin-top:16px;">Sponsors — keeping CampusVault free</div>' +
      '<div class="cv-team-grid">' +
      [['🥇 Platinum — your logo here', 'Main server sponsor · banner on Home'], ['🥈 Gold — open', 'Storage & PDF vault sponsor'], ['🥉 Supporter — open', 'Name in the credits & supporters wall']].map(function (s) {
        return '<div class="cv-tier"><h4>' + s[0] + '</h4><div class="cv-tier-sub">' + s[1] + '</div><button class="cv-btn mt-8" data-cvspon>✉️ Become a sponsor</button></div>';
      }).join('') + '</div>' +
      '<div class="cv-pal-head" style="margin-top:16px;">Want to be part of the team?</div>' +
      '<div class="card"><div class="subtle" style="margin-bottom:8px;">Open roles right now:</div>' +
      '<div class="flex gap-6 wrap">' + OPEN_ROLES.map(function (r) { return '<span class="sticker st-soft">' + escX(r) + '</span>'; }).join('') + '</div>' +
      '<button class="btn btn-accent mt-12" id="cvJoinBtn">🤝 Apply to join</button></div>' +
      '<div class="cv-pal-head" style="margin-top:16px;">⭐ Rate CampusVault &amp; Leave a Review</div>' +
      '<div class="card">' +
        (function () {
          var revs = Array.isArray(state.siteReviews) ? state.siteReviews : [];
          var avg = revs.length ? (revs.reduce(function (s, r) { return s + Number(r.stars || 0); }, 0) / revs.length).toFixed(1) : '—';
          return '<div class="flex items-center justify-between wrap gap-8 mb-8"><strong>Community Rating: ' + avg + ' / 5 (' + revs.length + ' review' + (revs.length === 1 ? '' : 's') + ')</strong><span class="subtle">Positive or negative — we read every message.</span></div>' +
            '<form id="cvRevForm" class="stack" style="gap:8px;">' +
              '<div class="flex items-center gap-6" id="cvStarRow">' + [1,2,3,4,5].map(function (n) { return '<button type="button" class="btn btn-surface btn-sm" data-cv-star="' + n + '">⭐ ' + n + '</button>'; }).join('') + '</div>' +
              '<textarea class="textarea" id="cvRevMsg" required placeholder="Share what you love or what we should fix..."></textarea>' +
              '<button type="submit" class="btn btn-accent btn-sm" style="width:fit-content;">Submit Review</button>' +
            '</form>' +
            '<div class="stack mt-12" style="gap:8px;">' + (revs.slice(0, 6).map(function (r) {
              return '<div class="card-flat" style="padding:10px;"><div class="flex items-center justify-between"><strong>' + escX(r.author || 'Student') + '</strong><span class="sticker st-amber">' + '⭐'.repeat(Math.max(1, Math.min(5, Number(r.stars || 5)))) + '</span></div><div style="font-size:13px;margin-top:4px;">' + escX(r.text || '') + '</div></div>';
            }).join('') || '<div class="subtle">Be the first student to leave a review!</div>') + '</div>';
        })() +
      '</div>' +
      '<div class="subtle mt-12" style="text-align:center;">Contact: ' + escX(gm || 'moderator@campusvault.app') + ' · Made with ❤️ by students, for students</div>';
    el.querySelectorAll('[data-cvspon]').forEach(function (b) {
      b.addEventListener('click', function () {
        APP.modal('<div class="modal-head"><h3>✉️ Sponsor CampusVault</h3><button class="icon-btn" id="cvSc">×</button></div>' +
          '<div style="font-size:13px;line-height:1.6;">Sponsors keep CampusVault free for every student. Choose a tier, send us your logo, and appear on this page + the Home banner carousel.</div>' +
          '<div class="cv-staff-note mt-12">Contact: ' + escX(gm || 'moderator@campusvault.app') + '</div>');
        var sc = document.getElementById('cvSc'); if (sc) sc.addEventListener('click', function () { try { closeModal(); } catch (e) {} });
      });
    });
    var jb = el.querySelector('#cvJoinBtn');
    if (jb) jb.addEventListener('click', openJoinModal);
    var pickedStars = 5;
    el.querySelectorAll('[data-cv-star]').forEach(function (sb) {
      sb.addEventListener('click', function () {
        pickedStars = Number(sb.getAttribute('data-cv-star')) || 5;
        el.querySelectorAll('[data-cv-star]').forEach(function (x) {
          x.classList.toggle('btn-accent', Number(x.getAttribute('data-cv-star')) <= pickedStars);
          x.classList.toggle('btn-surface', Number(x.getAttribute('data-cv-star')) > pickedStars);
        });
      });
    });
    var rf = el.querySelector('#cvRevForm');
    if (rf) rf.addEventListener('submit', function (e) {
      e.preventDefault();
      var txt = (el.querySelector('#cvRevMsg').value || '').trim();
      if (!txt) return;
      if (!Array.isArray(state.siteReviews)) state.siteReviews = [];
      state.siteReviews.unshift({ author: (state.user && state.user.name) || 'Student', stars: pickedStars, text: txt, time: new Date().toLocaleDateString() });
      saveState(); renderTeam();
      if (typeof toast === 'function') toast('Thank you for rating CampusVault!', 'success');
    });
  }

  /* ---------- nav: add Team entry + inject buttons ---------- */
  function decorNav() {
    try {
      var sn = document.getElementById('sideNav');
      if (sn && !sn.querySelector('[data-nav="team"]')) {
        var b = document.createElement('button');
        b.className = 'side-btn'; b.setAttribute('data-nav', 'team');
        b.innerHTML = '<span style="width:16px;text-align:center;">🤝</span><span>Team & Sponsors</span>';
        sn.appendChild(b);
      }
      /* Team & Sponsors kept in desktop sidebar & mobile All Menu drawer for clean mobile bar */
      staffDecor();
    } catch (e) {}
  }

  /* ---------- team view visibility (app doesn't know this view) ---------- */
  function enforceTeamView() {
    try {
      if (state.view !== 'team') return;
      document.querySelectorAll('.view').forEach(function (v) { v.classList.remove('active'); });
      var tv = document.getElementById('view-team');
      if (tv) tv.classList.add('active');
      renderTeam();
    } catch (e) {}
  }

  /* ---------- FABs, shortcuts, boot ---------- */
  var volt = document.createElement('button');
  volt.className = 'cv-volt-fab'; volt.type = 'button'; volt.title = '⚡ Quick Vault — jump anywhere';
  volt.textContent = '⚡'; volt.addEventListener('click', openPalette);
  document.body.appendChild(volt);
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'p') { e.preventDefault(); openPalette(); }
  });

  var sched2 = false;
  function ultraInject() {
    if (sched2) return;
    sched2 = true;
    requestAnimationFrame(function () {
      sched2 = false;
      try { decorNav(); enforceTeamView(); } catch (e) {}
    });
  }
  new MutationObserver(ultraInject).observe(document.body, { childList: true, subtree: true });

  function boot2() {
    ultraInject();
    /* assign a default avatar to fresh users */
    try {
      if (state.user && state.profile && !state.profile.avatarImg) {
        var h = 0, n = state.user.name || 'S';
        for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 997;
        state.profile.avatarImg = svgAvatar(h % 12, n[0]);
        saveState();
      }
    } catch (e) {}
    /* never auto-popup tour; show topbar button until finished */
    syncTourPill();
    var tPill = document.getElementById('btnTutorialPill');
    if (tPill && !tPill.__cvBound) {
      tPill.__cvBound = 1;
      tPill.addEventListener('click', startTour);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot2);
  else boot2();
})();
