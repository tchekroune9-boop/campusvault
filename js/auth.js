
/* Cloudflare Turnstile: public site key belongs in the browser; secret stays server-side. */
const CV_TURNSTILE_SITE_KEY = '0x4AAAAAAHNP012GkMXE5XLF';
let cvTurnstileScriptPromise = null;
let cvTurnstileWidgetId = null;

function cvLoadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (cvTurnstileScriptPromise) return cvTurnstileScriptPromise;
  cvTurnstileScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-cv-turnstile]');
    const script = existing || document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.dataset.cvTurnstile = 'true';
    script.onload = () => window.turnstile ? resolve(window.turnstile) : reject(new Error('Cloudflare verification could not load.'));
    script.onerror = () => reject(new Error('Cloudflare verification could not load. Check your connection and try again.'));
    if (!existing) document.head.appendChild(script);
  });
  return cvTurnstileScriptPromise;
}

async function cvRenderTurnstile() {
  const container = document.getElementById('auTurnstile');
  if (!container) return;
  try {
    const turnstile = await cvLoadTurnstile();
    // The modal may have been closed while the script was loading.
    if (!document.getElementById('auTurnstile')) return;
    if (cvTurnstileWidgetId !== null) {
      try { turnstile.remove(cvTurnstileWidgetId); } catch (_) {}
      cvTurnstileWidgetId = null;
    }
    container.innerHTML = '';
    cvTurnstileWidgetId = turnstile.render(container, {
      sitekey: CV_TURNSTILE_SITE_KEY,
      theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'auto',
      callback: () => {
        const err = document.getElementById('auStepErr');
        if (err && /verification/i.test(err.textContent || '')) {
          err.textContent = '';
          err.style.display = 'none';
        }
      },
      'expired-callback': () => {
        const err = document.getElementById('auStepErr');
        if (err) { err.textContent = 'Verification expired. Please complete it again.'; err.style.display = 'block'; }
      },
      'error-callback': () => {
        const err = document.getElementById('auStepErr');
        if (err) { err.textContent = 'Verification could not load. Please refresh and try again.'; err.style.display = 'block'; }
      }
    });
  } catch (err) {
    const errEl = document.getElementById('auStepErr');
    if (errEl) { errEl.textContent = err.message || 'Could not load bot verification.'; errEl.style.display = 'block'; }
  }
}

async function cvVerifyTurnstileToken() {
  if (!window.turnstile || cvTurnstileWidgetId === null) {
    throw new Error('Please wait for the security check to load, then try again.');
  }
  const token = window.turnstile.getResponse(cvTurnstileWidgetId);
  if (!token) throw new Error('Please complete the Cloudflare security check first.');
  const response = await fetch('/api/verify-turnstile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token })
  });
  let result = {};
  try { result = await response.json(); } catch (_) {}
  if (!response.ok || result.success !== true) {
    try { window.turnstile.reset(cvTurnstileWidgetId); } catch (_) {}
    throw new Error(result.error || 'Security verification failed. Please try again.');
  }
  return true;
}

function openLanguagePickerModal(onDone) {
  openModal(`
    <div style="text-align:center;padding:8px 4px;">
      <div style="width:48px;height:48px;margin:0 auto 12px;border-radius:14px;background:linear-gradient(135deg,#2563EB,#7C3AED);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:950;font-size:19px;">CV</div>
      <h3 style="margin:0 0 6px;font-size:21px;">Welcome to CampusVault</h3>
      <p class="muted" style="margin:0 0 16px;font-size:13.5px;">Choose your language · Choisis ta langue · اختر لغتك</p>
      <div class="stack" style="gap:8px;">
        <button type="button" class="btn btn-surface" data-pick-lang="en" style="justify-content:center;padding:12px;font-size:14.5px;font-weight:850;">🇬🇧 English</button>
        <button type="button" class="btn btn-surface" data-pick-lang="fr" style="justify-content:center;padding:12px;font-size:14.5px;font-weight:850;">🇫🇷 Français</button>
        <button type="button" class="btn btn-surface" data-pick-lang="ar" style="justify-content:center;padding:12px;font-size:14.5px;font-weight:850;">🇩🇿 العربية</button>
      </div>
    </div>
  `);
  document.querySelectorAll('[data-pick-lang]').forEach(b => b.addEventListener('click', () => {
    state.lang = b.dataset.pickLang;
    state.langChosen = true;
    saveState();
    closeModal();
    renderAll();
    toast(t('lang_updated'));
    if (onDone) onDone();
  }));
}

