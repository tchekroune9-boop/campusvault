/* CampusVault: study.js */
/* CampusVault: study.js */
// STUDY SPACE
function startTimer() { if (timer.running) return; timer.running = true; clearInterval(timer.id); const end = Date.now() + timer.left * 1000; timer.id = setInterval(() => { timer.left = Math.max(0, Math.round((end - Date.now()) / 1000)); if (timer.left > 0) { updateTimerUi(); } else { clearInterval(timer.id); timer.running = false; toast('Focus session complete!'); updateTimerUi(); } }, 1000); updateTimerUi(); }
function updateTimerUi() { const s = fmtTime(timer.left); const el = document.getElementById('timerBig'); if (el) el.textContent = s; document.getElementById('miniTimerTxt').textContent = s; document.getElementById('miniTimer').classList.toggle('show', timer.running && state.view !== 'study'); }
function extractYouTubeId(raw) {
  if (!raw) return '';
  const s = String(raw).trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  const m1 = s.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/);
  if (m1) return m1[1];
  try {
    const u = new URL(s);
    const v = u.searchParams.get('v');
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
  } catch (_) {}
  return '';
}

const STUDY_SCHEDULES = Object.fromEntries(Object.values(MAJORS).map(m => [m.code, m.modules.filter(x => x.sem < 2).map(x => ({ day: semLabel(x.sem), slot: 'Coef ' + x.coef, name: x.name, kind: x.tp ? 'TP' : 'Course', modId: x.id, color: m.color }))]));

const STUDY_YT_LIBRARY = [
  { id: 'p7nf1xicHZQ', title: 'Analyse 1 | Suites Numériques (partie 1)', channel: 'Ali Batlamouss', majors: ['ST', 'SM', 'INFO'], topic: 'Analyse 1' },
  { id: 'U4M8tN5z4Hs', title: 'Analyse 1 (S1) : Les suites numériques (Définitions)', channel: 'Exo Maroc', majors: ['ST', 'SM', 'INFO'], topic: 'Analyse 1' },
  { id: '3zR5HA08dZU', title: 'Mécanique du point — Ch. 1 Rappels mathématiques', channel: 'Be In Sciences', majors: ['ST', 'SM'], topic: 'Physique 1' },
  { id: 'FJSKKi96C1U', title: 'Résumé Mécanique du point matériel S1', channel: 'MEHDI.ma20', majors: ['ST', 'SM'], topic: 'Physique 1' },
  { id: '_V-LL8ijgzs', title: 'Atomistique Ch. 1 : Structure de l’atome', channel: 'Exo Maroc', majors: ['ST', 'SM', 'SNV'], topic: 'Chimie 1' },
  { id: 'gIyFucOxPEA', title: 'Chimie 1 — Atomistique | Radioactivité (Part 1)', channel: 'Nouar Kamel', majors: ['ST', 'SM'], topic: 'Chimie 1' },
  { id: 'IGzk4qik-ps', title: 'Algèbre 1 : Logique Mathématique (Propositions)', channel: 'Asma Kefkef', majors: ['ST', 'SM', 'INFO'], topic: 'Algèbre 1' },
  { id: 'dMgM7U1MlOc', title: 'Algèbre 1 : Ensembles, applications et relations', channel: 'Infinity Math', majors: ['ST', 'SM', 'INFO'], topic: 'Algèbre 1' },
  { id: '9rhrKMgvgrQ', title: 'Introduction à l’algorithmique & programmation C', channel: 'TechWall', majors: ['INFO', 'ST'], topic: 'Algorithmique' },
  { id: 'IbzgaEvTY90', title: 'TP 1 : ASD 1 — Premier programme en C (Dev-C++)', channel: 'Orkia Derkaoui', majors: ['INFO'], topic: 'Algorithmique' },
  { id: 'f_d0P2vXRRA', title: 'Structure Machine 1 : Représentation de l’information', channel: 'Amar Kateb', majors: ['INFO'], topic: 'Structure Machine' },
  { id: 'tba9elW2DaU', title: 'Biologie Cellulaire #01 (1st Year SNV)', channel: 'SNV Course', majors: ['SNV', 'MED'], topic: 'Biologie' },
  { id: '_v3i1mkwJAQ', title: 'Cytologie : Organisation générale de la cellule (Part 1)', channel: 'Cytologie DZ', majors: ['SNV', 'MED'], topic: 'Cytologie' },
  { id: 'kBFJ1IdYV2k', title: 'Cytologie : Organisation générale de la cellule (Part 2)', channel: 'Cytologie DZ', majors: ['SNV', 'MED'], topic: 'Cytologie' },
  { id: 'DdqSVURWJbc', title: 'Anatomie générale : Cours d’ostéologie générale', channel: 'Olivier Trost', majors: ['MED'], topic: 'Anatomie' },
  { id: 'Dzqp7SuD0Ys', title: 'Biochimie Structurale — Episode 1 (Introduction)', channel: 'Prof Feynbert', majors: ['MED', 'SNV'], topic: 'Biochimie' },
  { id: '8OLYsp3xC7s', title: 'Biochimie Structurale — Protéines & Enzymes', channel: 'Prof Feynbert', majors: ['MED', 'SNV'], topic: 'Biochimie' }
];

