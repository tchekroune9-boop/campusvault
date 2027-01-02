/* CampusVault: share-plus.js */
/* ============================================================
   CampusVault Share+ enhancement layer
   Lite mode · filters (feed/stories/study) · streak-XP-quests
   Self-contained: own storage keys, DOM-level hooks, never throws.
   ============================================================ */
(function () {
  'use strict';
  if (window.__CV_SHARE_PLUS__) return;
  window.__CV_SHARE_PLUS__ = true;

  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- Lite mode: auto-detect weak devices ---------- */
  function detectLite() {
    var saved = localStorage.getItem('cvshare_lite');
    if (saved !== null) return saved === '1';
    var weak = (navigator.hardwareConcurrency || 8) <= 4 ||
               (navigator.deviceMemory || 8) <= 4 ||
               (navigator.connection && navigator.connection.saveData) ||
               window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return !!weak;
  }
  if (detectLite()) document.documentElement.classList.add('cv-lite');

  /* ---------- Perf: debounce live input handlers ---------- */
  var _ael = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, fn, opts) {
    if (type === 'input' && this && this.tagName === 'INPUT' && typeof fn === 'function' && !fn.__cvd) {
      var orig = fn, t = null;
      var wrapped = function () {
        var self = this, args = arguments, s0 = self.selectionStart;
        clearTimeout(t);
        t = setTimeout(function () {
          orig.apply(self, args);
          try { if (document.activeElement === self && s0 != null) self.setSelectionRange(Math.min(s0, self.value.length), Math.min(s0, self.value.length)); } catch (e) {}
        }, 140);
      };
      wrapped.__cvd = true; fn = wrapped;
    }
    return _ael.call(this, type, fn, opts);
  };

  function lazyImgs(root) {
    (root || document).querySelectorAll('img:not([loading])').forEach(function (im) {
      im.loading = 'lazy'; im.decoding = 'async';
    });
  }

  /* ---------- Streak / XP / daily quests ---------- */
  var localDay = function (d) { return new Date(d - new Date(d).getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  var TODAY = localDay(Date.now());
  var YDAY = localDay(Date.now() - 864e5);
  var P = LS.get('cvshare_progress', { last: '', days: 0, xp: 0, date: '', done: {} });
  if (P.date !== TODAY) { P.date = TODAY; P.done = {}; }
  function saveP() { LS.set('cvshare_progress', P); renderPill(); }
  function level() { return 1 + Math.floor(P.xp / 100); }
  function levelPct() { return P.xp % 100; }
  function toastMsg(msg) {
    var w = document.getElementById('toastWrap');
    if (!w) return;
    var el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg;
    w.appendChild(el);
    setTimeout(function () { el.remove(); }, 2400);
  }
  function addXP(n, why) {
    var before = level();
    P.xp += n; saveP();
    if (level() > before) toastMsg('🎉 Level ' + level() + ' reached!');
    else if (why) toastMsg('+' + n + ' XP — ' + why);
  }
  function checkIn() {
    if (P.last === TODAY) return;
    P.days = (P.last === YDAY) ? (P.days || 0) + 1 : 1;
    P.last = TODAY; saveP();
    setTimeout(function () { toastMsg('🔥 ' + P.days + '-day streak! Come back tomorrow to keep it.'); }, 1200);
    addXP(5 + Math.min(P.days, 10));
  }
  var QUESTS = [
    { id: 'feed',   icon: '📰', label: 'Browse the Campus Feed',   xp: 5 },
    { id: 'vault',  icon: '🗂', label: 'Open the PDF Vault',       xp: 5 },
    { id: 'focus',  icon: '⏱', label: 'Start a focus session',    xp: 8 },
    { id: 'search', icon: '🔍', label: 'Search the campus',        xp: 3 },
    { id: 'post',   icon: '✍️', label: 'Create a post or story',   xp: 10 }
  ];
  function questDone(id) {
    if (P.done[id]) return;
    var q = null;
    for (var i = 0; i < QUESTS.length; i++) if (QUESTS[i].id === id) q = QUESTS[i];
    if (!q) return;
    P.done[id] = true; saveP();
    addXP(q.xp, q.label);
    var all = QUESTS.every(function (x) { return P.done[x.id]; });
    if (all) setTimeout(function () { toastMsg('🏆 All daily quests done! Bonus +20 XP'); addXP(20); }, 1500);
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var navEl = t.closest('[data-nav]');
    if (navEl) {
      var v = navEl.getAttribute('data-nav');
      if (v === 'feed') questDone('feed');
      if (v === 'vault') questDone('vault');
    }
    if (t.closest('#btnSearch') || t.closest('#btnMobSearch')) questDone('search');
    if (t.closest('#mobFab') || t.closest('#btnTopNewPost') || t.closest('[data-open-story-create]')) questDone('post');
    if (t.closest('#miniTimer') || t.closest('#btnTTog')) { questDone('focus'); bumpSessions(); }
  }, true);

  var ov = null;
  function openProgress() {
    if (!ov) { ov = document.createElement('div'); ov.id = 'cvPlusOverlay'; document.body.appendChild(ov); }
    var questsHtml = QUESTS.map(function (q) {
      var done = !!P.done[q.id];
      return '<div class="cv-quest' + (done ? ' done' : '') + '"><span>' + (done ? '✅' : q.icon) + '</span><span>' + q.label + '</span><span class="cv-q-xp">+' + q.xp + ' XP</span></div>';
    }).join('');
    ov.innerHTML = '<div class="cv-panel">' +
      '<h3>🔥 ' + (P.days || 0) + '-day streak <button class="cv-btn" id="cvCloseOv" style="padding:3px 10px;">✕</button></h3>' +
      '<div style="font-size:12.5px;color:var(--muted);">Level <b>' + level() + '</b> · ' + P.xp + ' XP total · return daily to grow your flame 🔥</div>' +
      '<div class="cv-xp-track"><div class="cv-xp-fill" style="width:' + levelPct() + '%"></div></div>' +
      '<div style="font-size:11px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;color:var(--subtle);margin-bottom:8px;">Daily quests — reset at midnight</div>' +
      questsHtml +
      '<div class="cv-panel-foot" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">' +
      '<button class="cv-btn" id="cvLiteTog">' + (document.documentElement.classList.contains('cv-lite') ? '🚀 Performance mode: ON' : '🚀 Performance mode: OFF') + '</button>' +
      '<button class="cv-btn dark" id="cvResetP">Reset progress</button></div></div>';
    ov.classList.add('open');
    document.getElementById('cvCloseOv').addEventListener('click', function () { ov.classList.remove('open'); });
    document.getElementById('cvLiteTog').addEventListener('click', function () {
      var on = !document.documentElement.classList.contains('cv-lite');
      document.documentElement.classList.toggle('cv-lite', on);
      try { localStorage.setItem('cvshare_lite', on ? '1' : '0'); } catch (e) {}
      openProgress();
    });
    document.getElementById('cvResetP').addEventListener('click', function () {
      if (confirm('Reset streak, XP and quests?')) { P = { last: '', days: 0, xp: 0, date: '', done: {} }; saveP(); openProgress(); }
    });
    ov.onclick = function (ev) { if (ev.target === ov) ov.classList.remove('open'); };
  }
  function renderPill() {
    var bar = document.querySelector('.topbar-right');
    if (!bar) return;
    var pill = document.getElementById('cvStreakPill');
    if (!pill) {
      pill = document.createElement('button');
      pill.id = 'cvStreakPill'; pill.className = 'cv-pill'; pill.type = 'button';
      pill.title = 'Your streak, level & daily quests';
      bar.insertBefore(pill, bar.firstChild);
      pill.addEventListener('click', openProgress);
    }
    var html = '<span>🔥</span><span>' + (P.days || 0) + '</span><span style="opacity:.55;">·</span><span>Lv ' + level() + '</span>';
    if (pill.__html !== html) { pill.__html = html; pill.innerHTML = html; }
  }

  /* ---------- Filter bars (feed / stories / study) ---------- */
  var FEED_CHIPS = [
    { k: 'all',  label: 'All' },
    { k: 'pdf',  label: '📄 Docs',  words: ['pdf', 'doc', 'cours', 'notes', 'résumé', 'resume', 'summary', 'chapitre', 'chapter', 'ressource'] },
    { k: 'exam', label: '📝 Exams', words: ['exam', 'examen', 'qcm', 'cc', 'contrôle', 'controle', 'corrigé', 'corrige', 'révision', 'revision'] },
    { k: 'help', label: '❓ Help',  words: ['help', 'question', 'doute', 'aide', 'explique', 'compris', '?'] },
    { k: 'pop',  label: '🔥 Popular', pop: true }
  ];
  var STORY_CHIPS = [
    { k: 'all', label: 'All' },
    { k: 'st',  label: 'ST',   words: ['st'] },
    { k: 'sm',  label: 'SM',   words: ['sm'] },
    { k: 'snv', label: 'SNV',  words: ['snv'] },
    { k: 'info',label: 'INFO', words: ['info'] },
    { k: 'med', label: 'MED',  words: ['med'] }
  ];
  var barStates = {};
  function st(viewId) { return barStates[viewId] || (barStates[viewId] = { chip: 'all', q: '' }); }

  function applyBar(viewId, chips) {
    var view = document.getElementById(viewId);
    if (!view) return;
    var s = st(viewId);
    var def = null;
    for (var i = 0; i < chips.length; i++) if (chips[i].k === s.chip) def = chips[i];
    if (!def) def = chips[0];
    var cards = view.querySelectorAll('.card, article, [class*="post"], [class*="story"]');
    var shown = 0;
    cards.forEach(function (card) {
      if (card.closest('.cv-plus-bar')) return;
      var hay = (card.textContent || '').toLowerCase();
      var ok = true;
      if (def.k !== 'all') {
        if (def.pop) {
          var likeEl = card.querySelector('[class*="like"], [class*="score"], [class*="vote"]');
          var num = likeEl ? parseInt((likeEl.textContent || '').replace(/[^\d]/g, ''), 10) : 0;
          ok = !!(num && num > 0);
        } else if (def.words) {
          ok = def.words.some(function (w) { return hay.indexOf(w) !== -1; });
        }
      }
      if (ok && s.q) ok = hay.indexOf(s.q) !== -1;
      card.classList.toggle('cv-hidden', !ok);
      if (ok) shown++;
    });
    var res = view.querySelector('.cv-plus-bar[data-cvbar="' + viewId + '"] .cv-bar-result');
    var label = (s.chip === 'all' && !s.q) ? '' : shown + ' result' + (shown === 1 ? '' : 's');
    if (res && res.textContent !== label) res.textContent = label;
  }

  function makeBar(viewId, labelText, chips) {
    var view = document.getElementById(viewId);
    if (!view) return;
    var bar = view.querySelector(':scope > .cv-plus-bar[data-cvbar="' + viewId + '"]');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'cv-plus-bar';
      bar.setAttribute('data-cvbar', viewId);
      bar.innerHTML = '<span class="cv-bar-label">' + labelText + '</span>' +
        chips.map(function (c) { return '<button type="button" class="cv-chip" data-cvk="' + c.k + '">' + c.label + '</button>'; }).join('') +
        '<input class="cv-filter-input" type="text" placeholder="Filter by keyword…">' +
        '<span class="cv-bar-result"></span>';
      view.insertBefore(bar, view.firstChild);
      bar.querySelectorAll('.cv-chip').forEach(function (b) {
        b.addEventListener('click', function () {
          st(viewId).chip = b.getAttribute('data-cvk');
          bar.querySelectorAll('.cv-chip').forEach(function (x) { x.classList.toggle('active', x === b); });
          applyBar(viewId, chips);
        });
      });
      bar.querySelector('.cv-filter-input').addEventListener('input', function () {
        st(viewId).q = this.value.trim().toLowerCase();
        applyBar(viewId, chips);
      });
      var first = bar.querySelector('.cv-chip');
      if (first) first.classList.add('active');
    }
    applyBar(viewId, chips);
  }

  /* ---------- Study presets + session counter ---------- */
  var PRESETS = [
    { f: 25, b: 5,  label: '25/5 · Classic' },
    { f: 50, b: 10, label: '50/10 · Deep' },
    { f: 90, b: 15, label: '90/15 · Marathon' }
  ];
  function bumpSessions() {
    var S = LS.get('cvshare_sessions', { date: '', n: 0 });
    if (S.date !== TODAY) { S.date = TODAY; S.n = 0; }
    S.n++; LS.set('cvshare_sessions', S);
    var note = document.getElementById('cvSessions');
    if (note) note.textContent = '🎯 ' + S.n + ' session' + (S.n === 1 ? '' : 's') + ' today';
  }
  function makeStudyBar() {
    var view = document.getElementById('view-study');
    if (!view || view.querySelector('[data-cvbar="view-study"]')) return;
    var S = LS.get('cvshare_sessions', { date: '', n: 0 });
    if (S.date !== TODAY) S.n = 0;
    var bar = document.createElement('div');
    bar.className = 'cv-plus-bar';
    bar.setAttribute('data-cvbar', 'view-study');
    bar.innerHTML = '<span class="cv-bar-label">Focus Presets</span>' +
      PRESETS.map(function (p, i) { return '<button type="button" class="cv-chip" data-cvp="' + i + '">' + p.label + '</button>'; }).join('') +
      '<span class="cv-sessions-note" id="cvSessions">🎯 ' + (S.n || 0) + ' session' + ((S.n || 0) === 1 ? '' : 's') + ' today</span>';
    view.insertBefore(bar, view.firstChild);
    bar.querySelectorAll('[data-cvp]').forEach(function (b) {
      b.addEventListener('click', function () {
        var preset = PRESETS[+b.getAttribute('data-cvp')];
        if (!preset) return;
        bar.querySelectorAll('[data-cvp]').forEach(function (x) { x.classList.toggle('active', x === b); });
        LS.set('cvshare_preset', preset);
        // Actually update the real study timer!
        if (typeof timer !== 'undefined') {
          if (timer.id) { clearInterval(timer.id); timer.id = null; }
          timer.running = false;
          timer.mode = 'focus';
          timer.total = preset.f * 60;
          timer.left = preset.f * 60;
          window.__cvBreakMins = preset.b;
          var big = document.getElementById('timerBig');
          if (big && typeof fmtTime === 'function') big.textContent = fmtTime(timer.left);
          var mini = document.getElementById('miniTimerTxt');
          if (mini && typeof fmtTime === 'function') mini.textContent = fmtTime(timer.left);
          var sbBtn = document.getElementById('tStart');
          if (sbBtn) sbBtn.textContent = 'Start';
          var fChip = document.querySelector('[data-tm="focus"]');
          if (fChip) { fChip.textContent = 'Focus ' + preset.f + 'm'; fChip.classList.add('active'); }
          var bChip = document.querySelector('[data-tm="break"]');
          if (bChip) { bChip.textContent = 'Break ' + preset.b + 'm'; bChip.classList.remove('active'); }
        }
        questDone('focus');
        toastMsg('Timer set to ' + preset.f + '/' + preset.b + ' min — press Start! ⏱');
      });
    });
  }

  /* ---------- Back-to-top ---------- */
  var topBtn = document.createElement('button');
  topBtn.id = 'cvTopBtn'; topBtn.type = 'button'; topBtn.textContent = '↑'; topBtn.title = 'Back to top';
  topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  document.body.appendChild(topBtn);
  window.addEventListener('scroll', function () { topBtn.classList.toggle('show', window.scrollY > 600); }, { passive: true });

  /* ---------- Idempotent re-injection on every app re-render ---------- */
  var scheduled = false;
  function injectAll() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      try {
        makeBar('view-feed', 'Filter Feed', FEED_CHIPS);
        /* removed view-home filter bar so Calendar & Founder cards are never hidden */
        makeStudyBar();
        renderPill();
        lazyImgs(document);
      } catch (e) {}
    });
  }
  new MutationObserver(injectAll).observe(document.body, { childList: true, subtree: true });

  function boot() { injectAll(); checkIn(); lazyImgs(document); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
