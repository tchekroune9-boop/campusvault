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
        <div class="grid-2" style="gap:8px;">
          <input class="input" id="auName" required placeholder="Display name">
          <input class="input" id="auHandle" required placeholder="@username">
        </div>
        <div class="grid-2" style="gap:8px;">
          <input class="input" id="auDob" type="date" required min="${minDob}" max="${maxDob}" title="Date of Birth (age 15–100)">
          <select class="select" id="auMajor">
            <option value="">Major (later)</option>
            ${Object.values(MAJORS).map(m => `<option value="${m.code}">${m.code}</option>`).join('')}
          </select>
        </div>
      ` : ''}
      <input class="input" id="auEmail" type="${isUp ? 'email' : 'text'}" required placeholder="${isUp ? 'Email address' : 'Email or @username'}">
      <input class="input" id="auPass" type="password" required placeholder="Password">

      <button class="btn btn-accent" type="submit" style="width:100%;padding:11px;font-size:14px;font-weight:900;">
        ${isUp ? 'Create Account →' : 'Sign In →'}
      </button>
    </form>

    <div style="text-align:center;margin-top:10px;">
      <button type="button" id="auGuestBtn" style="background:none;border:0;color:var(--muted);font-size:12.5px;font-weight:700;cursor:pointer;text-decoration:underline;">Browse as Guest without signing in</button>
    </div>
  `);
  document.getElementById('clAu').addEventListener('click', closeModal);
  document.getElementById('auGuestBtn').addEventListener('click', closeModal);
  document.getElementById('auTabIn').addEventListener('click', () => openAuthModal(cb, 'signin', locked));
  document.getElementById('auTabUp').addEventListener('click', () => openAuthModal(cb, 'signup', locked));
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
      toast(err?.message || 'Could not sign in — check your email and password.');
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = isUp ? 'Create Account →' : 'Sign In →'; }
    }
  });
}
