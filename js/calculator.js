/* CampusVault: calculator.js */
/* CampusVault: calculator.js (Harder XP Economy + Leaderboard & Unlimited Perks Shop) */
const XP_SHOP_ITEMS = [
  { id: 'xp_title_slot', icon: '🏷️', name: 'Custom Profile Title', cost: 50, desc: 'Unlock a custom flair label shown under your name.', type: 'Badge', unlimited: false },
  { id: 'xp_post_highlight', icon: '📣', name: 'Highlight Post Token', cost: 60, desc: 'Highlight 1 post at the top of Feed for 24h. Unlimited stock!', type: 'Token (Unlimited)', unlimited: true },
  { id: 'xp_booster', icon: '⚡', name: '+25% XP Booster', cost: 100, desc: 'Permanently boosts earned XP per post (stacks up to +100%).', type: 'Boost (Stackable)', unlimited: true },
  { id: 'xp_streak_freeze', icon: '🛡️', name: 'Streak Freeze Shield', cost: 120, desc: 'Protects your study streak for 1 missed day. Buy anytime!', type: 'Shield (Unlimited)', unlimited: true },
  { id: 'xp_badge_scholar', icon: '🎓', name: 'Gold Scholar Badge', cost: 250, desc: 'Permanent Golden Scholar badge beside your name.', type: 'Badge', unlimited: false },
  { id: 'xp_frame_glow', icon: '✨', name: 'Midnight Glow Frame', cost: 300, desc: 'Animated glowing ring around your avatar.', type: 'Frame', unlimited: false },
  { id: 'xp_theme_cyber', icon: '💠', name: 'Unlock Cyber Theme', cost: 450, desc: 'Permanently unlock the Cyber profile theme.', type: 'Theme', themeId: 'cyber', unlimited: false },
  { id: 'xp_theme_royal', icon: '👑', name: 'Unlock Royal Theme', cost: 650, desc: 'Permanently unlock the Royal Gold profile theme.', type: 'Theme', themeId: 'royal', unlimited: false },
  { id: 'xp_badge_legend', icon: '🔥', name: 'Campus Legend Badge', cost: 1000, desc: 'Ultra-rare badge for top dedicated CampusVault grinders.', type: 'Rare Badge', unlimited: false }
];
let _shopTab = 'leaders';

function getXpBalance() {
  return Math.max(0, Number(state.myScore || 0));
}

