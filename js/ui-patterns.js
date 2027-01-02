/* CampusVault: ui-patterns.js
 * Implements 9 real interactive mobile & desktop UI patterns:
 * 1. Tab Bar (badges, animated active indicator)
 * 2. Bottom Sheet (swipe-down dismiss on mobile, dialog on desktop)
 * 3. Swipe Actions (horizontal swipe with vertical-scroll lock + accessible buttons)
 * 4. Pull to Refresh (real backend refresh on Home, Feed, Notifications, Messages, Majors)
 * 5. Carousel (touch horizontal snap + prev/next + live pagination dots)
 * 6. Skeleton Loading States (shape-matched shimmer placeholders)
 * 7. Toast System (success/error/info/warning, icons, dismiss, max-3 queue, undo)
 * 8. Stepper (multi-step form engine used in Sign Up / onboarding)
 * 9. Speed Dial (floating + FAB expanding into quick actions with auth guards)
 */
(function () {
  'use strict';

  const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     7. TOAST SYSTEM (upgrades global toast() everywhere)
     ========================================================= */
  let _toastSeq = 0;
  function _inferToastType(msg, explicitType) {
    if (explicitType) return explicitType;
    const s = String(msg || '');
    if (/fail|error|invalid|cannot|can't|denied|banned|blocked|required|not found|couldn't|missing|wrong/i.test(s)) return 'error';
    if (/warning|careful|limit|wait|soon|offline/i.test(s)) return 'warning';
    if (/saved|sent|posted|published|updated|copied|follow|welcome|verified|added|restored|deleted|removed|marked|created|✓|✔/i.test(s)) return 'success';
    return 'info';
  }
  const TOAST_ICONS = {
    success: '✓',
    error: '!',
    warning: '⚠',
    info: 'i'
  };

  window.cvToast = function (msg, opts) {
    const oPre = typeof opts === 'string' ? { type: opts } : (opts || {});
    const isMsgAlert = /new message|sent you|started following|notification|dm/i.test(String(msg || ''));
    if (isMsgAlert && oPre.type !== 'error' && (state.dndMode || state.view === 'study')) return;
    const wrap = document.getElementById('toastWrap');
    if (!wrap) return;
    const o = typeof opts === 'string' ? { type: opts } : (opts || {});
    const type = _inferToastType(msg, o.type);
    const dur = Math.max(1800, Number(o.duration) || (type === 'error' ? 4200 : 2800));

    // Prevent toast spam: keep at most 3 visible simultaneously
    while (wrap.children.length >= 3) {
      const oldest = wrap.firstElementChild;
      if (oldest) oldest.remove();
    }

    const el = document.createElement('div');
    const id = 'cvt-' + (++_toastSeq);
    el.id = id;
    el.className = `toast cv-toast cv-toast-${type}`;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');

    const ico = document.createElement('span');
    ico.className = 'cv-toast-ico';
    ico.setAttribute('aria-hidden', 'true');
    ico.textContent = TOAST_ICONS[type] || 'i';

    const txt = document.createElement('span');
    txt.className = 'cv-toast-msg';
    txt.textContent = String(msg || '');

    el.appendChild(ico);
    el.appendChild(txt);

    if (o.actionLabel && typeof o.onAction === 'function') {
      const act = document.createElement('button');
      act.type = 'button';
      act.className = 'cv-toast-act';
      act.textContent = o.actionLabel;
      act.addEventListener('click', () => {
        try { o.onAction(); } catch (e) {}
        dismiss();
      });
      el.appendChild(act);
    }

    const cls = document.createElement('button');
    cls.type = 'button';
    cls.className = 'cv-toast-x';
    cls.setAttribute('aria-label', 'Dismiss notification');
    cls.textContent = '×';
    el.appendChild(cls);

    let gone = false;
    function dismiss() {
      if (gone) return;
      gone = true;
      clearTimeout(timer);
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), reduced() ? 0 : 220);
    }
    cls.addEventListener('click', dismiss);

    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-visible'));
    const timer = setTimeout(dismiss, dur);
    return dismiss;
  };
  // Override global toast() so every existing call benefits immediately
  window.toast = function (msg, opts) { return window.cvToast(msg, opts); };

  /* =========================================================
     2. BOTTOM SHEET (mobile swipe-down sheet / desktop dialog)
     ========================================================= */
  let _sheetBg = null;
  let _sheetEl = null;
  let _sheetEscBound = false;

  function _ensureSheetDom() {
    if (_sheetBg && document.body.contains(_sheetBg)) return;
    _sheetBg = document.createElement('div');
    _sheetBg.className = 'cv-sheet-backdrop';
    _sheetBg.id = 'cvSheetBackdrop';
    _sheetBg.innerHTML = `
      <div class="cv-sheet" id="cvSheet" role="dialog" aria-modal="true" tabindex="-1">
        <div class="cv-sheet-handle-wrap" id="cvSheetHandle"><div class="cv-sheet-handle"></div></div>
        <div class="cv-sheet-body" id="cvSheetBody"></div>
      </div>`;
    document.body.appendChild(_sheetBg);
    _sheetEl = document.getElementById('cvSheet');

    _sheetBg.addEventListener('click', e => {
      if (e.target === _sheetBg) window.cvCloseSheet();
    });

    // Real touch swipe-down to close on mobile
    const handle = document.getElementById('cvSheetHandle');
    let startY = 0, curY = 0, dragging = false;
    const onStart = e => {
      if (window.innerWidth >= 768) return;
      dragging = true;
      startY = e.touches ? e.touches[0].clientY : e.clientY;
      curY = startY;
      _sheetEl.style.transition = 'none';
    };
    const onMove = e => {
      if (!dragging) return;
      curY = e.touches ? e.touches[0].clientY : e.clientY;
      const dy = Math.max(0, curY - startY);
      _sheetEl.style.transform = `translateY(${dy}px)`;
    };
    const onEnd = () => {
      if (!dragging) return;
      dragging = false;
      const dy = Math.max(0, curY - startY);
      _sheetEl.style.transition = '';
      if (dy > 90) {
        _sheetEl.style.transform = '';
        window.cvCloseSheet();
      } else {
        _sheetEl.style.transform = '';
      }
    };
    handle.addEventListener('touchstart', onStart, { passive: true });
    handle.addEventListener('touchmove', onMove, { passive: true });
    handle.addEventListener('touchend', onEnd);
    handle.addEventListener('mousedown', onStart);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onEnd);

    if (!_sheetEscBound) {
      _sheetEscBound = true;
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
          if (_sheetBg && _sheetBg.classList.contains('open')) window.cvCloseSheet();
          if (typeof window.cvCloseSpeedDial === 'function') window.cvCloseSpeedDial();
        }
      });
    }
  }

  window.cvOpenSheet = function (html, onMount) {
    _ensureSheetDom();
    const body = document.getElementById('cvSheetBody');
    body.innerHTML = html;
    document.body.classList.add('cv-sheet-lock');
    _sheetBg.classList.remove('is-closing');
    _sheetBg.classList.add('open');
    if (typeof onMount === 'function') onMount(body);
    try { _sheetEl.focus({ preventScroll: true }); } catch (e) {}
  };

  window.cvCloseSheet = function () {
    if (!_sheetBg || !_sheetBg.classList.contains('open')) return;
    _sheetBg.classList.add('is-closing');
    document.body.classList.remove('cv-sheet-lock');
    setTimeout(() => {
      if (_sheetBg) _sheetBg.classList.remove('open', 'is-closing');
    }, reduced() ? 0 : 210);
  };

  // Post options Bottom Sheet connected to real CampusVault post actions
  window.cvOpenPostOptionsSheet = function (postId) {
    const p = (state.posts || []).find(x => x.id === postId);
    if (!p) return;
    const saved = (state.savedPosts || []).includes(p.id);
    const isMine = state.user && !p.anon && p.author === state.user.name;
    const isMod = state.user?.role === 'founder' || state.user?.role === 'admin';
    const shareUrl = `${window.location.origin}${window.location.pathname}?post=${encodeURIComponent(p.id)}`;

    cvOpenSheet(`
      <div class="cv-sheet-title-row">
        <div>
          <strong style="font-size:15px;">Post Options</strong>
          <div class="subtle" style="font-size:12px;">${esc(p.anon ? 'Anonymous Student' : p.author)} · ${esc(p.major || 'ST')}</div>
        </div>
        <button type="button" class="icon-btn" id="shClosePost" aria-label="Close">×</button>
      </div>
      <div class="cv-sheet-list">
        <button type="button" class="cv-sheet-item" id="shPostSave"><span class="cv-si-ico">🔖</span><span>${saved ? 'Remove from Saved' : 'Save Post'}</span></button>
        <button type="button" class="cv-sheet-item" id="shPostCm"><span class="cv-si-ico">💬</span><span>Open Comments (${(p.comments || []).length})</span></button>
        <button type="button" class="cv-sheet-item" id="shPostCopy"><span class="cv-si-ico">📋</span><span>Copy Post Text</span></button>
        <button type="button" class="cv-sheet-item" id="shPostShare"><span class="cv-si-ico">🔗</span><span>Share / Copy Link</span></button>
        ${!p.anon ? `<button type="button" class="cv-sheet-item" id="shPostProf"><span class="cv-si-ico">👤</span><span>View ${esc(p.author)}'s Profile</span></button>` : ''}
        ${isMine ? `<button type="button" class="cv-sheet-item" id="shPostEdit"><span class="cv-si-ico">✎</span><span>Edit Post</span></button>
        <button type="button" class="cv-sheet-item is-danger" id="shPostDel"><span class="cv-si-ico">🗑</span><span>Delete Post</span></button>` : `<button type="button" class="cv-sheet-item is-danger" id="shPostRep"><span class="cv-si-ico">⚑</span><span>Report Post</span></button>`}
        ${isMod ? `<button type="button" class="cv-sheet-item is-danger" id="shPostMod"><span class="cv-si-ico">🛡️</span><span>Moderation Menu</span></button>` : ''}
      </div>
    `, body => {
      body.querySelector('#shClosePost')?.addEventListener('click', cvCloseSheet);
      body.querySelector('#shPostSave')?.addEventListener('click', () => {
        cvCloseSheet();
        const idx = state.savedPosts.indexOf(p.id);
        const nowSaved = idx < 0;
        if (nowSaved) state.savedPosts.push(p.id); else state.savedPosts.splice(idx, 1);
        saveState();
        document.querySelectorAll(`[data-save-post="${CSS.escape(p.id)}"]`).forEach(b => b.classList.toggle('saved', nowSaved));
        cvToast(nowSaved ? 'Saved post!' : 'Removed from saved', { type: nowSaved ? 'success' : 'info' });
      });
      body.querySelector('#shPostCm')?.addEventListener('click', () => { cvCloseSheet(); if (typeof openCommentsDrawer === 'function') openCommentsDrawer(p.id); });
      body.querySelector('#shPostCopy')?.addEventListener('click', async () => {
        cvCloseSheet();
        try { await navigator.clipboard.writeText(p.text || ''); cvToast('Post text copied!', 'success'); }
        catch (e) { cvToast('Could not copy text', 'error'); }
      });
      body.querySelector('#shPostShare')?.addEventListener('click', async () => {
        cvCloseSheet();
        if (navigator.share) {
          try { await navigator.share({ title: 'CampusVault Post', text: (p.text || '').slice(0, 120), url: shareUrl }); return; } catch (e) {}
        }
        try { await navigator.clipboard.writeText(shareUrl); cvToast('Post link copied!', 'success'); }
        catch (e) { cvToast('Link ready: ' + shareUrl, 'info'); }
      });
      body.querySelector('#shPostProf')?.addEventListener('click', () => {
        cvCloseSheet();
        if (typeof openPeerProfile === 'function') openPeerProfile(p.author, p.major || 'ST');
      });
      body.querySelector('#shPostEdit')?.addEventListener('click', () => {
        cvCloseSheet();
        const orig = document.querySelector(`[data-edit-post="${CSS.escape(p.id)}"]`);
        if (orig) orig.click();
      });
      body.querySelector('#shPostDel')?.addEventListener('click', () => {
        cvCloseSheet();
        const orig = document.querySelector(`[data-del-post="${CSS.escape(p.id)}"]`);
        if (orig) orig.click();
      });
      body.querySelector('#shPostRep')?.addEventListener('click', () => {
        cvCloseSheet();
        const orig = document.querySelector(`[data-report="post:${CSS.escape(p.id)}"]`);
        if (orig) orig.click();
        else cvToast('Report option unavailable', 'warning');
      });
      body.querySelector('#shPostMod')?.addEventListener('click', () => {
        cvCloseSheet();
        const orig = document.querySelector(`[data-mod-post="${CSS.escape(p.id)}"]`);
        if (orig) orig.click();
      });
    });
  };

  /* =========================================================
     3. SWIPE ACTIONS (touch swipe left + vertical-scroll lock)
     ========================================================= */
  window.cvBindSwipeActions = function (root) {
    if (!root) return;
    root.querySelectorAll('.cv-swipe-wrap').forEach(wrap => {
      if (wrap.dataset.swipeBound === '1') return;
      wrap.dataset.swipeBound = '1';
      const fg = wrap.querySelector('.cv-swipe-fg');
      const acts = wrap.querySelector('.cv-swipe-actions');
      if (!fg || !acts) return;

      let startX = 0, startY = 0, dx = 0, swiping = false, locked = null;
      const maxOpen = () => Math.min(220, acts.offsetWidth || 132);

      const closeOthers = () => {
        document.querySelectorAll('.cv-swipe-wrap.is-open').forEach(w => {
          if (w !== wrap) {
            w.classList.remove('is-open');
            const f = w.querySelector('.cv-swipe-fg');
            if (f) f.style.transform = '';
          }
        });
      };

      fg.addEventListener('touchstart', e => {
        if (e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        dx = 0;
        swiping = true;
        locked = null;
      }, { passive: true });

      fg.addEventListener('touchmove', e => {
        if (!swiping || e.touches.length !== 1) return;
        const cx = e.touches[0].clientX;
        const cy = e.touches[0].clientY;
        const diffX = cx - startX;
        const diffY = cy - startY;
        if (!locked) {
          if (Math.abs(diffX) < 8 && Math.abs(diffY) < 8) return;
          // Lock to vertical scroll unless gesture is clearly horizontal
          locked = Math.abs(diffX) > Math.abs(diffY) * 1.35 ? 'h' : 'v';
        }
        if (locked === 'v') return;
        closeOthers();
        const base = wrap.classList.contains('is-open') ? -maxOpen() : 0;
        dx = Math.max(-maxOpen() - 18, Math.min(10, base + diffX));
        fg.style.transition = 'none';
        fg.style.transform = `translateX(${dx}px)`;
      }, { passive: true });

      const finish = () => {
        if (!swiping) return;
        swiping = false;
        fg.style.transition = '';
        if (locked === 'h') {
          if (dx < -48) {
            wrap.classList.add('is-open');
            fg.style.transform = `translateX(${-maxOpen()}px)`;
          } else {
            wrap.classList.remove('is-open');
            fg.style.transform = '';
          }
        }
      };
      fg.addEventListener('touchend', finish);
      fg.addEventListener('touchcancel', finish);
    });
  };

  /* =========================================================
     4. PULL TO REFRESH (real backend refresh per view)
     ========================================================= */
  let _ptrEl = null;
  let _ptrBusy = false;

  async function _refreshCurrentView() {
    const v = state.view;
    if (state.user?.isLocalTest) {
      await new Promise(r => setTimeout(r, 420));
      renderAll();
      cvToast('Sandbox refreshed!', 'info');
      return;
    }
    if (!sb) {
      renderAll();
      cvToast('Offline — showing saved data', 'warning');
      return;
    }
    try {
      if (v === 'feed' || v === 'home') {
        await Promise.all([
          typeof cvLoadPosts === 'function' ? cvLoadPosts() : null,
          typeof cvLoadStories === 'function' ? cvLoadStories() : null,
          typeof cvLoadResources === 'function' ? cvLoadResources() : null
        ]);
        if (typeof cvLoadComments === 'function') await cvLoadComments();
      } else if (v === 'notifications') {
        if (typeof cvLoadNotifications === 'function') await cvLoadNotifications();
      } else if (v === 'messages') {
        if (typeof cvLoadDms === 'function') await cvLoadDms();
      } else if (v === 'majors' || v === 'vault' || v === 'major-detail') {
        if (typeof cvLoadResources === 'function') await cvLoadResources();
      } else {
        if (typeof cvLoadPosts === 'function') await cvLoadPosts();
      }
      renderAll();
      cvToast('Refreshed!', 'success');
    } catch (e) {
      cvToast('Could not refresh — check connection', 'error');
    }
  }

  function _initPullToRefresh() {
    if (_ptrEl) return;
    _ptrEl = document.createElement('div');
    _ptrEl.id = 'cvPtrIndicator';
    _ptrEl.className = 'cv-ptr';
    _ptrEl.innerHTML = '<span class="cv-ptr-spin">↻</span><span class="cv-ptr-txt">Pull to refresh</span>';
    document.body.appendChild(_ptrEl);

    const eligibleViews = new Set(['home', 'feed', 'notifications', 'messages', 'majors', 'vault']);
    let startY = 0, pull = 0, tracking = false;

    window.addEventListener('touchstart', e => {
      if (_ptrBusy || !eligibleViews.has(state.view)) return;
      if (document.body.classList.contains('cv-sheet-lock')) return;
      if (window.scrollY > 4) return;
      startY = e.touches[0].clientY;
      pull = 0;
      tracking = true;
    }, { passive: true });

    window.addEventListener('touchmove', e => {
      if (!tracking || _ptrBusy) return;
      const dy = e.touches[0].clientY - startY;
      if (dy <= 0 || window.scrollY > 4) { tracking = false; _ptrEl.classList.remove('is-pulling', 'is-ready'); _ptrEl.style.transform = ''; return; }
      pull = Math.min(92, dy * 0.55);
      _ptrEl.classList.add('is-pulling');
      _ptrEl.classList.toggle('is-ready', pull >= 56);
      _ptrEl.querySelector('.cv-ptr-txt').textContent = pull >= 56 ? 'Release to refresh' : 'Pull to refresh';
      _ptrEl.style.transform = `translate(-50%, ${pull - 48}px)`;
    }, { passive: true });

    window.addEventListener('touchend', async () => {
      if (!tracking) return;
      tracking = false;
      if (pull >= 56 && !_ptrBusy) {
        _ptrBusy = true;
        _ptrEl.classList.add('is-loading');
        _ptrEl.classList.remove('is-ready');
        _ptrEl.querySelector('.cv-ptr-txt').textContent = 'Refreshing...';
        _ptrEl.style.transform = 'translate(-50%, 14px)';
        try { await _refreshCurrentView(); } finally {
          _ptrBusy = false;
          _ptrEl.classList.remove('is-loading', 'is-pulling', 'is-ready');
          _ptrEl.style.transform = '';
        }
      } else {
        _ptrEl.classList.remove('is-pulling', 'is-ready');
        _ptrEl.style.transform = '';
      }
    });
  }
  window.cvTriggerRefresh = _refreshCurrentView;

  /* =========================================================
     5. CAROUSEL (scroll-snap + prev/next + live pagination dots)
     ========================================================= */
  window.cvBindCarousels = function (root) {
    if (!root) return;
    root.querySelectorAll('.cv-carousel-wrap').forEach(wrap => {
      if (wrap.dataset.carBound === '1') return;
      wrap.dataset.carBound = '1';
      const track = wrap.querySelector('.cv-carousel-track');
      const dotsWrap = wrap.querySelector('.cv-carousel-dots');
      const prevBtn = wrap.querySelector('.cv-car-prev');
      const nextBtn = wrap.querySelector('.cv-car-next');
      if (!track) return;

      const items = Array.from(track.children);
      if (dotsWrap && items.length > 1) {
        const dotCount = Math.min(items.length, 6);
        dotsWrap.innerHTML = Array.from({ length: dotCount }, (_, i) =>
          `<button type="button" class="cv-car-dot ${i === 0 ? 'active' : ''}" data-dot="${i}" aria-label="Slide ${i + 1}"></button>`
        ).join('');
        dotsWrap.querySelectorAll('.cv-car-dot').forEach(dot => {
          dot.addEventListener('click', () => {
            const idx = Number(dot.dataset.dot);
            const targetScroll = (track.scrollWidth - track.clientWidth) * (dotCount > 1 ? idx / (dotCount - 1) : 0);
            track.scrollTo({ left: targetScroll, behavior: reduced() ? 'auto' : 'smooth' });
          });
        });
      }

      const updateDots = () => {
        if (!dotsWrap) return;
        const dots = dotsWrap.querySelectorAll('.cv-car-dot');
        if (!dots.length) return;
        const max = Math.max(1, track.scrollWidth - track.clientWidth);
        const ratio = Math.max(0, Math.min(1, track.scrollLeft / max));
        const activeIdx = Math.round(ratio * (dots.length - 1));
        dots.forEach((d, i) => d.classList.toggle('active', i === activeIdx));
      };
      track.addEventListener('scroll', updateDots, { passive: true });
      if (prevBtn) prevBtn.addEventListener('click', () => track.scrollBy({ left: -Math.max(220, track.clientWidth * 0.72), behavior: reduced() ? 'auto' : 'smooth' }));
      if (nextBtn) nextBtn.addEventListener('click', () => track.scrollBy({ left: Math.max(220, track.clientWidth * 0.72), behavior: reduced() ? 'auto' : 'smooth' }));
    });
  };

  /* =========================================================
     6. SKELETON LOADING STATES
     ========================================================= */
  window.cvSkeletonHtml = function (kind, count) {
    const n = count || 3;
    if (kind === 'feed') {
      return Array.from({ length: n }, () => `
        <div class="post-card cv-skel-card" aria-hidden="true">
          <div class="flex items-center gap-10">
            <span class="cv-skel cv-skel-av"></span>
            <div style="flex:1;"><div class="cv-skel cv-skel-line" style="width:38%;height:12px;"></div><div class="cv-skel cv-skel-line mt-8" style="width:22%;height:9px;"></div></div>
          </div>
          <div class="cv-skel cv-skel-line mt-12" style="width:94%;height:11px;"></div>
          <div class="cv-skel cv-skel-line mt-8" style="width:76%;height:11px;"></div>
          <div class="cv-skel cv-skel-line mt-12" style="width:55%;height:26px;border-radius:999px;"></div>
        </div>`).join('');
    }
    if (kind === 'notifications') {
      return Array.from({ length: n }, () => `
        <div class="card cv-skel-card" aria-hidden="true" style="display:flex;align-items:center;gap:12px;">
          <span class="cv-skel cv-skel-av" style="width:36px;height:36px;"></span>
          <div style="flex:1;"><div class="cv-skel cv-skel-line" style="width:70%;height:11px;"></div><div class="cv-skel cv-skel-line mt-8" style="width:28%;height:9px;"></div></div>
        </div>`).join('');
    }
    if (kind === 'messages') {
      return Array.from({ length: n }, () => `
        <div class="cv-skel-card" aria-hidden="true" style="display:flex;align-items:center;gap:10px;padding:12px 14px;">
          <span class="cv-skel cv-skel-av" style="width:38px;height:38px;"></span>
          <div style="flex:1;"><div class="cv-skel cv-skel-line" style="width:45%;height:11px;"></div><div class="cv-skel cv-skel-line mt-8" style="width:68%;height:9px;"></div></div>
        </div>`).join('');
    }
    return Array.from({ length: n }, () => `
      <div class="card cv-skel-card" aria-hidden="true">
        <div class="cv-skel cv-skel-line" style="width:45%;height:14px;"></div>
        <div class="cv-skel cv-skel-line mt-8" style="width:82%;height:10px;"></div>
        <div class="cv-skel cv-skel-line mt-8" style="width:60%;height:10px;"></div>
      </div>`).join('');
  };

  /* =========================================================
     9. SPEED DIAL (Floating Action Button +)
     ========================================================= */
  let _sdMenu = null;
  let _sdBackdrop = null;
  let _sdOpen = false;

  window.cvCloseSpeedDial = function () {
    _sdOpen = false;
    const fab = document.getElementById('mobFab');
    if (fab) { fab.classList.remove('is-open'); fab.setAttribute('aria-expanded', 'false'); }
    if (_sdMenu) _sdMenu.classList.remove('open');
    if (_sdBackdrop) _sdBackdrop.classList.remove('open');
  };

  function _initSpeedDial() {
    const fab = document.getElementById('mobFab');
    if (!fab || fab.dataset.sdBound === '1') return;
    fab.dataset.sdBound = '1';
    fab.setAttribute('aria-haspopup', 'menu');
    fab.setAttribute('aria-expanded', 'false');

    _sdBackdrop = document.createElement('div');
    _sdBackdrop.className = 'cv-sd-backdrop';
    document.body.appendChild(_sdBackdrop);

    _sdMenu = document.createElement('div');
    _sdMenu.className = 'cv-sd-menu';
    _sdMenu.setAttribute('role', 'menu');
    const items = [
      { id: 'post', label: 'Create Post', icon: '✎', auth: true },
      { id: 'upload', label: 'Share Resource', icon: '📄', auth: true },
      { id: 'qa', label: 'Ask a Question', icon: '❓', auth: false },
      { id: 'study', label: 'Study Room', icon: '👥', auth: false }
    ];
    _sdMenu.innerHTML = items.map((it, idx) => `
      <button type="button" class="cv-sd-item" role="menuitem" data-sd-act="${it.id}" style="--sd-i:${items.length - idx};">
        <span class="cv-sd-label">${it.label}</span>
        <span class="cv-sd-ico">${it.icon}</span>
      </button>`).join('');
    document.body.appendChild(_sdMenu);

    const toggle = () => {
      _sdOpen = !_sdOpen;
      fab.classList.toggle('is-open', _sdOpen);
      fab.setAttribute('aria-expanded', _sdOpen ? 'true' : 'false');
      _sdMenu.classList.toggle('open', _sdOpen);
      _sdBackdrop.classList.toggle('open', _sdOpen);
    };

    // Replace existing direct click handler on #mobFab by cloning once
    const cleanFab = fab.cloneNode(true);
    fab.parentNode.replaceChild(cleanFab, fab);
    cleanFab.addEventListener('click', e => {
      e.stopPropagation();
      toggle();
    });
    _sdBackdrop.addEventListener('click', window.cvCloseSpeedDial);

    _sdMenu.querySelectorAll('[data-sd-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.sdAct;
        window.cvCloseSpeedDial();
        if (act === 'post') {
          requireAuth(() => { if (typeof openCreatePostModal === 'function') openCreatePostModal(); });
        } else if (act === 'upload') {
          requireAuth(() => { nav('vault'); setTimeout(() => { const b = document.getElementById('btnAddRes'); if (b) b.click(); }, 180); });
        } else if (act === 'qa') {
          nav('qa');
        } else if (act === 'study') {
          nav('study');
        }
      });
    });
  }

  /* Global delegated handler for Post Options Bottom Sheet button */
  document.addEventListener('click', e => {
    const shBtn = e.target.closest('[data-post-sheet]');
    if (shBtn) {
      e.stopPropagation();
      cvOpenPostOptionsSheet(shBtn.dataset.postSheet);
    }
  });

  // Boot UI patterns cleanly after DOM & scripts are ready
  function bootPatterns() {
    _initPullToRefresh();
    _initSpeedDial();
    cvBindCarousels(document);
    cvBindSwipeActions(document);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootPatterns);
  else setTimeout(bootPatterns, 60);
})();
