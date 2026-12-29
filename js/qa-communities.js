/* CampusVault: qa-communities.js */
/* CampusVault: qa-communities.js */
// 7. ACADEMIC Q&A
function renderQa() {
  const list = state.qa.filter(q => {
    if (state.qaFilter === 'solved') return q.answers.some(a => a.accepted);
    if (state.qaFilter === 'unsolved') return !q.answers.some(a => a.accepted);
    if (state.qaFilter === 'my') return q.major === state.major;
    return true;
  });
  const el = document.getElementById('view-qa');
  el.innerHTML = `
    <div class="sec-head"><div><h2>Academic Q&A</h2><div class="subtle">Ask by Major / Module & mark Accepted Answers</div></div><div class="flex gap-8"><button class="btn btn-surface btn-sm" data-nav="feed">← Back to Feed</button><button class="btn btn-accent btn-sm" id="btnAskQa">+ Ask Question</button></div></div>
    <div class="pill-row mb-12">${[['all','All'],['unsolved','Unsolved'],['solved','Solved'],['my','My Major']].map(([id,lb]) => `<button class="chip ${state.qaFilter === id ? 'active' : ''}" data-qf="${id}">${lb}</button>`).join('')}</div>
    <div class="stack">${list.map(q => {
      const solved = q.answers.some(a => a.accepted); const { mod } = findMod(q.modId);
      return `<div class="card">
        <div class="flex items-center justify-between wrap gap-8 mb-8"><div class="flex gap-6 wrap"><span class="sticker st-soft">${q.major}</span><span class="sticker st-soft">${esc(mod.name)}</span>${solved ? '<span class="sticker st-green">✓ Accepted Answer</span>' : '<span class="sticker st-amber">Open</span>'}</div><span class="subtle">${esc(q.anon ? 'Anonymous Student' : q.author)} · ${q.time}</span></div>
        <strong style="font-size:16px;">${esc(q.title)}</strong><p class="muted" style="margin:6px 0 10px;font-size:13.5px;">${esc(q.body)}</p>
        <div class="flex gap-8"><button class="act-pill ${q.voted ? 'saved' : ''}" data-qv="${q.id}">▲ ${q.votes}</button><button class="act-pill" data-qopen="${q.id}">💬 ${q.answers.length} answers</button></div>
      </div>`;
    }).join('')}</div>
  `;
  document.getElementById('btnAskQa').addEventListener('click', () => requireAuth(openAskQaModal));
  el.querySelectorAll('[data-qf]').forEach(b => b.addEventListener('click', () => { state.qaFilter = b.dataset.qf; saveState(); renderQa(); }));
  el.querySelectorAll('[data-qv]').forEach(b => b.addEventListener('click', () => requireAuth(() => { const q = state.qa.find(x => x.id === b.dataset.qv); if (q) { q.voted = !q.voted; q.votes += q.voted ? 1 : -1; saveState(); renderQa(); } })));
  el.querySelectorAll('[data-qopen]').forEach(b => b.addEventListener('click', () => openQaDrawer(b.dataset.qopen)));
}

// 8. STUDENT COMMUNITIES
function renderCommunities() {
  const el = document.getElementById('view-communities');
  if (state.activeComm) {
    const c = state.communities.find(x => x.id === state.activeComm);
    if (c) {
      el.innerHTML = `<div class="crumb"><button id="commBack">Communities</button> › <span>${esc(c.name)}</span></div>
        <div class="card mb-12" style="border-inline-start:6px solid ${mj(c.major).color};">
          <div class="flex items-center justify-between wrap gap-10">
            <div><span class="sticker st-soft mb-8">${esc(c.type)} · ${c.major}</span><h2 style="margin:4px 0;">${esc(c.name)}</h2><p class="muted" style="margin:0;">${esc(c.desc)}</p></div>
            <button class="btn ${c.joined ? 'btn-surface' : 'btn-accent'} btn-sm" data-join-co="${c.id}">${c.joined ? 'Joined ✓' : '+ Join'}</button>
          </div>
        </div>
        <div class="card-flat muted">${c.members} members · Community discussions, study files & moderation rules live here.</div>`;
      document.getElementById('commBack').addEventListener('click', () => { state.activeComm = null; renderCommunities(); });
      el.querySelectorAll('[data-join-co]').forEach(b => b.addEventListener('click', () => requireAuth(() => { c.joined = !c.joined; c.members += c.joined ? 1 : -1; saveState(); renderCommunities(); })));
      return;
    }
  }
  el.innerHTML = `
    <div class="sec-head"><div><h2>Student Communities</h2><div class="subtle">Groups by major, class, subject, or study interest</div></div><div class="flex gap-8"><button class="btn btn-surface btn-sm" data-nav="messages">← Back to Chat</button><button class="btn btn-accent btn-sm" id="btnCreateComm">+ Create</button></div></div>
    <div class="grid-2">${state.communities.map(c => `<div class="card">
      <div class="flex items-center justify-between mb-8"><span class="sticker" style="background:${mj(c.major).color};color:#fff;">${c.major}</span><span class="subtle">${esc(c.type)} · ${c.members} members</span></div>
      <strong style="font-size:16px;">${esc(c.name)}</strong><p class="muted" style="font-size:13px;margin:6px 0 12px;">${esc(c.desc)}</p>
      <div class="flex gap-8"><button class="btn btn-sm btn-surface" data-open-co="${c.id}">Open</button><button class="btn btn-sm ${c.joined ? 'btn-dark' : 'btn-accent'}" data-join-co="${c.id}">${c.joined ? 'Joined ✓' : 'Join'}</button></div>
    </div>`).join('')}</div>
  `;
  document.getElementById('btnCreateComm').addEventListener('click', () => requireAuth(openCreateCommModal));
  el.querySelectorAll('[data-open-co]').forEach(b => b.addEventListener('click', () => { state.activeComm = b.dataset.openCo; renderCommunities(); }));
  el.querySelectorAll('[data-join-co]').forEach(b => b.addEventListener('click', () => requireAuth(() => { const c = state.communities.find(x => x.id === b.dataset.joinCo); if (c) { c.joined = !c.joined; c.members += c.joined ? 1 : -1; saveState(); renderCommunities(); } })));
}