function renderCalc() {
  if (!Array.isArray(state.ownedShopItems)) state.ownedShopItems = [];
  if (!state.shopCounts || typeof state.shopCounts !== 'object') state.shopCounts = {};
  const xp = getXpBalance();
  const todayStr = new Date().toISOString().slice(0, 10);
  const claimedToday = state.lastDailyXp === todayStr;

  // Harder leaderboard scoring: Posts +3 XP, Q&A +5 XP, Like +1 XP
  const map = new Map();
  const addPerson = (name, major, role, score) => {
    if (!name || name === 'Anonymous Student') return;
    const key = name.toLowerCase();
    const cur = map.get(key) || { name, major: major || state.major, role: role || 'student', xp: 0 };
    cur.xp = Math.max(cur.xp, score || 0);
    if (role && role !== 'student') cur.role = role;
    map.set(key, cur);
  };
  if (state.user) {
    addPerson(state.user.name, state.user.major || state.major, state.user.role || 'student', xp);
  }
  if (typeof PEER_PROFILES === 'object' && PEER_PROFILES) {
    Object.values(PEER_PROFILES).forEach(pr => {
      if (!pr || !pr.name) return;
      addPerson(pr.name, pr.major || 'ST', pr.role || 'student', 0);
    });
  }
  (state.posts || []).forEach(p => {
    const k = (p.author || '').toLowerCase();
    if (!k || p.anon) return;
    const baseXp = (map.get(k)?.xp || 0);
    const likes = p.reactions ? Object.values(p.reactions).reduce((a, b) => a + (Number(b) || 0), 0) : Number(p.likes || 0);
    addPerson(p.author, p.major, p.authorRole || 'student', baseXp + 3 + likes);
  });
  (state.qa || []).forEach(q => {
    const k = (q.author || '').toLowerCase();
    if (!k) return;
    const baseXp = (map.get(k)?.xp || 0);
    addPerson(q.author, q.major, 'student', baseXp + 5);
  });
  const leaders = Array.from(map.values()).sort((a, b) => b.xp - a.xp).slice(0, 12);

  const el = document.getElementById('view-calc');
  el.innerHTML = `
    <div class="sec-head">
      <div>
        <h2>🏆 Leaderboard &amp; XP Shop</h2>
        <div class="subtle">Balanced Activity XP (no idle points!): <strong>+5</strong> daily · <strong>+3</strong> post · <strong>+5</strong> Q&amp;A / Study Room · <strong>+1</strong> chat / save / react</div>
      </div>
      <div class="flex items-center gap-8 wrap">
        <span class="sticker" style="background:linear-gradient(135deg,#F59E0B,#D97706);color:#1A1305;font-size:13px;padding:6px 12px;">⚡ ${xp} XP</span>
        <button type="button" class="btn btn-surface btn-sm" id="btnClaimDailyXp" ${claimedToday ? 'disabled' : ''}>${claimedToday ? '✓ Daily Claimed' : '+5 Daily XP'}</button>
      </div>
    </div>

    <div class="pill-row mb-12">
      <button type="button" class="chip ${_shopTab === 'leaders' ? 'active' : ''}" data-shoptab="leaders">🏆 Top Leaders (${leaders.length})</button>
      <button type="button" class="chip ${_shopTab === 'shop' ? 'active' : ''}" data-shoptab="shop">🛍️ XP Shop (${XP_SHOP_ITEMS.length})</button>
      <button type="button" class="chip ${_shopTab === 'owned' ? 'active' : ''}" data-shoptab="owned">🎒 Owned (${state.ownedShopItems.length})</button>
    </div>

    ${_shopTab === 'leaders' ? `
      <div class="card">
        <div class="flex items-center justify-between mb-12">
          <strong style="font-size:15px;">Top Students on CampusVault</strong>
          <span class="subtle">Grind real value to earn #1</span>
        </div>
        ${leaders.length ? `
          <div class="stack" style="gap:8px;">
            ${leaders.map((p, idx) => {
              const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '#' + (idx + 1);
              const rBadge = p.role === 'founder' ? ' 👑' : p.role === 'admin' ? ' 🛡️' : '';
              const isMe = state.user && p.name.toLowerCase() === state.user.name.toLowerCase();
              return `<div class="vault-row" style="${isMe ? 'border-color:var(--accent);background:var(--accent-soft);' : ''}">
                <div class="vault-row-left">
                  <span style="width:28px;text-align:center;font-weight:900;font-size:15px;">${medal}</span>
                  <span class="avatar" style="background:${mj(p.major).color}">${esc(p.name.slice(0,2).toUpperCase())}</span>
                  <div>
                    <strong>${esc(p.name)}${rBadge}${isMe ? ' <span class="sticker st-soft" style="font-size:10px;">You</span>' : ''}</strong>
                    <div class="subtle">${esc(p.major)} · ${esc(p.role)}</div>
                  </div>
                </div>
                <span class="sticker st-amber">${p.xp} XP</span>
              </div>`;
            }).join('')}
          </div>
        ` : `<div class="card-flat muted">No ranked students yet — claim your +5 daily XP or post on the Feed!</div>`}
      </div>
    ` : _shopTab === 'shop' ? `
      <div class="grid-2" style="gap:12px;">
        ${XP_SHOP_ITEMS.map(item => {
          const ownedCount = Number(state.shopCounts[item.id] || (state.ownedShopItems.includes(item.id) ? 1 : 0));
          const lockedOwned = !item.unlimited && ownedCount > 0;
          const canAfford = xp >= item.cost;
          return `<div class="card stack" style="gap:8px;">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-8">
                <span style="font-size:24px;">${item.icon}</span>
                <div>
                  <strong style="font-size:14.5px;">${esc(item.name)}${ownedCount > 0 && item.unlimited ? ` <span class="sticker st-green" style="font-size:10px;">×${ownedCount}</span>` : ''}</strong>
                  <div class="subtle">${esc(item.type)}</div>
                </div>
              </div>
              <span class="sticker ${canAfford || lockedOwned ? 'st-amber' : 'st-soft'}">${item.cost} XP</span>
            </div>
            <div class="muted" style="font-size:12.5px;line-height:1.45;">${esc(item.desc)}</div>
            <button type="button" class="btn ${lockedOwned ? 'btn-surface' : canAfford ? 'btn-accent' : 'btn-surface'} btn-sm" data-buy-item="${item.id}" ${lockedOwned ? 'disabled' : ''}>
              ${lockedOwned ? '✓ Owned' : canAfford ? (item.unlimited ? 'Buy Another (' + item.cost + ' XP)' : 'Exchange ' + item.cost + ' XP') : 'Need ' + (item.cost - xp) + ' more XP'}
            </button>
          </div>`;
        }).join('')}
      </div>
    ` : `
      <div class="card">
        <strong style="font-size:15px;">Your Unlocked XP Items &amp; Tokens</strong>
        <div class="stack mt-12" style="gap:8px;">
          ${state.ownedShopItems.length ? state.ownedShopItems.map(id => {
            const it = XP_SHOP_ITEMS.find(x => x.id === id);
            if (!it) return '';
            const cnt = Number(state.shopCounts[id] || 1);
            return `<div class="vault-row">
              <div class="vault-row-left"><span style="font-size:22px;">${it.icon}</span><div><strong>${esc(it.name)}${cnt > 1 ? ` ×${cnt}` : ''}</strong><div class="subtle">${esc(it.desc)}</div></div></div>
              <span class="sticker st-green">Active</span>
            </div>`;
          }).join('') : `<div class="card-flat muted">Nothing redeemed yet. Earn XP and visit the XP Shop tab!</div>`}
        </div>
      </div>
    `}
  `;

  const claimBtn = document.getElementById('btnClaimDailyXp');
  if (claimBtn) claimBtn.addEventListener('click', () => {
    if (claimedToday) return;
    const newBal = getXpBalance() + 5;
    state.myScore = newBal;
    state.lastDailyXp = todayStr;
    saveState();
    openModal(`<div class="modal-head"><h3>🎉 Daily Reward Claimed!</h3><button class="icon-btn" id="clDx">×</button></div>
      <div style="text-align:center;padding:18px 10px;">
        <div style="font-size:48px;line-height:1;">⚡</div>
        <div style="font-size:32px;font-weight:900;color:#D97706;margin:8px 0 4px;">+5 Daily XP</div>
        <p class="muted" style="margin:0 0 14px;">New balance: <strong>${newBal} XP</strong> · Streak: <strong>🔥 ${state.streak || 1} day(s)</strong></p>
        <div class="card-flat subtle" style="font-size:12px;margin-bottom:14px;text-align:left;">
          <strong>Climb the Leaderboard by being active (not idle!):</strong><br>
          • Post on Feed: <strong>+3 XP</strong> · Q&amp;A answer: <strong>+5 XP</strong><br>
          • Study Room / Whiteboard: <strong>+5 XP</strong> · Chat / React / Save PDF: <strong>+1 XP</strong>
        </div>
        <button type="button" class="btn btn-accent" id="okDx" style="width:100%;">Awesome, Let's Go! →</button>
      </div>`);
    document.getElementById('clDx').addEventListener('click', closeModal);
    document.getElementById('okDx').addEventListener('click', closeModal);
    renderCalc();
  });

  el.querySelectorAll('[data-shoptab]').forEach(b => b.addEventListener('click', () => {
    _shopTab = b.dataset.shoptab;
    renderCalc();
  }));

  el.querySelectorAll('[data-buy-item]').forEach(b => b.addEventListener('click', () => {
    const it = XP_SHOP_ITEMS.find(x => x.id === b.dataset.buyItem);
    if (!it) return;
    if (!it.unlimited && state.ownedShopItems.includes(it.id)) return;
    if (getXpBalance() < it.cost) {
      toast(`Need ${it.cost - getXpBalance()} more XP — keep grinding!`);
      return;
    }
    state.myScore = getXpBalance() - it.cost;
    if (!state.ownedShopItems.includes(it.id)) state.ownedShopItems.push(it.id);
    state.shopCounts[it.id] = Number(state.shopCounts[it.id] || 0) + 1;
    if (it.themeId && state.profile) {
      if (!Array.isArray(state.profile.unlockedThemes)) state.profile.unlockedThemes = ['classic'];
      if (!state.profile.unlockedThemes.includes(it.themeId)) state.profile.unlockedThemes.push(it.themeId);
    }
    saveState();
    toast(`🛍️ Redeemed ${it.name}!${it.unlimited ? ' (×' + state.shopCounts[it.id] + ')' : ''}`);
    renderCalc();
  }));
}


// Balanced Activity XP (real actions only, capped daily per category so active users can overtake #1)
function cvAwardActivityXp(kind, amount, label) {
  if (!state.user?.name) return;
  const today = new Date().toISOString().slice(0, 10);
  if (!state.xpDailyLog || state.xpDailyLog.date !== today) {
    state.xpDailyLog = { date: today, chat: 0, react: 0, save: 0, repost: 0, study: 0, post: 0 };
  }
  const caps = { chat: 10, react: 10, save: 8, repost: 6, study: 15, post: 15 };
  const cap = caps[kind] || 10;
  const used = Number(state.xpDailyLog[kind] || 0);
  if (used >= cap) return;
  const add = Math.min(Number(amount) || 1, cap - used);
  state.xpDailyLog[kind] = used + add;
  state.myScore = (Number(state.myScore) || 0) + add;
  saveState();
  if (label && typeof toast === 'function') toast(`⚡ +${add} XP · ${label}`);
}