const STUDY_YT_TOPICS = {
  ST: ['All', 'Analyse 1', 'Physique 1', 'Chimie 1', 'Algèbre 1'],
  SM: ['All', 'Analyse 1', 'Physique 1', 'Chimie 1', 'Algèbre 1'],
  SNV: ['All', 'Biologie', 'Cytologie', 'Chimie 1', 'Biochimie'],
  INFO: ['All', 'Algorithmique', 'Structure Machine', 'Analyse 1', 'Algèbre 1'],
  MED: ['All', 'Anatomie', 'Cytologie', 'Biochimie', 'Biologie']
};

function renderStudy() {
  const el = document.getElementById('view-study');
  const hasMaj = !!state.majorChosen;
  const m = mj();
  const majorKey = STUDY_SCHEDULES[m.code] ? m.code : 'ST';
  const schedule = STUDY_SCHEDULES[majorKey];
  const topics = STUDY_YT_TOPICS[majorKey] || STUDY_YT_TOPICS.ST;
  const savedItems = (state.savedRes || []).map(id => state.resources.find(x => x.id === id)).filter(Boolean);
  if (!state.studyVideos) state.studyVideos = [];
  if (!state.studyYtTopic) state.studyYtTopic = 'All';
  if (typeof state.studyYtSearch !== 'string') state.studyYtSearch = '';
  const activeYtId = state.activeStudyYtId || '';
  const q = state.studyYtSearch.trim().toLowerCase();

  const filteredVideos = STUDY_YT_LIBRARY.filter(v => {
    const topicMatch = state.studyYtTopic === 'All' || v.topic === state.studyYtTopic;
    if (q) {
      return v.title.toLowerCase().includes(q) || v.topic.toLowerCase().includes(q) || v.channel.toLowerCase().includes(q) || v.majors.some(mjCode => mjCode.toLowerCase() === q);
    }
    const majorMatch = v.majors.includes(majorKey);
    return topicMatch && (state.studyYtTopic !== 'All' || majorMatch);
  });

  const activeVideoObj = STUDY_YT_LIBRARY.find(v => v.id === activeYtId) || state.studyVideos.find(v => v.id === activeYtId);

  el.innerHTML = `
    <div class="card mb-12" style="background:${hasMaj ? 'var(--surface)' : 'var(--amber-soft)'};border-inline-start:6px solid ${hasMaj ? m.color : '#D97706'};">
      <div class="flex items-center justify-between wrap gap-8">
        <div>
          <div class="flex items-center gap-8 wrap">
            <strong style="font-size:18px;">⏱ Study Space</strong>
            <span class="sticker" style="background:${m.color};color:#fff;">${hasMaj ? esc(m.code) + ' · L1' : 'No Major Selected'}</span>
          </div>
          <div class="subtle">${hasMaj ? 'Tailored to ' + esc(m.name[state.lang]) + ' — timer, saved PDFs, and in-site YouTube study player.' : 'Choose your major in Settings to customize your timetable & study videos.'}</div>
        </div>
        ${!hasMaj ? `<button type="button" class="btn btn-dark btn-sm" data-nav="settings">Choose Major →</button>` : `<button type="button" class="btn btn-surface btn-sm" data-open-major="${esc(m.code)}">Open ${esc(m.code)} Modules</button>`}
      </div>
    </div>

    <div class="grid-2">
      <div class="card" style="text-align:center;padding:24px;">
        <div class="pill-row" style="justify-content:center;">
          <button class="chip ${timer.mode==='focus'?'active':''}" data-tm="focus">Focus 25m</button>
          <button class="chip ${timer.mode==='break'?'active':''}" data-tm="break">Break 5m</button>
        </div>
        <div class="timer-display" id="timerBig">${fmtTime(timer.left)}</div>
        <div class="flex gap-8" style="justify-content:center;">
          <button class="btn btn-accent" id="btnTTog">${timer.running?'Pause':'Start Focus'}</button>
          <button class="btn btn-surface" id="btnTRes">Reset</button>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center justify-between wrap gap-8 mb-8">
          <strong style="font-size:15px;">🔖 Your Saved PDFs (${savedItems.length})</strong>
          <button type="button" class="link-btn" data-nav="vault">Save more →</button>
        </div>
        <div class="stack" style="gap:7px;max-height:220px;overflow-y:auto;">
          ${savedItems.length ? savedItems.map(r => `<button type="button" class="vault-row" style="text-align:start;" data-prev-res="${r.id}">
            <div><strong style="font-size:13px;">${esc(r.title)}</strong><div class="subtle">${esc(r.major)} · ${esc(r.type)}</div></div>
            <span class="sticker st-dark">Read</span>
          </button>`).join('') : `<div class="subtle" style="padding:12px 0;">No saved PDFs yet — open Vault and tap 🔖 on any exam or TD to use it right here while studying.</div>`}
        </div>
      </div>
    </div>

    <div class="card mt-16" style="background:var(--accent-soft);border-color:var(--border);">
      ${(() => {
        if (!state.studyRoom) state.studyRoom = { id: 'CV-' + Math.floor(1000 + Math.random()*9000), host: state.user?.name || state.profile.name || 'You', muted: false, members: [] };
        const sr = state.studyRoom;
        const roomLink = window.location.origin + window.location.pathname + '?room=' + encodeURIComponent(sr.id);
        return `
          <div class="flex items-center justify-between wrap gap-8 mb-8">
            <div>
              <div class="flex items-center gap-8 wrap">
                <strong style="font-size:15px;">👥 Study Room &amp; Co-Watch</strong>
                <span class="sticker st-dark">👑 Host: ${esc(sr.host)}</span>
                <span class="sticker st-soft">Room ${esc(sr.id)}</span>
              </div>
              <div class="subtle">Invite friends or a group to study &amp; watch videos together. Host can kick anyone; anyone can mute themselves.</div>
            </div>
            <div class="flex gap-6 wrap">
              <button type="button" class="btn btn-sm" style="background:${sr.muted ? '#F59E0B' : 'var(--surface)'};color:${sr.muted ? '#1A1816' : 'var(--text)'};" id="btnSrMute">${sr.muted ? '🔇 Muted (Tap to Unmute)' : '🎤 Mute Myself'}</button>
              <button type="button" class="btn btn-surface btn-sm" id="btnSrCopy">🔗 Copy Invite</button>
            </div>
          </div>
          <form id="srInviteForm" class="flex gap-8 wrap mb-10">
            <input class="input" id="srInviteInp" style="flex:1;min-width:180px;" placeholder="Invite friend by @username or name...">
            <button class="btn btn-accent btn-sm" type="submit">+ Invite</button>
          </form>
          <div class="flex gap-8 wrap">
            <span class="sticker st-green">👑 ${esc(state.user?.name || state.profile.name || 'You')} (You) · ${sr.muted ? '🔇 Muted' : '🎤 Live'}</span>
            ${(sr.members || []).map((mem, idx) => `<span class="sticker st-soft" style="gap:6px;">
              👤 ${esc(mem)}
              <button type="button" style="border:0;background:transparent;color:#E11D48;font-weight:900;cursor:pointer;padding:0 2px;" data-sr-kick="${idx}" title="Kick from Study Room">✕</button>
            </span>`).join('') || `<span class="subtle" style="font-size:12px;">No friends in the room yet — invite someone above or tap <strong>⏱ Study</strong> inside any DM/Group!</span>`}
          </div>
        `;
      })()}
    </div>

    <div class="card mt-16">
      <div class="flex items-center justify-between wrap gap-8 mb-8">
        <div>
          <strong style="font-size:15px;">▶ Watch Study Videos Inside CampusVault</strong>
          <div class="subtle">Search or tap a topic below to pick a video — it plays right here without leaving the site</div>
        </div>
        ${activeYtId ? `<button type="button" class="btn btn-surface btn-sm" id="btnClearYt">✕ Close Player</button>` : ''}
      </div>

      <form id="studyYtForm" class="flex gap-8 wrap mb-12">
        <input class="input" id="studyYtInput" style="flex:1;min-width:200px;" value="${esc(state.studyYtSearch)}" placeholder="Search videos (e.g. Analyse, Chimie, C) OR paste a YouTube link...">
        <button class="btn btn-accent btn-sm" type="submit">Search / Play</button>
        <button class="btn btn-surface btn-sm" type="button" id="btnSaveYt">🔖 Save</button>
      </form>

      <div class="pill-row mb-12">
        ${topics.map(tp => `<button type="button" class="chip ${state.studyYtTopic === tp && !q ? 'active' : ''}" data-yt-topic="${esc(tp)}">${esc(tp)}</button>`).join('')}
      </div>

      ${activeYtId ? `<div class="mb-12">
        <div style="position:relative;width:100%;aspect-ratio:16/9;border-radius:14px;overflow:hidden;border:1.5px solid var(--border);background:#000;">
          <iframe src="https://www.youtube-nocookie.com/embed/${esc(activeYtId)}?autoplay=1&rel=0" style="width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        </div>
        <div class="flex items-center justify-between wrap gap-8 mt-8">
          <strong style="font-size:13.5px;">${activeVideoObj ? esc(activeVideoObj.title) : 'Now Playing (' + esc(activeYtId) + ')'}</strong>
          <span class="sticker st-green">Playing inside CampusVault</span>
        </div>
      </div>` : ''}

      <div class="grid-3" style="gap:10px;">
        ${filteredVideos.length ? filteredVideos.map(v => `<button type="button" class="card card-click" style="padding:0;overflow:hidden;text-align:start;${activeYtId === v.id ? 'border-color:var(--accent);box-shadow:0 3px 0 var(--accent);' : ''}" data-play-yt="${esc(v.id)}">
          <div style="position:relative;aspect-ratio:16/9;background:#111;overflow:hidden;">
            <img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="${esc(v.title)}" style="width:100%;height:100%;object-fit:cover;display:block;">
            <span style="position:absolute;inset:0;display:grid;place-items:center;background:rgba(0,0,0,.22);color:#fff;font-size:26px;">▶</span>
            <span class="sticker st-dark" style="position:absolute;bottom:6px;inset-inline-start:6px;font-size:10px;padding:2px 6px;">${esc(v.topic)}</span>
          </div>
          <div style="padding:9px 10px;">
            <div style="font-weight:800;font-size:12.5px;line-height:1.3;">${esc(v.title)}</div>
            <div class="subtle" style="font-size:11px;margin-top:3px;">${esc(v.channel)}</div>
          </div>
        </button>`).join('') : `<div class="card-flat subtle" style="grid-column:1/-1;text-align:center;">No saved lecture matches “${esc(state.studyYtSearch)}” — paste any YouTube video link in the box above to watch it right here!</div>`}
      </div>

      ${state.studyVideos.length ? `<div class="mt-12"><div class="subtle mb-6"><strong>Your Saved Videos</strong></div><div class="stack" style="gap:6px;">
        ${state.studyVideos.map((v, idx) => `<div class="vault-row" style="padding:8px 12px;">
          <button type="button" class="link-btn" style="text-align:start;flex:1;" data-play-yt="${esc(v.id)}">▶ ${esc(v.title)}</button>
          <button type="button" class="btn btn-surface btn-sm" data-del-yt="${idx}">✕</button>
        </div>`).join('')}
      </div></div>` : ''}
    </div>

    <div class="grid-2 mt-16">
      <div class="card">
        ${(() => {
          const doneCnt = (state.todos || []).filter(x => x.done).length;
          const totCnt = (state.todos || []).length;
          const pct = totCnt ? Math.round((doneCnt / totCnt) * 100) : 0;
          return `
            <div class="flex items-center justify-between wrap gap-8 mb-6">
              <strong>✅ Study Checklists</strong>
              <div class="flex items-center gap-6">
                <span class="sticker st-soft">${doneCnt} / ${totCnt} done (${pct}%)</span>
                ${doneCnt ? `<button type="button" class="btn btn-surface btn-sm" style="padding:2px 8px;font-size:11px;" id="btnClearDone">Clear done</button>` : ''}
              </div>
            </div>
            <div style="height:7px;background:var(--bg);border:1.5px solid var(--border);border-radius:99px;overflow:hidden;margin-bottom:10px;">
              <div style="height:100%;width:${pct}%;background:#16A34A;transition:width .25s;"></div>
            </div>
            <form class="flex gap-6 wrap mb-12" id="todoForm">
              <input class="input" id="todoInp" style="flex:1;min-width:140px;" placeholder="Add checklist task (e.g. Finish TD 2)...">
              <select class="select" id="todoTag" style="width:auto;padding:6px 8px;font-size:12px;">
                <option>TD</option><option>Lecture</option><option>Revision</option><option>Exam</option>
              </select>
              <button class="btn btn-dark btn-sm" type="submit">Add</button>
            </form>
            <div class="stack" style="gap:7px;">
              ${(state.todos || []).length ? state.todos.map(td => `<div class="check-item ${td.done?'done':''}" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <label style="display:flex;align-items:center;gap:8px;flex:1;min-width:0;cursor:pointer;">
                  <input type="checkbox" ${td.done?'checked':''} data-td="${td.id}">
                  <span style="flex:1;">${esc(td.text)}</span>
                </label>
                ${td.tag ? `<span class="sticker st-soft" style="font-size:10px;padding:1px 6px;">${esc(td.tag)}</span>` : ''}
                <button type="button" class="btn btn-surface btn-sm" style="padding:1px 6px;font-size:11px;" data-del-td="${td.id}">✕</button>
              </div>`).join('') : `<div class="subtle" style="text-align:center;padding:10px;">No checklist tasks yet — add your first goal above!</div>`}
            </div>
          `;
        })()}
      </div>
      <div class="card">
        <label class="field-label">Scratchpad</label>
        <textarea class="textarea" id="scratchBox" style="min-height:140px;">${esc(state.scratch)}</textarea>
      </div>
    </div>

    <div class="card mt-16">
      <div class="flex items-center justify-between wrap gap-8 mb-12">
        <div><strong style="font-size:15px;">📘 ${esc(m.code)} L1 Modules</strong><div class="subtle">Tap a module to open its notes &amp; PDFs</div></div>
        
      </div>
      <div class="grid-3">${schedule.map(s => `<button type="button" class="vault-row" style="border-inline-start:5px solid ${s.color};text-align:start;" data-tt-mod="${s.modId}"><div><strong style="font-size:13.5px;">${s.day} · ${esc(s.name)}</strong><div class="subtle">${s.slot} · ${esc(s.kind)}</div></div><span class="sticker st-soft">Open →</span></button>`).join('')}</div>
    </div>
  `;

  el.querySelectorAll('[data-tm]').forEach(b => b.addEventListener('click', () => { clearInterval(timer.id); timer.running = false; timer.mode = b.dataset.tm; timer.total = timer.mode === 'focus' ? 1500 : 300; timer.left = timer.total; renderStudy(); updateTimerUi(); }));
  document.getElementById('btnTTog').addEventListener('click', () => { if (timer.running) { clearInterval(timer.id); timer.running = false; } else startTimer(); renderStudy(); updateTimerUi(); });
  document.getElementById('btnTRes').addEventListener('click', () => { clearInterval(timer.id); timer.running = false; timer.left = timer.total; renderStudy(); updateTimerUi(); });
  document.getElementById('todoForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = document.getElementById('todoInp').value.trim();
    if (!v) return;
    const tag = document.getElementById('todoTag').value;
    state.todos.push({ id: 't'+Date.now(), text: v, tag, done: false });
    saveState(); renderStudy();
  });
  el.querySelectorAll('[data-del-td]').forEach(b => b.addEventListener('click', () => {
    state.todos = state.todos.filter(x => x.id !== b.dataset.delTd);
    saveState(); renderStudy();
  }));
  const clDone = document.getElementById('btnClearDone');
  if (clDone) clDone.addEventListener('click', () => {
    state.todos = state.todos.filter(x => !x.done);
    saveState(); renderStudy(); toast('Cleared completed tasks');
  });
  el.querySelectorAll('[data-td]').forEach(cb => cb.addEventListener('change', () => { const it = state.todos.find(x => x.id === cb.dataset.td); if (it) it.done = cb.checked; saveState(); renderStudy(); }));
  document.getElementById('scratchBox').addEventListener('input', e => { state.scratch = e.target.value; saveState(); });
  el.querySelectorAll('[data-tt-mod]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.ttMod; if (m.modules.some(x => x.id === id)) openModulePage(id); else openMajorPage(m.code); }));

  el.querySelectorAll('[data-yt-topic]').forEach(b => b.addEventListener('click', () => {
    state.studyYtTopic = b.dataset.ytTopic;
    state.studyYtSearch = '';
    renderStudy();
  }));

  const ytForm = document.getElementById('studyYtForm');
  if (ytForm) ytForm.addEventListener('submit', e => {
    e.preventDefault();
    const raw = document.getElementById('studyYtInput').value.trim();
    const vid = extractYouTubeId(raw);
    if (vid) {
      state.activeStudyYtId = vid;
      state.studyYtSearch = '';
      saveState(); renderStudy();
      toast('Playing video right inside Study Space!');
    } else {
      state.studyYtSearch = raw;
      renderStudy();
    }
  });
  const saveYt = document.getElementById('btnSaveYt');
  if (saveYt) saveYt.addEventListener('click', () => {
    const raw = document.getElementById('studyYtInput').value.trim();
    const vid = extractYouTubeId(raw) || state.activeStudyYtId;
    if (!vid) { toast('Select a video or paste a YouTube link first'); return; }
    const found = STUDY_YT_LIBRARY.find(v => v.id === vid);
    if (!state.studyVideos.some(v => v.id === vid)) {
      state.studyVideos.unshift({ id: vid, title: found ? found.title : m.code + ' Study Video (' + vid + ')' });
      saveState(); renderStudy(); toast('Saved to Your Saved Videos!');
    } else {
      toast('Already saved!');
    }
  });
  const clrYt = document.getElementById('btnClearYt');
  if (clrYt) clrYt.addEventListener('click', () => { state.activeStudyYtId = ''; saveState(); renderStudy(); });
  el.querySelectorAll('[data-play-yt]').forEach(b => b.addEventListener('click', () => { state.activeStudyYtId = b.dataset.playYt; saveState(); renderStudy(); }));
  el.querySelectorAll('[data-del-yt]').forEach(b => b.addEventListener('click', () => { state.studyVideos.splice(Number(b.dataset.delYt), 1); saveState(); renderStudy(); }));
  const srMute = document.getElementById('btnSrMute');
  if (srMute) srMute.addEventListener('click', () => {
    state.studyRoom.muted = !state.studyRoom.muted;
    saveState(); renderStudy(); toast(state.studyRoom.muted ? 'Your mic is muted' : 'Your mic is unmuted');
  });
  const srCopy = document.getElementById('btnSrCopy');
  if (srCopy) srCopy.addEventListener('click', () => {
    const link = window.location.origin + window.location.pathname + '?room=' + encodeURIComponent(state.studyRoom.id);
    navigator.clipboard?.writeText(link).then(() => toast('Study Room invite link copied!')).catch(() => toast(link));
  });
  const srForm = document.getElementById('srInviteForm');
  if (srForm) srForm.addEventListener('submit', e => {
    e.preventDefault();
    const v = document.getElementById('srInviteInp').value.trim();
    if (!v) return;
    if (!state.studyRoom.members.includes(v)) { state.studyRoom.members.push(v); if (typeof cvSaveStudyRoomOnline === 'function') cvSaveStudyRoomOnline(state.studyRoom); }
    saveState(); renderStudy(); toast('Invited ' + v + ' to your Study Room!');
  });
  el.querySelectorAll('[data-sr-kick]').forEach(b => b.addEventListener('click', () => {
    const removed = state.studyRoom.members.splice(Number(b.dataset.srKick), 1);
    saveState(); renderStudy(); toast('Removed ' + (removed[0] || 'member') + ' from Study Room');
  }));
  bindCommon(el);
}
