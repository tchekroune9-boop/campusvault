/* CampusVault: modals.js */
/* CampusVault: modals.js */
let _modalLocked = false;
function openModal(html, locked = false) { _modalLocked = !!locked; document.getElementById('modalContent').innerHTML = html; document.getElementById('modalBackdrop').classList.add('open'); }
function closeModal() {
  _modalLocked = false;
  const mb = document.getElementById('modalBackdrop');
  if (!mb || !mb.classList.contains('open')) return;
  mb.classList.add('is-closing');
  setTimeout(() => { mb.classList.remove('open', 'is-closing'); }, 180);
}
document.getElementById('modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop' && !_modalLocked) closeModal(); });
document.getElementById('modalContent').addEventListener('click', e => { if (e.target.id === 'clFol') closeModal(); });
function openDrawer(html) { document.getElementById('drawerContent').innerHTML = html; document.getElementById('drawerBackdrop').classList.add('open'); }
function closeDrawer() {
  const db = document.getElementById('drawerBackdrop');
  if (!db || !db.classList.contains('open')) return;
  db.classList.add('is-closing');
  setTimeout(() => { db.classList.remove('open', 'is-closing'); }, 180);
}
document.getElementById('drawerBackdrop').addEventListener('click', e => { if (e.target.id === 'drawerBackdrop') closeDrawer(); });

function openFounderCommandPrompt() {
  const role = state.user?.role;
  if (role !== 'founder' && role !== 'admin') return;
  const isFounder = role === 'founder';
  openModal(`<div class="modal-head"><h3>${isFounder ? '👑 Founder Command Prompt' : '🛡️ Admin Command Prompt'}</h3><button class="icon-btn" id="clCmd">×</button></div>
    <div class="subtle mb-8">Shortcut: <code>Ctrl+Shift+Z</code> · Hidden from regular students</div>
    <form id="cmdF" class="flex gap-8">
      <input class="input" id="cmdInp" autofocus placeholder="/announce Exam tomorrow at 9AM · /help">
      <button class="btn btn-dark btn-sm" type="submit">Run</button>
    </form>
    <div class="card-flat mt-12 stack" id="cmdOut" style="gap:5px;font-family:monospace;font-size:12px;background:#1A1816;color:#FAF7F0;">
      <div><strong>Commands available for ${role.toUpperCase()}:</strong></div>
      <div>/announce &lt;text&gt; — Pin campus announcement banner</div>
      <div>/clear-announce — Remove pinned announcement</div>
      <div>/mute &lt;name&gt; — Timeout user for 24h</div>
      <div>/panel — Jump straight to ${isFounder ? 'Founder' : 'Admin'} Panel</div>
      ${isFounder ? `<div>/promote &lt;name&gt; — Give Admin role to a student</div><div>/demote &lt;name&gt; — Remove Admin role</div><div>/ban &lt;name&gt; — Permanently ban user</div><div>/unban &lt;name&gt; — Unban user</div><div>/logs — View Audit Log</div>` : ''}
    </div>`);
  document.getElementById('clCmd').addEventListener('click', closeModal);
  document.getElementById('cmdF').addEventListener('submit', e => {
    e.preventDefault();
    const raw = document.getElementById('cmdInp').value.trim();
    const out = document.getElementById('cmdOut');
    if (!raw) return;
    const [cmd, ...rest] = raw.split(/\s+/);
    const arg = rest.join(' ').trim();
    const logA = act => { state.auditLog.unshift({ time: 'Just now', actor: isFounder ? 'Founder' : state.user.name, action: act }); saveState(); };
    let msg = '';
    if (cmd === '/announce' && arg) { state.globalAnnouncement = arg; logA('CMD /announce: ' + arg); renderAll(); msg = '✓ Announcement pinned to Feed!'; }
    else if (cmd === '/broadcast' && arg) { if (!isFounder) msg = '⛔ Founder-only command.'; else { logA('CMD /broadcast: ' + arg); closeModal(); openBroadcastPopup(arg); return; } }
    else if (cmd === '/clear-announce') { state.globalAnnouncement = ''; logA('CMD /clear-announce'); renderAll(); msg = '✓ Announcement cleared.'; }
    else if (cmd === '/mute' && arg) { if (!state.mutedUsers.includes(arg)) state.mutedUsers.push(arg); logA('CMD /mute: ' + arg); msg = `✓ Muted ${arg} for 24h.`; }
    else if (cmd === '/panel') { state.settingsTab = isFounder ? 'founder' : 'admin'; closeModal(); nav('settings'); return; }
    else if (cmd === '/studio') { if (!isFounder) msg = '⛔ Founder-only command.'; else { closeModal(); nav('founder'); return; } }
    else if (cmd === '/promote' && arg) { if (!isFounder) msg = '⛔ Founder-only command.'; else { if (!state.promotedAdmins.includes(arg)) state.promotedAdmins.push(arg); logA('CMD /promote: ' + arg); msg = `✓ Promoted ${arg} to Admin!`; } }
    else if (cmd === '/demote' && arg) { if (!isFounder) msg = '⛔ Founder-only command.'; else { state.promotedAdmins = state.promotedAdmins.filter(x => x !== arg); logA('CMD /demote: ' + arg); msg = `✓ Removed Admin from ${arg}.`; } }
    else if (cmd === '/ban' && arg) { if (!isFounder) msg = '⛔ Founder-only command.'; else { if (!state.bannedUsers.includes(arg)) state.bannedUsers.push(arg); if (!Array.isArray(state.banDetails)) state.banDetails = []; state.banDetails.unshift({ user: arg, reason: 'Command prompt /ban', date: 'Just now', by: 'Founder' }); logA('CMD /ban: ' + arg); msg = `✓ Permanently banned ${arg}.`; } }
    else if (cmd === '/unban' && arg) { if (!isFounder) msg = '⛔ Founder-only command.'; else { state.bannedUsers = state.bannedUsers.filter(x => x !== arg); logA('CMD /unban: ' + arg); msg = `✓ Unbanned ${arg}.`; } }
    else if (cmd === '/logs') { if (!isFounder) msg = '⛔ Founder-only command.'; else { msg = (state.auditLog||[]).slice(0,5).map(l => `[${l.time}] ${l.actor}: ${l.action}`).join(' | '); } }
    else { msg = 'Type /help or use /announce, /mute, /panel' + (isFounder ? ', /promote, /demote, /ban, /unban, /logs' : ''); }
    const line = document.createElement('div'); line.style.color = msg.startsWith('⛔') ? '#FB7185' : '#4ADE80'; line.textContent = '> ' + raw + '  →  ' + msg;
    out.prepend(line);
    document.getElementById('cmdInp').value = '';
  });
}

function closeStudioPage() {
  const el = document.getElementById('cvStudioFs');
  if (el) el.remove();
  document.body.style.overflow = '';
}
function openStudioPage(html) {
  closeModal();
  closeStudioPage();
  const wrap = document.createElement('div');
  wrap.id = 'cvStudioFs';
  wrap.className = 'cv-studio-fs';
  wrap.innerHTML = html;
  document.body.appendChild(wrap);
  document.body.style.overflow = 'hidden';
}
