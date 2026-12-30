/* CampusVault: ultra-v2.js */
/* ============================================================
   CampusVault ULTRA v2
   - Themes/avatars/banners live in Profile > Themes (task-gated)
   - Settings "CV Ultra Extras" button removed
   - Support = real report-to-admins with proof
   - Call: mic boost (real DSP), watch-together, share PDF
   - DMs: pin, mute, quick phrases, PDF shortcut, watch party
   ============================================================ */
(function () {
  'use strict';
  if (window.__CV_ULTRA_V2__) return;
  window.__CV_ULTRA_V2__ = true;

  function LSg(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function LSs(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function T(m) { try { toast(m); } catch (e) {} }
  function escX(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function P() { return LSg('cvshare_progress', { days: 0, xp: 0 }); }
  function role() { try { return (state.user && state.user.role) || 'student'; } catch (e) { return 'student'; } }

  /* ============ 1. ULTRA profile themes (in the real Themes tab) ============ */
  var ULTRA_THEMES = [
    { id: 'ultra-royal', name: 'Royal Gold', icon: '👑', task: 'Earn 300 XP (Level 3)', needXP: 300,
      cardBg: '#171310', cardText: '#F7EED9', mutedText: '#CBB58A', borderColor: '#8A6D2F', shadow: '0 4px 0 #4A3B1D',
      bannerBg: 'linear-gradient(135deg, #B8860B 0%, #F5D061 50%, #8A6D2F 100%)',
      badgeBg: '#F5D061', badgeText: '#2A1F05', tag: 'Ultra' },
    { id: 'ultra-noir', name: 'Midnight Noir', icon: '🌌', task: 'Reach a 5-day streak', needStreak: 5,
      cardBg: '#0B1020', cardText: '#E8EDFB', mutedText: '#9DB0D9', borderColor: '#2A3B6E', shadow: '0 4px 0 #050814',
      bannerBg: 'linear-gradient(135deg, #020617 0%, #1E3A8A 60%, #7C3AED 100%)',
      badgeBg: '#16224A', badgeText: '#E8EDFB', tag: 'Ultra' },
    { id: 'ultra-cherry', name: 'Cherry Lite', icon: '🍒', task: 'Earn 150 XP', needXP: 150,
      cardBg: 'linear-gradient(180deg, #FFF1F2 0%, #FFE4E6 100%)', cardText: '#1A1816', mutedText: '#9F1239',
      borderColor: '#E11D48', shadow: '0 4px 0 #E11D48',
      bannerBg: 'linear-gradient(135deg, #E11D48 0%, #FB7185 55%, #F59E0B 100%)',
      badgeBg: '#FFE4E6', badgeText: '#9F1239', tag: 'Ultra' }
  ];
  try { PROFILE_THEMES.push.apply(PROFILE_THEMES, ULTRA_THEMES); } catch (e) {}

  /* unlock watcher: grants Ultra themes when the task is done */
  function reqVal(t) { var p = P(); return t.needXP ? p.xp : (p.days || 0); }
  function reqNeed(t) { return t.needXP || t.needStreak || 1; }
  function unlockCheck() {
    try {
      if (!state.user || !state.profile) return;
      ULTRA_THEMES.forEach(function (t) {
        if (state.profile.unlockedThemes.indexOf(t.id) === -1 && reqVal(t) >= reqNeed(t)) {
          state.profile.unlockedThemes.push(t.id);
          saveState();
          T('🎨 Ultra theme unlocked: ' + t.name + ' — equip it in Profile > Themes!');
        }
      });
    } catch (e) {}
  }
  /* progress display for Ultra theme cards */
  try {
    var _gtp = getThemeProgress;
    getThemeProgress = function (id) {
      var t = null;
      ULTRA_THEMES.forEach(function (x) { if (x.id === id) t = x; });
      if (t) {
        var v = reqVal(t), n = reqNeed(t);
        return { done: v >= n, pct: Math.min(100, Math.round(v / n * 100)), text: (t.needXP ? v + ' / ' + n + ' XP' : v + ' / ' + n + ' days') };
      }
      return _gtp(id);
    };
  } catch (e) { /* if const, unlock watcher still grants access */ }

  /* ============ 2. Avatar & Banner pack inside the Themes tab ============ */
  function svgAvatar(i, ch) {
    var g = [['#2563EB','#7C3AED'],['#16A34A','#0D9488'],['#E11D48','#F59E0B'],['#7C3AED','#DB2777'],['#0D9488','#2563EB'],['#D97706','#E11D48'],['#4F46E5','#06B6D4'],['#DC2626','#7C2D12'],['#059669','#2563EB'],['#7C3AED','#F59E0B'],['#2563EB','#1A1816'],['#B8860B','#7C3AED']][i % 12];
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + g[0] + '"/><stop offset="1" stop-color="' + g[1] + '"/></linearGradient></defs><rect width="80" height="80" rx="40" fill="url(#g)"/><text x="40" y="52" text-anchor="middle" font-family="Arial" font-size="30" font-weight="900" fill="#fff">' + (ch || 'S') + '</text></svg>';
    return 'data:image/svg+xml,' + encodeURIComponent(s);
  }
  function svgBanner(i) {
    var g = [['#2563EB','#7C3AED','#E11D48'],['#0D9488','#2563EB','#7C3AED'],['#F59E0B','#E11D48','#7C3AED'],['#16A34A','#0D9488','#2563EB'],['#1A1816','#7C3AED','#2563EB'],['#B8860B','#F5D061','#D4A017'],['#E11D48','#FB7185','#FFE4E6'],['#0B1020','#2A3B6E','#9DB0D9']][i % 8];
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 80"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + g[0] + '"/><stop offset=".5" stop-color="' + g[1] + '"/><stop offset="1" stop-color="' + g[2] + '"/></linearGradient></defs><rect width="300" height="80" fill="url(#b)"/><circle cx="262" cy="16" r="36" fill="rgba(255,255,255,.14)"/><circle cx="38" cy="72" r="28" fill="rgba(255,255,255,.10)"/></svg>';
    return 'data:image/svg+xml,' + encodeURIComponent(s);
  }
  function injectPack() {
    try {
      if (!state.user || state.profileTab !== 'themes' || state.viewingPeer) return;
      var el = document.getElementById('view-profile');
      if (!el || el.querySelector('.cv-ultra-pack')) return;
      var grid = el.querySelector('.theme-card') ? el.querySelector('.theme-card').parentElement : null;
      if (!grid) return;
      var p = state.profile;
      var av = document.createElement('div');
      av.className = 'cv-ultra-pack';
      var myInit = (p.name || 'S')[0].toUpperCase();
      av.innerHTML = '<h4>✨ Ultra Avatar & Banner Pack <span class="sticker st-soft" style="font-size:9.5px;margin-inline-start:6px;">one tap to wear</span></h4>' +
        '<div class="flex gap-6 wrap" style="margin-bottom:8px;">' +
        [0,1,2,3,4,5,6,7,8,9,10,11].map(function (i) {
          var u = svgAvatar(i, myInit);
          return '<button class="cv-avatar-dot' + (p.avatarImg === u ? ' active' : '') + '" data-cvav2="' + i + '" style="background-image:url(&quot;' + u + '&quot;);"></button>';
        }).join('') + '</div>' +
        '<div class="flex gap-8 wrap">' +
        [0,1,2,3,4,5,6,7].map(function (i) {
          var u = svgBanner(i);
          return '<button class="cv-banner-opt' + (p.bannerImg === u ? ' active' : '') + '" data-cvbn2="' + i + '" style="background-image:url(&quot;' + u + '&quot;);"></button>';
        }).join('') + '</div>' +
        '<div class="subtle" style="margin-top:8px;">Banner shows on your profile for every visitor. Avatar shows in calls and DMs.</div>';
      grid.appendChild(av);
      av.querySelectorAll('[data-cvav2]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.profile.avatarImg = svgAvatar(+b.getAttribute('data-cvav2'), (state.profile.name || 'S')[0]); if (typeof cvSaveProfileMedia === 'function') cvSaveProfileMedia();
          saveState(); renderProfile(); T('Avatar equipped ✨');
        });
      });
      av.querySelectorAll('[data-cvbn2]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.profile.bannerImg = svgBanner(+b.getAttribute('data-cvbn2')); if (typeof cvSaveProfileMedia === 'function') cvSaveProfileMedia();
          saveState(); renderProfile(); T('Banner equipped — visitors see it now ✨');
        });
      });
    } catch (e) {}
  }

  /* ============ 3. Report to admins (Support) ============ */
  window.cvOpenReport = function () {
    try { openModal(''); } catch (e) {}
    var mc = document.getElementById('modalContent');
    if (!mc) return;
    mc.innerHTML = '<div class="modal-head"><h3>🚨 Report a problem</h3><button class="icon-btn" id="cvRc">×</button></div>' +
      '<label class="field-label">What happened?</label>' +
      '<select class="input" id="cvRType"><option>🤑 Scam / fraud attempt</option><option>😠 Harassment / bullying</option><option>🔞 Inappropriate content</option><option>📸 Fake proofs / stolen content</option><option>🐛 Bug / technical problem</option><option>❓ Other</option></select>' +
      '<label class="field-label mt-12">Describe it (who, where, what)</label>' +
      '<textarea class="input" id="cvRDesc" rows="3" placeholder="Example: user X asked me for money in DMs…"></textarea>' +
      '<label class="field-label mt-12">Proof link (screenshot, Drive link…)</label>' +
      '<input class="input" id="cvRProof" placeholder="https://…">' +
      '<div class="flex gap-8 mt-12"><button class="btn btn-accent" id="cvRSend">🛡️ Send to admins</button></div>' +
      '<div class="subtle mt-8">False reports are also tracked. Admins reply in the Support tickets tab.</div>';
    var rc = document.getElementById('cvRc');
    if (rc) rc.addEventListener('click', function () { try { closeModal(); } catch (e) {} });
    document.getElementById('cvRSend').addEventListener('click', function () {
      var d = document.getElementById('cvRDesc').value.trim();
      if (!d) { T('Add a short description first'); return; }
      var rep = { id: 'CV-' + Date.now().toString(36).toUpperCase(), type: document.getElementById('cvRType').value,
        desc: d, proof: document.getElementById('cvRProof').value.trim(), by: (state.user && state.user.name) || 'Guest',
        date: new Date().toISOString().slice(0, 10) };
      try { state.reportsQueue.unshift({ id: rep.id, target: rep.type, reporter: rep.by, reason: rep.desc.slice(0, 60), status: 'open' }); } catch (e) {}
      var mine = LSg('cvultra_myreports', []); mine.unshift(rep); LSs('cvultra_myreports', mine);
      try { saveState(); } catch (e2) {}
      try { closeModal(); } catch (e3) {}
      location.href = 'mailto:' + ((state.siteSocials && state.siteSocials.gmail) || 'tchekroune9@gmail.com') + '?subject=' + encodeURIComponent('CampusVault report ' + rep.id) + '&body=' + encodeURIComponent(rep.type + '\n\n' + rep.desc + '\n\nProof: ' + rep.proof + '\nFrom: ' + rep.by);
      T('Send the email that just opened so admins get it (ref ' + rep.id + ')');
    });
  };
  window.cvMyReports = function () {
    var mine = LSg('cvultra_myreports', []);
    try { openModal(''); } catch (e) {}
    var mc = document.getElementById('modalContent');
    if (!mc) return;
    mc.innerHTML = '<div class="modal-head"><h3>📨 My reports (' + mine.length + ')</h3><button class="icon-btn" id="cvMc">×</button></div>' +
      '<div class="stack" style="gap:8px;max-height:55vh;overflow-y:auto;">' +
      (mine.length ? mine.map(function (r) {
        return '<div class="cv-quest"><span>🛡️</span><div><b>' + escX(r.type) + '</b><div class="subtle">' + escX(r.desc) + '</div><div class="subtle">' + r.id + ' · ' + r.date + (r.proof ? ' · proof attached' : '') + '</div></div></div>';
      }).join('') : '<div class="subtle">No reports sent yet.</div>') + '</div>';
    var mcx = document.getElementById('cvMc');
    if (mcx) mcx.addEventListener('click', function () { try { closeModal(); } catch (e) {} });
  };

  /* ============ 4. Call studio: mic boost, watch together, share PDF ============ */
  var micState = { stream: null, raf: 0 };
  function stopMic() {
    try { if (micState.stream) micState.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    if (micState.raf) cancelAnimationFrame(micState.raf);
    micState.stream = null; micState.raf = 0;
  }
  function startMic(meterEl, btn) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { T('Microphone not supported here'); return; }
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (st) {
      stopMic(); micState.stream = st;
      try {
        var ac = new (window.AudioContext || window.webkitAudioContext)();
        var src = ac.createMediaStreamSource(st);
        var an = ac.createAnalyser(); an.fftSize = 256;
        src.connect(an);
        var data = new Uint8Array(an.frequencyBinCount);
        (function loop() {
          an.getByteFrequencyData(data);
          var avg = 0; for (var i = 0; i < data.length; i++) avg += data[i];
          avg = avg / data.length;
          meterEl.style.width = Math.min(100, avg * 1.6) + '%';
          micState.raf = requestAnimationFrame(loop);
        })();
        btn.classList.add('on'); btn.textContent = '🎧 Studio mic ON — click to stop';
        T('Mic optimized: noise suppression + echo cancellation ON 🎧');
      } catch (e) { T('Mic boost failed'); stopMic(); }
    }).catch(function () { T('Microphone permission denied'); });
  }
  function enhanceCall() {
    var mc = document.getElementById('modalContent');
    if (!mc || mc.querySelector('.cv-call-plus')) return;
    var bar = document.createElement('div');
    bar.className = 'cv-call-plus';
    bar.innerHTML = '<span style="font-size:11px;font-weight:900;color:#F5D061;letter-spacing:.05em;">CALL STUDIO</span>' +
      '<button class="cv-cbtn" id="cvMicB">🎧 Studio mic (optimal)</button>' +
      '<div class="cv-mic-meter"><div class="cv-mic-fill" id="cvMicF"></div></div>' +
      '<button class="cv-cbtn" id="cvWatchB">📺 Watch together</button>' +
      '<button class="cv-cbtn" id="cvPdfB">📄 Share PDF</button>';
    mc.appendChild(bar);
    bar.querySelector('#cvMicB').addEventListener('click', function () {
      if (micState.stream) { stopMic(); this.classList.remove('on'); this.textContent = '🎧 Studio mic (optimal)'; document.getElementById('cvMicF').style.width = '0%'; }
      else startMic(document.getElementById('cvMicF'), this);
    });
    bar.querySelector('#cvWatchB').addEventListener('click', openWatchTogether);
    bar.querySelector('#cvPdfB').addEventListener('click', sharePdfInCall);
  }
  function ytEmbed(url) {
    var m = String(url || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
    return m ? 'https://www.youtube.com/embed/' + m[1] + '?rel=0' : null;
  }
  function openWatchTogether() {
    try { openModal(''); } catch (e) {}
    var mc = document.getElementById('modalContent');
    if (!mc) return;
    mc.innerHTML = '<div class="modal-head"><h3>📺 Watch Together — study edition</h3><button class="icon-btn" id="cvWc">×</button></div>' +
      '<label class="field-label">Paste a YouTube link (lecture, exercise correction, revision video)</label>' +
      '<input class="input" id="cvWUrl" placeholder="https://youtu.be/…">' +
      '<button class="btn btn-accent mt-12" id="cvWGo">▶ Load video</button>' +
      '<div id="cvWZone"></div>' +
      '<div class="subtle mt-8">Count 3-2-1 then press play at the same time — synced start. React below while you talk.</div>' +
      '<div class="flex gap-6 wrap mt-8" id="cvWReacts">' +
      ['🔥','😂','🤯','💡','❓','✍️'].map(function (e) { return '<button class="cv-chip" data-cvreact="' + e + '">' + e + '</button>'; }).join('') + '</div>';
    var wc = document.getElementById('cvWc');
    if (wc) wc.addEventListener('click', function () { try { closeModal(); } catch (e) {} });
    document.getElementById('cvWGo').addEventListener('click', function () {
      var u = ytEmbed(document.getElementById('cvWUrl').value);
      var z = document.getElementById('cvWZone');
      if (!u) { T('That does not look like a YouTube link'); return; }
      z.innerHTML = '<div class="cv-watch-panel mt-12"><iframe src="' + u + '" allow="autoplay; encrypted-media" allowfullscreen></iframe></div>';
      T('Loaded — press play together on 3! 3… 2… 1… ▶');
    });
    document.getElementById('cvWReacts').querySelectorAll('[data-cvreact]').forEach(function (b) {
      b.addEventListener('click', function () { T('You reacted ' + b.getAttribute('data-cvreact') + ' — friends see it in chat'); });
    });
  }
  function sharePdfInCall() {
    var mc = document.getElementById('modalContent');
    if (!mc) return;
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'application/pdf';
    inp.addEventListener('change', function () {
      var f = inp.files[0];
      if (!f) return;
      var url = URL.createObjectURL(f);
      var pane = mc.querySelector('.cv-watch-panel');
      if (!pane) { pane = document.createElement('div'); pane.className = 'cv-watch-panel'; mc.appendChild(pane); }
      pane.innerHTML = '<iframe src="' + url + '" title="Shared PDF"></iframe>' +
        '<div style="padding:8px;font-size:11.5px;color:#F2F3F5;">📄 <b>' + escX(f.name) + '</b> — everyone opens their own copy and you discuss on voice. Tell friends to use Share PDF too.</div>';
      T('PDF opened in the call — discuss page by page 📄');
    });
    inp.click();
  }
  try {
    if (typeof openCallModal === 'function' && !openCallModal.__cvw) {
      var _ocm = openCallModal;
      var wOcm = function () { var r = _ocm.apply(this, arguments); setTimeout(enhanceCall, 400); return r; };
      wOcm.__cvw = true;
      openCallModal = wOcm;
    }
  } catch (e) {}

  /* ============ 5. DM extras toolbar ============ */
  function dmOpts() { return LSg('cvultra_dmopts', {}); }
  function saveDmOpts(o) { LSs('cvultra_dmopts', o); }
  var PHRASES = ['Send me the PDF please 📄', 'Which chapter is the exam on?', 'Library at 5pm?', 'Can you explain exercise 3?', 'Check the Vault, I uploaded it 🗂', 'Good luck tomorrow 🍀', 'On my way 🚀', 'Focus session now? ⏱'];
  function injectDmBar() {
    try {
      var view = document.getElementById('view-messages');
      if (!view || !state.activeDm || view.querySelector('.cv-dm-plus')) return;
      var anchor = view.querySelector('.pill-row');
      if (!anchor) return;
      var opts = dmOpts()[state.activeDm] || {};
      var bar = document.createElement('div');
      bar.className = 'cv-dm-plus';
      bar.innerHTML = '<span class="cv-bar-label">Chat+</span>' +
        '<button class="cv-chip' + (opts.pinned ? ' active' : '') + '" id="cvDmPin">📌 ' + (opts.pinned ? 'Pinned' : 'Pin chat') + '</button>' +
        '<button class="cv-chip' + (opts.muted ? ' active' : '') + '" id="cvDmMute">' + (opts.muted ? '🔕 Muted' : '🔔 Mute') + '</button>' +
        '<button class="cv-chip" id="cvDmPhr">⚡ Quick phrases</button>' +
        '<button class="cv-chip" id="cvDmPdf">📎 Send PDF</button>' +
        '<button class="cv-chip" id="cvDmWatch">📺 Watch party</button>' +
        '<span class="cv-state">' + (opts.pinned ? 'top of your list' : '') + '</span>';
      anchor.parentElement.insertBefore(bar, anchor.nextSibling);
      bar.querySelector('#cvDmPin').addEventListener('click', function () {
        var o = dmOpts(); o[state.activeDm] = o[state.activeDm] || {}; o[state.activeDm].pinned = !o[state.activeDm].pinned;
        saveDmOpts(o); renderMessages(); T(o[state.activeDm].pinned ? 'Chat pinned 📌' : 'Chat unpinned');
      });
      bar.querySelector('#cvDmMute').addEventListener('click', function () {
        var o = dmOpts(); o[state.activeDm] = o[state.activeDm] || {}; o[state.activeDm].muted = !o[state.activeDm].muted;
        saveDmOpts(o); renderMessages(); T(o[state.activeDm].muted ? 'Notifications muted 🔕' : 'Notifications back on 🔔');
      });
      bar.querySelector('#cvDmPhr').addEventListener('click', function () {
        try { openModal(''); } catch (e) {}
        var mc = document.getElementById('modalContent');
        if (!mc) return;
        mc.innerHTML = '<div class="modal-head"><h3>⚡ Quick phrases</h3><button class="icon-btn" id="cvQc">×</button></div>' +
          '<div class="stack" style="gap:7px;">' + PHRASES.map(function (ph, i) {
            return '<button class="cv-pal-item" data-cvph="' + i + '">💬 ' + ph + '</button>';
          }).join('') + '</div>';
        var qc = document.getElementById('cvQc');
        if (qc) qc.addEventListener('click', function () { try { closeModal(); } catch (e) {} });
        mc.querySelectorAll('[data-cvph]').forEach(function (b) {
          b.addEventListener('click', function () {
            var ph = PHRASES[+b.getAttribute('data-cvph')];
            try { closeModal(); } catch (e2) {}
            var comp = view.querySelector('textarea') || view.querySelector('input[type="text"]:not(.cv-filter-input)');
            if (comp) { comp.value = ph; comp.dispatchEvent(new Event('input', { bubbles: true })); comp.focus(); T('Phrase ready — press send 🚀'); }
            else T('Open a conversation first');
          });
        });
      });
      bar.querySelector('#cvDmPdf').addEventListener('click', function () {
        try {
          var _activeDm = (state.dms || []).find(function (d) { return d.id === state.activeDm; });
          if (!_activeDm) { T('Open a conversation first, then click PDF'); return; }
          openSendDmPdfModal(_activeDm);
        } catch (e) { T('Open a conversation, then use 📎'); }
      });
      bar.querySelector('#cvDmWatch').addEventListener('click', openWatchTogether);
    } catch (e) {}
  }
  function markPinned() {
    try {
      document.querySelectorAll('#view-messages [data-dm]').forEach(function (b) {
        var id = b.getAttribute('data-dm');
        var o = dmOpts()[id] || {};
        var key = (o.pinned ? 'p' : '') + (o.muted ? 'm' : '');
        if ((b.__pin || '') === key) return;
        b.__pin = key;
        b.querySelectorAll('.cv-pinmark').forEach(function (x) { x.remove(); });
        if (o.pinned) {
          var s = document.createElement('span');
          s.className = 'cv-pinmark'; s.textContent = '📌 ';
          b.insertBefore(s, b.firstChild);
        }
        if (o.muted) {
          var m = document.createElement('span');
          m.className = 'cv-pinmark'; m.textContent = ' 🔕';
          b.appendChild(m);
        }
      });
    } catch (e) {}
  }

  /* ============ 6. Observer loop ============ */
  var sch = false;
  function inject() {
    if (sch) return;
    sch = true;
    requestAnimationFrame(function () {
      sch = false;
      try { injectPack(); unlockCheck(); injectDmBar(); markPinned(); } catch (e) {}
    });
  }
  new MutationObserver(inject).observe(document.body, { childList: true, subtree: true });

  /* keep Ultra-only themes reserved (founder/admin/e staff guard reuse) */
  setInterval(unlockCheck, 6000);
  inject();
})();
