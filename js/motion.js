/* CampusVault: motion.js — Reusable micro-interactions & animation engine */
(function () {
  const prefersReduced = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Pulse helper: retriggers a CSS animation class cleanly */
  function cvPulse(el, cls, ms) {
    if (!el || prefersReduced()) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms || 380);
  }
  window.cvPulse = cvPulse;

  /* Floating subtle emoji burst on reaction click (non-blocking) */
  function cvBurst(anchorEl, emoji) {
    if (!anchorEl || prefersReduced()) return;
    const rect = anchorEl.getBoundingClientRect();
    const span = document.createElement('span');
    span.className = 'cv-react-burst';
    span.textContent = emoji || '❤️';
    span.style.left = (rect.left + rect.width / 2) + 'px';
    span.style.top = (rect.top + 4) + 'px';
    document.body.appendChild(span);
    setTimeout(() => span.remove(), 620);
  }
  window.cvBurst = cvBurst;

  /* Smooth rolling numeric counter (for likes, reactions, reposts, followers) */
  function cvAnimateCount(el, fromVal, toVal, duration) {
    if (!el || prefersReduced() || isNaN(fromVal) || isNaN(toVal) || fromVal === toVal) return;
    const dur = duration || 280;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const cur = Math.round(fromVal + (toVal - fromVal) * eased);
      el.textContent = String(cur);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = String(toVal);
    };
    requestAnimationFrame(step);
  }
  window.cvAnimateCount = cvAnimateCount;

  /* Rolling slide transition for individual numbers (up or down) */
  window.cvRollNumber = function (el, newVal, dir) {
    if (!el) return;
    if (prefersReduced()) { el.textContent = String(newVal); return; }
    const cls = dir === 'down' ? 'cv-roll-down-in' : 'cv-roll-up-in';
    el.classList.remove('cv-roll-up-in', 'cv-roll-down-in');
    el.textContent = String(newVal);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), 300);
  };

  /* Smooth atmosphere transition for Light <-> Dark mode */
  window.cvSmoothThemeSwitch = function () {
    if (prefersReduced()) return;
    const html = document.documentElement;
    html.classList.add('cv-theme-transitioning');
    clearTimeout(window.__cvThemeTransT);
    window.__cvThemeTransT = setTimeout(() => html.classList.remove('cv-theme-transitioning'), 400);
    const btn1 = document.getElementById('btnTheme');
    const btn2 = document.getElementById('btnMobTheme');
    if (btn1) cvPulse(btn1, 'cv-anim-spin-once', 380);
    if (btn2) cvPulse(btn2, 'cv-anim-spin-once', 380);
  };

  /* Real Web Audio live waveform visualizer for MediaRecorder streams */
  window.cvAttachLiveWaveform = function (stream, hostEl, barCount) {
    if (!stream || !hostEl) return () => {};
    const count = barCount || 14;
    let wrap = hostEl.querySelector('.cv-live-wave');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'cv-live-wave';
      wrap.innerHTML = Array.from({ length: count }, () => '<span class="cv-lw-bar"></span>').join('');
      hostEl.appendChild(wrap);
    }
    wrap.classList.add('is-recording');
    const bars = Array.from(wrap.querySelectorAll('.cv-lw-bar'));
    let raf = null, ctx = null, src = null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        ctx = new AC();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        src = ctx.createMediaStreamSource(stream);
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const draw = () => {
          analyser.getByteFrequencyData(data);
          bars.forEach((b, i) => {
            const v = data[i % data.length] || 0;
            const h = Math.max(4, Math.min(28, Math.round((v / 255) * 28)));
            b.style.height = h + 'px';
          });
          raf = requestAnimationFrame(draw);
        };
        raf = requestAnimationFrame(draw);
      }
    } catch (e) {}
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (wrap) {
        wrap.classList.remove('is-recording');
        bars.forEach(b => { b.style.height = '4px'; });
      }
      try { if (src) src.disconnect(); } catch (e) {}
      try { if (ctx && ctx.state !== 'closed') ctx.close(); } catch (e) {}
    };
  };

  /* Global delegated micro-interactions for every button & icon */
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!t || !t.closest) return;

    const reactBtn = t.closest('[data-react]');
    if (reactBtn) {
      cvPulse(reactBtn, 'cv-anim-pop', 320);
      const em = reactBtn.dataset.em || '❤️';
      const wasLiked = reactBtn.classList.contains('liked');
      if (!wasLiked) cvBurst(reactBtn, em);
      return;
    }

    const repostBtn = t.closest('[data-repost]');
    if (repostBtn) {
      cvPulse(repostBtn, 'cv-anim-spin-tilt', 340);
      return;
    }

    const saveBtn = t.closest('[data-save-post], [data-save-res]');
    if (saveBtn) {
      cvPulse(saveBtn, 'cv-anim-pop', 300);
      return;
    }

    const followBtn = t.closest('[data-follow]');
    if (followBtn) {
      cvPulse(followBtn, 'cv-anim-confirm', 340);
      return;
    }

    const bellBtn = t.closest('[data-nav="notifications"]');
    if (bellBtn) {
      cvPulse(bellBtn, 'cv-anim-bell', 450);
      return;
    }

    const commentBtn = t.closest('[data-open-post], [data-comment]');
    if (commentBtn) {
      cvPulse(commentBtn, 'cv-anim-nudge', 240);
      return;
    }

    const shareBtn = t.closest('[data-share-post], [data-share]');
    if (shareBtn) {
      cvPulse(shareBtn, 'cv-anim-pop', 280);
      return;
    }

    const menuBtn = t.closest('#btnMobMore, .icon-btn');
    if (menuBtn && !menuBtn.matches('#btnTheme, #btnMobTheme')) {
      cvPulse(menuBtn, 'cv-anim-tap', 180);
    }
  }, true);

  /* Watch notification badge to ring bell when a new notification arrives */
  let _lastUnread = 0;
  function watchNotifBadge() {
    const badge = document.getElementById('notifBadge');
    if (!badge) return;
    const obs = new MutationObserver(() => {
      const n = Number(badge.textContent || 0);
      if (n > _lastUnread) {
        const bell = document.querySelector('[data-nav="notifications"]');
        if (bell) cvPulse(bell, 'cv-anim-bell', 520);
      }
      _lastUnread = n;
    });
    obs.observe(badge, { childList: true, characterData: true, subtree: true });
  }

  /* Watch timers (#miniTimerTxt, #callTimer) for subtle smooth digit tick + completion pulse */
  function watchTimer(id) {
    const el = document.getElementById(id);
    if (!el || el.__cvWatched) return;
    el.__cvWatched = true;
    let prev = el.textContent;
    const obs = new MutationObserver(() => {
      const cur = el.textContent;
      if (cur !== prev) {
        prev = cur;
        cvPulse(el, 'cv-anim-tick', 180);
        if (cur === '00:00' || cur === '0:00') {
          cvPulse(el.parentElement || el, 'cv-anim-done', 600);
        }
      }
    });
    obs.observe(el, { childList: true, characterData: true, subtree: true });
  }

  /* Watch call status pill for connecting/connected visual state */
  function watchDynamicElements() {
    const mo = new MutationObserver(() => {
      const ct = document.getElementById('callTimer');
      if (ct) watchTimer('callTimer');
      const sp = document.getElementById('callStatusPill');
      if (sp && !sp.__cvStWatch) {
        sp.__cvStWatch = true;
        const sync = () => {
          const txt = (sp.textContent || '').toLowerCase();
          sp.classList.toggle('is-ringing', txt.includes('calling') || txt.includes('ringing') || txt.includes('connecting'));
          sp.classList.toggle('is-connected', txt.includes('connected') || txt.includes('live') || /\d+:\d+/.test(txt));
        };
        sync();
        new MutationObserver(sync).observe(sp, { childList: true, characterData: true, subtree: true });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* Enhance voice note <audio> playback with subtle reactive progress class */
  document.addEventListener('play', (e) => {
    const a = e.target;
    if (a && a.tagName === 'AUDIO') {
      const row = a.closest('.card-flat') || a.parentElement;
      if (row) row.classList.add('cv-audio-playing');
    }
  }, true);
  ['pause', 'ended'].forEach(evName => {
    document.addEventListener(evName, (e) => {
      const a = e.target;
      if (a && a.tagName === 'AUDIO') {
        const row = a.closest('.card-flat') || a.parentElement;
        if (row) row.classList.remove('cv-audio-playing');
      }
    }, true);
  });

  function initMotion() {
    watchNotifBadge();
    watchTimer('miniTimerTxt');
    watchDynamicElements();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initMotion);
  else initMotion();
})();