function openCheckEmailLinkModal(email, name, handle, cb) {
  openModal(`
    <div style="text-align:center;padding:8px 4px;">
      <div style="font-size:44px;margin-bottom:8px;">📩</div>
      <h3 style="margin:0 0 8px;font-size:20px;">Check your Gmail!</h3>
      <p class="muted" style="margin:0 0 12px;font-size:13.5px;line-height:1.55;">
        We sent a verification link to<br><strong style="color:var(--ink);">${esc(email)}</strong>
      </p>
      <div class="card-flat" style="background:var(--accent-soft);font-size:12.5px;line-height:1.5;margin-bottom:14px;">
        Open your email and <strong>click the verification button/link</strong> — voilà, your account is verified and ready when you come back here!
        <div class="subtle" style="margin-top:6px;">Tip: check your <strong>Spam / Junk</strong> folder if you don’t see it in 1 minute.</div>
      </div>
      <div class="stack" style="gap:8px;">
        <button type="button" class="btn btn-accent" id="chkResendBtn">↻ Resend verification link</button>
        <button type="button" class="btn btn-surface btn-sm" id="chkGoInBtn">Back to Sign In</button>
      </div>
    </div>
  `);
  document.getElementById('chkGoInBtn').addEventListener('click', () => openAuthModal(cb, 'signin', false));
  document.getElementById('chkResendBtn').addEventListener('click', async () => {
    const btn = document.getElementById('chkResendBtn');
    btn.disabled = true; btn.textContent = 'Sending...';
    try {
      const { error } = await sb.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: window.location.origin + '/' }
      });
      if (error) throw error;
      toast('✓ New verification link sent to ' + email);
    } catch (err) {
      toast(err?.message || 'Could not resend link — wait a moment and try again.');
    }
    btn.disabled = false; btn.textContent = '↻ Resend verification link';
  });
}

/* CampusVault: auth.js */
/* CampusVault: auth.js */
function openVerifyEmailOtpModal(email, name, handle, cb) {
  openModal(`
    <div class="modal-head"><h3>✉️ Verify Your Gmail</h3><button class="icon-btn" id="clOtp">×</button></div>
    <div class="card-flat mb-12" style="background:var(--accent-soft);">
      <div class="sticker st-dark mb-6">Check Your Inbox</div>
      <p style="margin:0;font-size:13.5px;line-height:1.45;">We sent a <strong>6-digit verification code</strong> to <strong>${esc(email)}</strong>. Open your Gmail and enter the code below to activate <strong>${esc(handle)}</strong>.</p>
    </div>
    <form id="otpForm" class="stack">
      <input class="input" id="otpCodeInp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required placeholder="Enter 6-digit code" style="text-align:center;font-size:22px;font-weight:900;letter-spacing:6px;">
      <button class="btn btn-accent" type="submit" id="otpSubmitBtn">Verify &amp; Activate Account</button>
      <div class="flex items-center justify-between wrap gap-8">
        <button type="button" class="link-btn" id="otpResendBtn">↻ Resend code to Gmail</button>
        <button type="button" class="link-btn" id="otpBackSignIn">Back to Sign In</button>
      </div>
    </form>
    <p class="subtle mt-8" style="font-size:11.5px;margin-bottom:0;">Tip: Check Spam/Promotions if you don't see the email within 1 minute.</p>
  `);
  document.getElementById('clOtp').addEventListener('click', closeModal);
  document.getElementById('otpBackSignIn').addEventListener('click', () => openAuthModal(cb, 'signin', false));
  document.getElementById('otpResendBtn').addEventListener('click', async () => {
    try {
      if (!sb) throw new Error('Supabase not connected');
      const { error } = await sb.auth.resend({ type: 'signup', email });
      if (error) throw error;
      toast('New verification code sent to ' + email);
    } catch (err) {
      toast(err?.message || 'Could not resend code yet — wait a moment and try again.');
    }
  });
  document.getElementById('otpForm').addEventListener('submit', async e => {
    e.preventDefault();
    const token = document.getElementById('otpCodeInp').value.trim().replace(/\s+/g, '');
    if (token.length < 6) { toast('Enter the full 6-digit code from your Gmail'); return; }
    const btn = document.getElementById('otpSubmitBtn');
    btn.disabled = true; btn.textContent = 'Verifying...';
    try {
      if (!sb) throw new Error('Supabase not connected');
      const { data, error } = await sb.auth.verifyOtp({ email, token, type: 'signup' });
      if (error) throw error;
      if (data?.user) await cvSyncProfile(data.user);
      closeModal(); renderAll(); if (cb) cb();
      toast(`Email verified! Welcome, ${name}!`);
    } catch (err) {
      toast(err?.message || 'Invalid or expired code — check your Gmail and try again.');
      btn.disabled = false; btn.textContent = 'Verify & Activate Account';
    }
  });
}

