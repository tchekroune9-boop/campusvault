/* CampusVault: support.js */
/* CampusVault: support.js */
function renderSupport() {
  const list = state.tickets.filter(t => {
    if (state.ticketTab === 'open') return t.status !== 'Resolved';
    if (state.ticketTab === 'resolved') return t.status === 'Resolved';
    return true;
  });
  const active = list.find(t => t.id === state.activeTicket) || list[0] || null;
  const el = document.getElementById('view-support');
  el.innerHTML = `
    <div class="sec-head">
      <div><h2>Support & Admin Chat</h2><div class="subtle">Average admin reply time: ~8 mins</div></div>
      <span class="sticker st-green">● Admins Online</span>
    </div>
    <div class="support-shell">
      <div class="stack">
        <div class="card">
          <div class="pill-row mb-12">
            <button class="chip ${state.ticketTab==='all'?'active':''}" data-ttab="all">All (${state.tickets.length})</button>
            <button class="chip ${state.ticketTab==='open'?'active':''}" data-ttab="open">Open (${state.tickets.filter(x=>x.status!=='Resolved').length})</button>
            <button class="chip ${state.ticketTab==='resolved'?'active':''}" data-ttab="resolved">Resolved (${state.tickets.filter(x=>x.status==='Resolved').length})</button>
          </div>
          <div class="stack" style="gap:8px;">
            ${list.map(t => `<button class="ticket-card ${active && active.id===t.id ? 'active' : ''}" data-pick-tck="${t.id}">
              <div class="flex items-center justify-between gap-6 mb-8">
                <span class="subtle" style="font-weight:800;color:var(--accent);">#${esc(t.id)}</span>
                <span class="sticker ${t.status==='Resolved'?'st-green':t.status==='In Progress'?'st-amber':'st-soft'}">${esc(t.status)}</span>
              </div>
              <div style="font-weight:800;font-size:13.5px;">${esc(t.subject)}</div>
              <div class="subtle mt-8">${esc(t.cat)} · ${esc(t.updated)}</div>
            </button>`).join('') || '<div class="subtle">No tickets in this tab.</div>'}
          </div>
        </div>

        <form class="card stack" id="newTicketForm">
          <strong style="font-size:15px;">Create a Support Ticket</strong>
          <div class="grid-2">
            <div><label class="field-label">Category</label><select class="select" id="tkCat"><option>Vault & Files</option><option>Account</option><option>Moderation</option><option>Bug Report</option></select></div>
            <div><label class="field-label">Priority</label><select class="select" id="tkPrio"><option>Normal</option><option>High</option><option>Low</option></select></div>
          </div>
          <div><label class="field-label">Subject</label><input class="input" id="tkSubj" required placeholder="e.g. Broken link in Analyse 1 chapter 4..."></div>
          <div><label class="field-label">Details</label><textarea class="textarea" id="tkBody" required placeholder="Describe what happened so our admin can fix it fast..."></textarea></div>
          <button class="btn btn-accent" type="submit">Submit Ticket</button>
        </form>
        <div class="card stack" style="gap:8px;padding:14px;">
          <strong style="font-size:14px;">Social Media &amp; Direct Moderator Email</strong>
          <div class="subtle">Need help fast or want to follow campus updates?</div>
          <div class="flex gap-8 wrap">
            <a class="btn btn-surface btn-sm" href="${esc((state.siteSocials||{}).instagram || 'https://www.instagram.com/campusvault_dz?lqvp=MTl4YTFuZ2xxZTdlOA%3D%3D')}" target="_blank" rel="noopener">📸 Instagram</a>
            <a class="btn btn-surface btn-sm" href="${esc((state.siteSocials||{}).twitter || 'https://x.com/')}" target="_blank" rel="noopener">𝕏 X / Twitter</a>
            <a class="btn btn-surface btn-sm" href="${esc((state.siteSocials||{}).youtube || 'https://youtube.com/')}" target="_blank" rel="noopener">▶️ YouTube</a>
            <a class="btn btn-accent btn-sm" href="mailto:${esc((state.siteSocials||{}).gmail || 'moderator@campusvault.app')}">✉️ Email Moderator</a>
          </div>
        </div>
      </div>

      <div class="dm-chat card" style="padding:0;overflow:hidden;min-height:540px;">
        ${active ? `
          <div style="padding:12px 16px;border-bottom:1.5px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <div class="flex items-center gap-10">
              <span class="avatar" style="background:#1A1816;">A</span>
              <div>
                <div class="flex items-center gap-6 wrap"><strong>CampusVault Support</strong><span class="sticker st-blue">Campus Admin</span><span class="subtle">#${esc(active.id)}</span></div>
                <div class="subtle">Active now · ${esc(active.subject)}</div>
              </div>
            </div>
            <button class="btn btn-surface btn-sm" id="btnMarkResolved">${active.status==='Resolved'?'Reopen':'✓ Mark Resolved'}</button>
          </div>
          <div class="dm-msgs" style="max-height:390px;">
            ${active.msgs.map(m => `<div class="bubble-wrap ${m.from==='me'?'me':'them'}">
              <div class="bubble ${m.from==='me'?'me':'them'}">${esc(m.text)}</div>
              <span class="subtle">${m.from==='admin'?'CampusVault Support · ':''}${esc(m.time)}</span>
            </div>`).join('')}
          </div>
          <div style="padding:8px 12px 0;display:flex;gap:6px;flex-wrap:wrap;">
            <button class="act-pill" data-qk="Thanks, it works now!">Thanks, it works now!</button>
            <button class="act-pill" data-qk="Still seeing an error">Still seeing an error</button>
            <button class="act-pill" data-qk="Can you check TD4 too?">Can you check TD4 too?</button>
          </div>
          <form class="dm-compose" id="tkReplyForm" style="border-top:none;">
            <div class="flex gap-8">
              <input class="input" id="tkReplyInp" placeholder="Message CampusVault Support about #${esc(active.id)}...">
              <button class="btn btn-accent btn-sm" type="submit">Send</button>
            </div>
          </form>
        ` : `<div class="subtle" style="padding:40px;text-align:center;">Select or create a ticket</div>`}
      </div>
    </div>
  `;
  el.querySelectorAll('[data-ttab]').forEach(b => b.addEventListener('click', () => { state.ticketTab = b.dataset.ttab; saveState(); renderSupport(); }));
  el.querySelectorAll('[data-pick-tck]').forEach(b => b.addEventListener('click', () => { state.activeTicket = b.dataset.pickTck; saveState(); renderSupport(); }));
  document.getElementById('newTicketForm').addEventListener('submit', e => {
    e.preventDefault();
    const id = 'TCK-' + Math.floor(210 + Math.random() * 700);
    state.tickets.unshift({ id, cat: document.getElementById('tkCat').value, prio: document.getElementById('tkPrio').value, status: 'Open', subject: document.getElementById('tkSubj').value.trim(), updated: 'Just now', msgs: [{ from: 'me', text: document.getElementById('tkBody').value.trim(), time: 'Now' }] });
    state.activeTicket = id; state.ticketTab = 'all'; saveState(); renderSupport(); toast('Ticket #' + id + ' submitted!');
  });
  if (active) {
    document.getElementById('btnMarkResolved').addEventListener('click', () => { active.status = active.status === 'Resolved' ? 'Open' : 'Resolved'; active.updated = 'Updated just now'; saveState(); renderSupport(); toast('Ticket updated'); });
    el.querySelectorAll('[data-qk]').forEach(b => b.addEventListener('click', () => {
      active.msgs.push({ from: 'me', text: b.dataset.qk, time: 'Now' }); saveState(); renderSupport();
    }));
    document.getElementById('tkReplyForm').addEventListener('submit', e => {
      e.preventDefault();
      const v = document.getElementById('tkReplyInp').value.trim(); if (!v) return;
      active.msgs.push({ from: 'me', text: v, time: 'Now' });
      saveState(); renderSupport();
    });
  }
}
