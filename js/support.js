/* CampusVault: support.js (Online Support Tickets + Admin Join & Live Chat) */
function _isStaffUser() {
  const r = state.user?.role;
  return r === 'founder' || r === 'admin' || r === 'moderator';
}

function renderSupport() {
  const staff = _isStaffUser();
  const me = (state.user?.name || '').trim().toLowerCase();
  const allTickets = Array.isArray(state.tickets) ? state.tickets : [];
  // Students see their own tickets; Founder/Admin/Mods see ALL open student tickets!
  const visible = staff
    ? allTickets
    : allTickets.filter(t => !t.ownerName || t.ownerName.trim().toLowerCase() === me || t.ownerId === state.user?.id);

  const list = visible.filter(t => {
    if (state.ticketTab === 'open') return t.status !== 'Resolved';
    if (state.ticketTab === 'resolved') return t.status === 'Resolved';
    return true;
  });
  const active = list.find(t => t.id === state.activeTicket) || list[0] || null;
  const el = document.getElementById('view-support');
  el.innerHTML = `
    <div class="sec-head">
      <div>
        <h2>🎫 Support &amp; Admin Tickets</h2>
        <div class="subtle">${staff ? 'Admin view — claim any open ticket to chat live with the student.' : 'Open a ticket and talk directly with an admin when they join.'}</div>
      </div>
      <div class="flex gap-8 items-center">
        <button class="btn btn-accent btn-sm" id="btnQuickOpenTicket">+ Open Ticket</button>
        <span class="sticker st-green">● ${staff ? 'Admin Queue Live' : 'Support Online'}</span>
      </div>
    </div>

    <div class="support-shell">
      <div class="stack">
        <div class="card">
          <div class="pill-row mb-12">
            <button class="chip ${state.ticketTab==='all'?'active':''}" data-ttab="all">All (${visible.length})</button>
            <button class="chip ${state.ticketTab==='open'?'active':''}" data-ttab="open">Open (${visible.filter(x=>x.status!=='Resolved').length})</button>
            <button class="chip ${state.ticketTab==='resolved'?'active':''}" data-ttab="resolved">Resolved (${visible.filter(x=>x.status==='Resolved').length})</button>
          </div>
          <div class="stack" style="gap:8px;">
            ${list.map(t => `<button class="ticket-card ${active && active.id===t.id ? 'active' : ''}" data-pick-tck="${esc(t.id)}">
              <div class="flex items-center justify-between gap-6 mb-8">
                <span class="subtle" style="font-weight:800;color:var(--accent);">#${esc(t.id)}</span>
                <span class="sticker ${t.status==='Resolved'?'st-green':t.status==='In Progress'?'st-amber':'st-soft'}">${esc(t.status)}</span>
              </div>
              <div style="font-weight:800;font-size:13.5px;">${esc(t.subject)}</div>
              <div class="subtle mt-8">${esc(t.ownerName || 'Student')} · ${esc(t.cat)} · ${esc(t.updated || 'Now')}</div>
            </button>`).join('') || '<div class="subtle">No tickets yet — click <strong>+ Open Ticket</strong> to contact an admin.</div>'}
          </div>
        </div>

        <form class="card stack" id="newTicketForm">
          <strong style="font-size:15px;">Open a New Ticket</strong>
          <div class="grid-2">
            <div><label class="field-label">Category</label><select class="select" id="tkCat"><option>Bug Report</option><option>Account</option><option>Vault &amp; Files</option><option>Moderation</option><option>Other</option></select></div>
            <div><label class="field-label">Priority</label><select class="select" id="tkPrio"><option>Normal</option><option>High</option><option>Low</option></select></div>
          </div>
          <div><label class="field-label">Subject</label><input class="input" id="tkSubj" required placeholder="e.g. Problem with my account or PDF link..."></div>
          <div><label class="field-label">Describe your problem</label><textarea class="textarea" id="tkBody" required placeholder="Tell the admin what happened so they can help you fast..."></textarea></div>
          <button class="btn btn-accent" type="submit" id="btnSubmitTicket">Open Ticket &amp; Notify Admin</button>
        </form>

        <div class="card stack" style="gap:8px;padding:14px;">
          <strong style="font-size:14px;">Social Media &amp; Direct Moderator Email</strong>
          <div class="flex gap-8 wrap">
            <a class="btn btn-surface btn-sm" href="${esc((state.siteSocials||{}).instagram || 'https://www.instagram.com/campusvault_dz?lqvp=MTl4YTFuZ2xxZTdlOA%3D%3D')}" target="_blank" rel="noopener">📸 Instagram</a>
            <a class="btn btn-accent btn-sm" href="mailto:${esc((state.siteSocials||{}).gmail || 'tchekroune9@gmail.com')}">✉️ Email Admin</a>
          </div>
        </div>
      </div>

      <div class="dm-chat card" style="padding:0;overflow:hidden;min-height:540px;">
        ${active ? `
          <div style="padding:12px 16px;border-bottom:1.5px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <div class="flex items-center gap-10">
              <span class="avatar" style="background:${active.assignedAdmin ? '#2563EB' : '#1A1816'};">${active.assignedAdmin ? '👑' : '🎫'}</span>
              <div>
                <div class="flex items-center gap-6 wrap">
                  <strong>${esc(active.subject)}</strong>
                  <span class="sticker ${active.status==='Resolved'?'st-green':active.status==='In Progress'?'st-amber':'st-soft'}">${esc(active.status)}</span>
                  <span class="subtle">#${esc(active.id)}</span>
                </div>
                <div class="subtle">${active.assignedAdmin ? `Admin joined: <strong>${esc(active.assignedAdmin)}</strong>` : 'Waiting for an admin to join your ticket...'}</div>
              </div>
            </div>
            <div class="flex gap-6 wrap">
              ${staff && !active.assignedAdmin && active.status !== 'Resolved' ? `<button class="btn btn-accent btn-sm" id="btnJoinTicket">👑 Join &amp; Reply</button>` : ''}
              <button class="btn btn-surface btn-sm" id="btnMarkResolved">${active.status==='Resolved'?'Reopen':'✓ Mark Resolved'}</button>
            </div>
          </div>

          <div class="dm-msgs" style="max-height:390px;">
            ${!active.assignedAdmin && !staff ? `<div class="card-flat" style="background:var(--amber-soft);font-size:12.5px;text-align:center;">
              <strong>🎫 Ticket opened!</strong> An admin will join this chat soon — you can add extra details below anytime.
            </div>` : ''}
            ${(active.msgs || []).map(m => {
              const isMine = (staff && m.from === 'admin') || (!staff && m.from === 'me') || (m.senderName && state.user?.name && m.senderName.toLowerCase() === state.user.name.toLowerCase());
              return `<div class="bubble-wrap ${isMine ? 'me' : 'them'}">
                <div class="bubble ${isMine ? 'me' : 'them'}">${esc(m.text)}</div>
                <span class="subtle">${m.from==='admin' ? `👑 ${esc(m.senderName || 'Admin')} · ` : (m.senderName ? `${esc(m.senderName)} · ` : '')}${esc(m.time || '')}</span>
              </div>`;
            }).join('')}
          </div>

          <div style="padding:8px 12px 0;display:flex;gap:6px;flex-wrap:wrap;">
            ${staff ? `
              <button class="act-pill" data-qk="Hey! Admin here — how can I help you?">Hey! Admin here — how can I help?</button>
              <button class="act-pill" data-qk="Checking this right now, one moment!">Checking right now</button>
              <button class="act-pill" data-qk="Fixed! Please refresh and check.">Fixed! Refresh &amp; check</button>
            ` : `
              <button class="act-pill" data-qk="Thanks, it works now!">Thanks, it works now!</button>
              <button class="act-pill" data-qk="Still seeing the problem">Still seeing the problem</button>
            `}
          </div>

          <form class="dm-compose" id="tkReplyForm" style="border-top:none;">
            <div class="flex gap-8">
              <input class="input" id="tkReplyInp" placeholder="${staff ? `Reply as Admin to ${esc(active.ownerName || 'student')}...` : `Send a message to the admin about #${esc(active.id)}...`}">
              <button class="btn btn-accent btn-sm" type="submit">Send</button>
            </div>
          </form>
        ` : `<div style="padding:48px 24px;text-align:center;">
          <div style="font-size:34px;margin-bottom:8px;">🎫</div>
          <h3 style="margin:0 0 6px;">Need help? Open a ticket</h3>
          <div class="subtle">Describe your problem on the left and click <strong>Open Ticket</strong>. As soon as an admin joins, you'll chat live right here.</div>
        </div>`}
      </div>
    </div>
  `;

  const qBtn = document.getElementById('btnQuickOpenTicket');
  if (qBtn) qBtn.addEventListener('click', () => {
    const subj = document.getElementById('tkSubj');
    if (subj) { subj.scrollIntoView({ behavior: 'smooth', block: 'center' }); subj.focus(); }
  });

  el.querySelectorAll('[data-ttab]').forEach(b => b.addEventListener('click', () => { state.ticketTab = b.dataset.ttab; saveState(); renderSupport(); }));
  el.querySelectorAll('[data-pick-tck]').forEach(b => b.addEventListener('click', () => { state.activeTicket = b.dataset.pickTck; saveState(); renderSupport(); }));

  const ntf = document.getElementById('newTicketForm');
  if (ntf) ntf.addEventListener('submit', e => {
    e.preventDefault();
    requireAuth(async () => {
      const btn = document.getElementById('btnSubmitTicket');
      const id = 'TCK-' + Math.floor(1000 + Math.random() * 8999);
      const tObj = {
        id,
        ownerId: state.user?.id || null,
        ownerName: state.user?.name || 'Student',
        assignedAdmin: '',
        cat: document.getElementById('tkCat').value,
        prio: document.getElementById('tkPrio').value,
        status: 'Open',
        subject: document.getElementById('tkSubj').value.trim(),
        updated: 'Just now',
        msgs: [{ from: 'me', senderName: state.user?.name || 'Student', text: document.getElementById('tkBody').value.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]
      };
      if (btn) { btn.disabled = true; btn.textContent = 'Opening ticket...'; }
      if (!Array.isArray(state.tickets)) state.tickets = [];
      state.tickets.unshift(tObj);
      state.activeTicket = id;
      state.ticketTab = 'all';
      saveState();
      if (typeof cvSaveTicketOnline === 'function') await cvSaveTicketOnline(tObj);
      renderSupport();
      toast(`🎫 Ticket #${id} opened! Waiting for an admin.`);
    });
  });

  if (active) {
    const jBtn = document.getElementById('btnJoinTicket');
    if (jBtn) jBtn.addEventListener('click', async () => {
      active.assignedAdmin = state.user?.name || 'Admin';
      active.status = 'In Progress';
      active.updated = 'Just now';
      if (!Array.isArray(active.msgs)) active.msgs = [];
      active.msgs.push({
        from: 'admin',
        senderName: active.assignedAdmin,
        text: `👋 ${active.assignedAdmin} (Admin) joined your ticket! Tell me more so I can help you right away.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      saveState();
      if (typeof cvSaveTicketOnline === 'function') await cvSaveTicketOnline(active);
      renderSupport();
      toast(`Joined ticket #${active.id}!`);
    });

    document.getElementById('btnMarkResolved').addEventListener('click', async () => {
      active.status = active.status === 'Resolved' ? 'Open' : 'Resolved';
      active.updated = 'Just now';
      saveState();
      if (typeof cvSaveTicketOnline === 'function') await cvSaveTicketOnline(active);
      renderSupport();
      toast(`Ticket marked ${active.status}`);
    });

    const sendMsg = async text => {
      if (!text) return;
      if (!Array.isArray(active.msgs)) active.msgs = [];
      const fromRole = staff ? 'admin' : 'me';
      if (staff && !active.assignedAdmin) {
        active.assignedAdmin = state.user?.name || 'Admin';
        active.status = 'In Progress';
      }
      active.msgs.push({
        from: fromRole,
        senderName: state.user?.name || (staff ? 'Admin' : 'Student'),
        text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      active.updated = 'Just now';
      saveState();
      renderSupport();
      if (typeof cvSaveTicketOnline === 'function') await cvSaveTicketOnline(active);
    };

    el.querySelectorAll('[data-qk]').forEach(b => b.addEventListener('click', () => sendMsg(b.dataset.qk)));
    document.getElementById('tkReplyForm').addEventListener('submit', e => {
      e.preventDefault();
      const inp = document.getElementById('tkReplyInp');
      const v = inp.value.trim(); if (!v) return;
      inp.value = '';
      sendMsg(v);
    });
  }
}