function openAuthModal(cb, tab = 'signin', locked = false) {
  const isUp = tab === 'signup';
  const nowY = new Date().getFullYear();
  const minDob = `${nowY - 100}-01-01`;
  const maxDob = `${nowY - 15}-12-31`;
  openModal(`
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px;">
      <div style="display:flex;align-items:center;gap:11px;">
        <div style="width:42px;height:42px;border-radius:13px;background:linear-gradient(135deg,#2563EB,#7C3AED);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:950;font-size:17px;box-shadow:0 4px 12px rgba(37,99,235,0.28);">CV</div>
        <div>
          <h3 style="margin:0;font-size:20px;line-height:1.15;">${isUp ? 'Join CampusVault' : 'Welcome back'}</h3>
          <div class="subtle" style="font-size:12.5px;margin-top:2px;">Your L1 campus — PDFs, Feed, Chat &amp; XP</div>
        </div>
      </div>
      <button class="icon-btn" id="clAu" aria-label="Close">×</button>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:12px;background:var(--soft);border:1.5px solid var(--border-soft);margin-bottom:14px;">
      <button type="button" class="btn btn-sm ${!isUp ? 'btn-accent' : 'btn-surface'}" id="auTabIn" style="border:0;box-shadow:${!isUp ? '0 2px 6px rgba(0,0,0,0.12)' : 'none'};background:${!isUp ? 'var(--accent)' : 'transparent'};color:${!isUp ? '#fff' : 'var(--ink)'};">Sign In</button>
      <button type="button" class="btn btn-sm ${isUp ? 'btn-accent' : 'btn-surface'}" id="auTabUp" style="border:0;box-shadow:${isUp ? '0 2px 6px rgba(0,0,0,0.12)' : 'none'};background:${isUp ? 'var(--accent)' : 'transparent'};color:${isUp ? '#fff' : 'var(--ink)'};">Create Account</button>
    </div>

    <form id="authF" class="stack" style="gap:10px;">
      ${isUp ? `
        <div class="cv-stepper" id="auStepper" aria-label="Registration steps">
          <div class="cv-step active" data-step-ind="1"><span class="cv-step-dot">1</span><span class="cv-step-lbl">Account</span></div>
          <div class="cv-step-line"></div>
          <div class="cv-step" data-step-ind="2"><span class="cv-step-dot">2</span><span class="cv-step-lbl">Profile</span></div>
          <div class="cv-step-line"></div>
          <div class="cv-step" data-step-ind="3"><span class="cv-step-dot">3</span><span class="cv-step-lbl">Review</span></div>
        </div>
        <div class="cv-step-err subtle" id="auStepErr" role="alert" style="display:none;color:#DC2626;font-weight:800;font-size:12px;"></div>

        <div class="cv-step-pane active" data-step-pane="1">
          <div class="stack" style="gap:8px;">
            <input class="input" id="auName" required placeholder="Display name">
            <input class="input" id="auHandle" required placeholder="@username">
            <input class="input" id="auEmail" type="email" required placeholder="Email address">
            <input class="input" id="auPass" type="password" required placeholder="Password (min 6 chars)">
          </div>
          <button type="button" class="btn btn-accent mt-12" id="auNext1" style="width:100%;padding:10px;font-weight:900;">Next: Profile →</button>
        </div>

        <div class="cv-step-pane" data-step-pane="2">
          <div class="stack" style="gap:8px;">
            <label class="subtle" style="font-size:12px;font-weight:800;">Date of Birth (age 15–100)</label>
            <input class="input" id="auDob" type="date" required min="${minDob}" max="${maxDob}" title="Date of Birth (age 15–100)">
            <label class="subtle mt-4" style="font-size:12px;font-weight:800;">L1 Major</label>
            <select class="select" id="auMajor">
              <option value="">Choose later</option>
              ${Object.values(MAJORS).map(m => `<option value="${m.code}">${m.code} — ${esc(m.short || m.code)}</option>`).join('')}
            </select>
          </div>
          <div class="flex gap-8 mt-12">
            <button type="button" class="btn btn-surface" id="auBack2" style="flex:1;">← Back</button>
            <button type="button" class="btn btn-accent" id="auNext2" style="flex:2;font-weight:900;">Next: Review →</button>
          </div>
        </div>

        <div class="cv-step-pane" data-step-pane="3">
          <div class="card-flat" id="auReviewBox" style="background:var(--soft);font-size:13px;line-height:1.5;"></div>
          <div style="margin-top:12px;">
            <div class="subtle" style="font-size:12px;font-weight:800;margin-bottom:7px;">Security check</div>
            <div id="auTurnstile" aria-label="Cloudflare bot verification"></div>
          </div>
          <div class="flex gap-8 mt-12">
            <button type="button" class="btn btn-surface" id="auBack3" style="flex:1;">← Back</button>
            <button class="btn btn-accent" type="submit" style="flex:2;padding:11px;font-size:14px;font-weight:900;">Create Account ✓</button>
          </div>
        </div>
      ` : `
        <input class="input" id="auEmail" type="text" required placeholder="Email or @username">
        <input class="input" id="auPass" type="password" required placeholder="Password">
        <button class="btn btn-accent" type="submit" style="width:100%;padding:11px;font-size:14px;font-weight:900;">Sign In →</button>
      `}
    </form>

    <div style="text-align:center;margin-top:10px;">
      <button type="button" id="auGuestBtn" style="background:none;border:0;color:var(--muted);font-size:12.5px;font-weight:700;cursor:pointer;text-decoration:underline;">Browse as Guest without signing in</button>
    </div>
  `);
  document.getElementById('clAu').addEventListener('click', closeModal);
  document.getElementById('auGuestBtn').addEventListener('click', closeModal);
  document.getElementById('auTabIn').addEventListener('click', () => openAuthModal(cb, 'signin', locked));
  document.getElementById('auTabUp').addEventListener('click', () => openAuthModal(cb, 'signup', locked));
  if (isUp) {
    let curStep = 1;
    const errEl = document.getElementById('auStepErr');
    const showErr = msg => { if (!errEl) return; errEl.textContent = msg || ''; errEl.style.display = msg ? 'block' : 'none'; };
    const goStep = n => {
      curStep = n;
      showErr('');
      document.querySelectorAll('#auStepper .cv-step').forEach(s => {
        const sn = Number(s.dataset.stepInd);
        s.classList.toggle('active', sn === n);
        s.classList.toggle('done', sn < n);
        const dot = s.querySelector('.cv-step-dot');
        if (dot) dot.textContent = sn < n ? '✓' : String(sn);
      });
      document.querySelectorAll('[data-step-pane]').forEach(p => {
        p.classList.toggle('active', Number(p.dataset.stepPane) === n);
      });
      if (n === 3) {
        const nm = document.getElementById('auName')?.value.trim() || '—';
        const hd = '@' + (document.getElementById('auHandle')?.value.trim().replace(/^@+/, '') || '—');
        const em = document.getElementById('auEmail')?.value.trim() || '—';
        const db = document.getElementById('auDob')?.value || '—';
        const mjVal = document.getElementById('auMajor')?.value || 'Choose later';
        const box = document.getElementById('auReviewBox');
        if (box) box.innerHTML = `<strong>Ready to join CampusVault?</strong><div class="mt-4">Name: <strong>${esc(nm)}</strong> (${esc(hd)})</div><div>Email: <strong>${esc(em)}</strong></div><div>Birth date: <strong>${esc(db)}</strong> · Major: <strong>${esc(mjVal)}</strong></div>`;
        cvRenderTurnstile();
      }
    };
    document.getElementById('auNext1')?.addEventListener('click', () => {
      const nm = document.getElementById('auName')?.value.trim();
      const hd = (document.getElementById('auHandle')?.value || '').trim().replace(/^@+/, '');
      const em = document.getElementById('auEmail')?.value.trim();
      const pw = document.getElementById('auPass')?.value || '';
      if (!nm) return showErr('Please enter your display name.');
      if (hd.length < 3) return showErr('Username must be at least 3 characters.');
      if (!em || !em.includes('@')) return showErr('Please enter a valid email address.');
      if (pw.length < 6) return showErr('Password must be at least 6 characters.');
      goStep(2);
    });
    document.getElementById('auBack2')?.addEventListener('click', () => goStep(1));
    document.getElementById('auNext2')?.addEventListener('click', () => {
      const dobVal = (document.getElementById('auDob')?.value || '').trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dobVal)) return showErr('Please pick your date of birth.');
      goStep(3);
    });
    document.getElementById('auBack3')?.addEventListener('click', () => goStep(2));
  }
  document.getElementById('authF').addEventListener('submit', async e => {
    e.preventDefault();
    const rawLogin = document.getElementById('auEmail').value.trim();
    const password = document.getElementById('auPass').value;
    const nmEl = document.getElementById('auName');
    const hEl = document.getElementById('auHandle');
    const cleanHandle = hEl ? '@' + hEl.value.trim().replace(/^@+/, '').replace(/[^a-zA-Z0-9_.-]/g, '').toLowerCase() : '';
    const name = (nmEl && nmEl.value.trim()) || rawLogin.split('@')[0];
    const pickedMaj = document.getElementById('auMajor')?.value || '';
    let email = rawLogin;
    if (tab === 'signin' && window.__cvLockUntil && Date.now() < window.__cvLockUntil) {
      const waitS = Math.ceil((window.__cvLockUntil - Date.now()) / 1000);
      toast(`Please wait ${waitS}s before trying to sign in again.`, 'warning');
      return;
    }
    const submitBtn = e.target.querySelector('button[type="submit"]');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Connecting...'; }
    try {
      if (!sb) throw new Error('Supabase failed to load — check your internet connection.');
      if (tab === 'signup') {
        const rawNoAt = cleanHandle.replace(/^@+/, '');
        if (rawNoAt.length < 3) throw new Error('Choose a @username with at least 3 characters.');
        const dobVal = (document.getElementById('auDob')?.value || '').trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dobVal)) throw new Error('Please enter a valid date of birth.');
        const dobDate = new Date(dobVal + 'T00:00:00');
        if (isNaN(dobDate.getTime())) throw new Error('Please enter a real calendar date of birth.');
        const today = new Date();
        let age = today.getFullYear() - dobDate.getFullYear();
        const mDiff = today.getMonth() - dobDate.getMonth();
        if (mDiff < 0 || (mDiff === 0 && today.getDate() < dobDate.getDate())) age--;
        if (dobDate > today || age < 15 || age > 100) throw new Error('Age must be between 15 and 100.');
        try {
          const { data: existing, error: chkErr } = await sb.from('profiles').select('id, username').or(`username.ilike.${cleanHandle},username.ilike.${rawNoAt}`).limit(1);
          if (!chkErr && Array.isArray(existing) && existing.length > 0) throw new Error(`Username ${cleanHandle} is already taken!`);
        } catch (uErr) {
          if (uErr && String(uErr.message || '').includes('already taken')) throw uErr;
        }
        // Verify the Cloudflare token on the server before creating the Supabase account.
        if (submitBtn) submitBtn.textContent = 'Checking security...';
        await cvVerifyTurnstileToken();
        if (submitBtn) submitBtn.textContent = 'Creating account...';
        if (pickedMaj) { state.major = pickedMaj; state.majorChosen = true; }
        state.profile.handle = cleanHandle;
        state.profile.birthDate = dobVal;
        state.profile.lastEmail = email;
        const { data, error } = await sb.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin + '/',
            data: { display_name: name, username: cleanHandle, major: pickedMaj || '', birth_date: dobVal, referral_code: (new URLSearchParams(window.location.search).get('ref') || '').trim().replace(/^@/, '').toLowerCase() }
          }
        });
        if (error) throw error;
        if (!data.session) { openCheckEmailLinkModal(email, name, cleanHandle, cb); return; }
        await cvSyncProfile(data.user);
        toast(`Welcome to CampusVault, ${name}!`);
      } else {
        if (!rawLogin.includes('@') || rawLogin.startsWith('@')) {
          const look = '@' + rawLogin.replace(/^@+/, '').toLowerCase();
          if (state.profile?.handle?.toLowerCase() === look && state.profile?.lastEmail) email = state.profile.lastEmail;
          else throw new Error('Enter your email once on this device to sign in by @username.');
        }
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (!error && state.profile) state.profile.lastEmail = email;
        if (error) throw error;
        await cvSyncProfile(data.user);
        toast(`Welcome back, ${state.user?.name || name}!`);
      }
      closeModal(); renderAll(); if (cb) cb();
    } catch (err) {
      if (tab === 'signin') {
        window.__cvFailCount = (window.__cvFailCount || 0) + 1;
        if (window.__cvFailCount >= 5) {
          window.__cvLockUntil = Date.now() + 30000;
          toast('Too many failed attempts. Please wait 30 seconds before trying again.', 'error');
        } else {
          toast('Invalid email or password. Please try again.', 'error');
        }
      } else {
        toast(err?.message || 'Could not create account — please check your details.', 'error');
      }
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = isUp ? 'Create Account ✓' : 'Sign In →'; }
      if (tab === 'signup' && window.turnstile && cvTurnstileWidgetId !== null) {
        try { window.turnstile.reset(cvTurnstileWidgetId); } catch (_) {}
      }
    }
  });
}
