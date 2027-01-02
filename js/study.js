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
          <div class="cv-zoom-room">
            <div class="cv-zoom-toolbar flex items-center justify-between wrap gap-8 mb-8">
              <div class="pill-row">
                <button type="button" class="chip ${state.srStage !== 'board' ? 'active' : ''}" id="btnSrStageVideo">📺 Cinema / Co-Watch</button>
                <button type="button" class="chip ${state.srStage === 'board' ? 'active' : ''}" id="btnSrStageBoard">🧑‍🏫 Whiteboard (Tableau)</button>
              </div>
              <div class="flex gap-6 wrap">
                <button type="button" class="btn btn-accent btn-sm" id="btnSrMutualInvite">👥 Invite Friends</button>
              </div>
            </div>
            <div class="cv-zoom-stage" id="cvZoomStage">
              ${state.srStage === 'board' ? `
                <div class="cv-wb-bar flex items-center justify-between wrap gap-6" style="position:relative;">
                  <div class="flex items-center gap-6 wrap">
                    <button type="button" class="chip active" data-wb-tool="pen">✏️ Pen</button>
                    <button type="button" class="chip" data-wb-tool="brush">🖌 Brush</button>
                    <button type="button" class="chip" data-wb-tool="rect">▭ Box</button>
                    <button type="button" class="chip" data-wb-tool="circle">◯ Circle</button>
                    <button type="button" class="chip" data-wb-tool="table">⊞ Table</button>
                    <button type="button" class="chip" data-wb-tool="text">T Text</button>
                    <button type="button" class="chip" data-wb-tool="eraser">🧽 Eraser</button>
                    <div style="position:relative;display:inline-block;">
                      <button type="button" class="btn btn-surface btn-sm" id="btnWbColorPop"><span id="wbColDot" style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#1A1816;border:1.5px solid var(--border);vertical-align:middle;margin-right:4px;"></span>Color ▾</button>
                      <div id="wbColorMenu" class="cv-wb-colmenu hidden">
                        <div class="flex gap-6 wrap">
                          ${['#1A1816','#2563EB','#E11D48','#16A34A','#F59E0B','#7C3AED','#06B6D4','#EC4899'].map(c => `<button type="button" class="cv-wb-swatch" data-wb-swatch="${c}" style="background:${c};" title="${c}"></button>`).join('')}
                        </div>
                        <label class="subtle flex items-center gap-6 mt-6" style="font-size:11px;cursor:pointer;">Custom: <input type="color" id="wbCustomCol" value="#1A1816" style="width:28px;height:22px;border:0;padding:0;background:none;cursor:pointer;"></label>
                      </div>
                    </div>
                    <input type="range" id="wbSizeInp" min="2" max="20" value="4" title="Brush size" style="width:68px;">
                  </div>
                  <div class="flex items-center gap-6">
                    <button type="button" class="btn btn-surface btn-sm" id="btnWbUndo" title="Undo">↩</button>
                    <button type="button" class="btn btn-surface btn-sm" id="btnWbClear">🗑 Clear</button>
                  </div>
                </div>
                <canvas id="cvWhiteboard" width="900" height="360" style="width:100%;height:300px;background:#FFFFFF;display:block;cursor:crosshair;touch-action:none;"></canvas>
              ` : (activeYtId
                ? `<iframe src="https://www.youtube-nocookie.com/embed/${esc(activeYtId)}?autoplay=1&rel=0" style="width:100%;height:320px;border:0;display:block;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
                : `<div style="height:240px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#E2E8F0;padding:20px;text-align:center;">
                    <div style="font-size:34px;">🎬</div>
                    <strong>Cinema Stage Ready</strong>
                    <div style="font-size:12.5px;opacity:.75;">Pick any study video below to stream together, or switch to <strong>Whiteboard (Tableau)</strong> to draw &amp; explain!</div>
                  </div>`)}
            </div>
            <div class="cv-seat-strip mt-10">
              <div class="cv-seat-card is-me">
                <span class="avatar" style="width:38px;height:38px;background:var(--accent);">${esc((state.user?.name || state.profile.name || 'Y').slice(0,2).toUpperCase())}</span>
                <strong style="font-size:12px;">👑 ${esc(state.user?.name || state.profile.name || 'You')}</strong>
                <span class="subtle" style="font-size:10.5px;">${sr.muted ? '🔇 Muted' : '🎤 Host · Live'}</span>
              </div>
              ${(sr.members || []).map((mem, idx) => {
                const mutedList = Array.isArray(sr.mutedMembers) ? sr.mutedMembers : [];
                const isM = mutedList.includes(mem);
                return `<button type="button" class="cv-seat-card" data-sr-person="${idx}" title="Tap to Mute or Kick">
                  <span class="avatar" style="width:38px;height:38px;background:#334155;">${esc(String(mem).slice(0,2).toUpperCase())}</span>
                  <strong style="font-size:12px;">${esc(mem)}</strong>
                  <span class="subtle" style="font-size:10.5px;">${isM ? '🔇 Muted' : '🎤 In room'} · ⋯</span>
                </button>`;
              }).join('') || `<div class="subtle" style="font-size:12px;padding:10px;">No friends in the room yet — tap <strong>👥 Invite Friends</strong> to add mutual friends!</div>`}
            </div>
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
  if (typeof _cvBindStudyRoomExtras === 'function') _cvBindStudyRoomExtras();
  bindCommon(el);
}


// Study Room Stage, Whiteboard, Mutual Friends Invite & Mute/Kick Controls
function _cvBindStudyRoomExtras() {
  const bVid = document.getElementById('btnSrStageVideo');
  const bBrd = document.getElementById('btnSrStageBoard');
  if (bVid) bVid.addEventListener('click', () => { state.srStage = 'video'; saveState(); renderStudy(); });
  if (bBrd) bBrd.addEventListener('click', () => { state.srStage = 'board'; saveState(); renderStudy(); });

  // Microsoft Whiteboard-style canvas
  const cvs = document.getElementById('cvWhiteboard');
  if (cvs) {
    const ctx = cvs.getContext('2d');
    const history = [];
    const pushHist = () => { try { history.push(cvs.toDataURL('image/png')); if (history.length > 15) history.shift(); } catch (_) {} };
    if (state.srBoardImg) {
      const img = new Image();
      img.onload = () => { ctx.drawImage(img, 0, 0, cvs.width, cvs.height); pushHist(); };
      img.src = state.srBoardImg;
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, cvs.width, cvs.height);
      pushHist();
    }
    let tool = 'pen', col = '#1A1816', lw = 4, drawing = false, sx = 0, sy = 0, lastX = 0, lastY = 0, snapshot = null;
    const saveImg = () => { try { state.srBoardImg = cvs.toDataURL('image/png'); } catch (_) {} };
    const getPos = e => {
      const r = cvs.getBoundingClientRect();
      const pt = e.touches ? e.touches[0] : e;
      return { x: (pt.clientX - r.left) * (cvs.width / r.width), y: (pt.clientY - r.top) * (cvs.height / r.height) };
    };
    const drawTableAt = (x, y, w, h) => {
      const rows = 3, cols = 3;
      const rw = Math.abs(w) < 40 ? 270 : w;
      const rh = Math.abs(h) < 40 ? 150 : h;
      const x0 = rw >= 0 ? x : x + rw, y0 = rh >= 0 ? y : y + rh;
      const aw = Math.abs(rw), ah = Math.abs(rh);
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, lw * 0.6);
      ctx.strokeRect(x0, y0, aw, ah);
      for (let i = 1; i < rows; i++) { ctx.beginPath(); ctx.moveTo(x0, y0 + (ah / rows) * i); ctx.lineTo(x0 + aw, y0 + (ah / rows) * i); ctx.stroke(); }
      for (let j = 1; j < cols; j++) { ctx.beginPath(); ctx.moveTo(x0 + (aw / cols) * j, y0); ctx.lineTo(x0 + (aw / cols) * j, y0 + ah); ctx.stroke(); }
    };
    let activeInp = null;
    const placeText = (p) => {
      if (activeInp) { try { activeInp.blur(); } catch {} }
      const parent = cvs.parentElement;
      if (parent && getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
      const rect = cvs.getBoundingClientRect();
      const scaleX = rect.width / (cvs.width || 1);
      const scaleY = rect.height / (cvs.height || 1);
      const fontSize = Math.max(18, lw * 4 + 8);
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'cv-wb-inline-inp';
      inp.placeholder = 'Type here...';
      inp.style.left = Math.max(4, Math.min(rect.width - 140, p.x * scaleX)) + 'px';
      inp.style.top = Math.max(4, Math.min(rect.height - 34, p.y * scaleY - fontSize * 0.85 * scaleY)) + 'px';
      inp.style.color = col;
      inp.style.caretColor = col;
      inp.style.fontSize = Math.max(14, Math.round(fontSize * scaleY)) + 'px';
      (parent || document.body).appendChild(inp);
      activeInp = inp;
      let committed = false;
      const commit = (cancel) => {
        if (committed) return;
        committed = true;
        const val = (inp.value || '').trim();
        inp.remove();
        if (activeInp === inp) activeInp = null;
        if (!cancel && val) {
          ctx.fillStyle = col; ctx.globalAlpha = 1;
          ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
          ctx.fillText(val.slice(0, 100), p.x, p.y);
          pushHist(); saveImg();
          if (typeof cvAwardActivityXp === 'function') cvAwardActivityXp('study', 2, 'Whiteboard explain');
        }
      };
      inp.addEventListener('keydown', ev => {
        ev.stopPropagation();
        if (ev.key === 'Enter') { ev.preventDefault(); commit(false); }
        else if (ev.key === 'Escape') { ev.preventDefault(); commit(true); }
      });
      inp.addEventListener('blur', () => commit(false));
      setTimeout(() => inp.focus(), 10);
    };
    const start = e => {
      const p = getPos(e);
      if (tool === 'text') { placeText(p); return; }
      drawing = true; sx = lastX = p.x; sy = lastY = p.y;
      if (tool === 'rect' || tool === 'circle' || tool === 'table') snapshot = ctx.getImageData(0, 0, cvs.width, cvs.height);
    };
    const move = e => {
      if (!drawing) return;
      e.preventDefault();
      const p = getPos(e);
      if (tool === 'pen' || tool === 'brush' || tool === 'eraser') {
        ctx.save();
        ctx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : col;
        ctx.globalAlpha = tool === 'brush' ? 0.35 : 1;
        ctx.lineWidth = tool === 'eraser' ? lw * 3.5 : (tool === 'brush' ? lw * 3.2 : lw);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(lastX, lastY); ctx.lineTo(p.x, p.y); ctx.stroke();
        ctx.restore();
        lastX = p.x; lastY = p.y;
      } else if (snapshot) {
        ctx.putImageData(snapshot, 0, 0);
        ctx.save();
        ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, lw * 0.7);
        if (tool === 'rect') ctx.strokeRect(sx, sy, p.x - sx, p.y - sy);
        if (tool === 'circle') {
          ctx.beginPath();
          ctx.ellipse((sx + p.x) / 2, (sy + p.y) / 2, Math.max(4, Math.abs(p.x - sx) / 2), Math.max(4, Math.abs(p.y - sy) / 2), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (tool === 'table') drawTableAt(sx, sy, p.x - sx, p.y - sy);
        ctx.restore();
      }
    };
    const end = () => { if (!drawing) return; drawing = false; snapshot = null; pushHist(); saveImg(); };
    cvs.addEventListener('mousedown', start); cvs.addEventListener('mousemove', move); window.addEventListener('mouseup', end);
    cvs.addEventListener('touchstart', start, { passive: false }); cvs.addEventListener('touchmove', move, { passive: false }); cvs.addEventListener('touchend', end);

    document.querySelectorAll('[data-wb-tool]').forEach(b => b.addEventListener('click', () => {
      tool = b.dataset.wbTool;
      document.querySelectorAll('[data-wb-tool]').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      cvs.style.cursor = tool === 'text' ? 'text' : (tool === 'eraser' ? 'cell' : 'crosshair');
    }));
    const colBtn = document.getElementById('btnWbColorPop');
    const colMenu = document.getElementById('wbColorMenu');
    const colDot = document.getElementById('wbColDot');
    const setColor = c => { col = c; if (colDot) colDot.style.background = c; if (colMenu) colMenu.classList.add('hidden'); };
    if (colBtn && colMenu) colBtn.addEventListener('click', e => { e.stopPropagation(); colMenu.classList.toggle('hidden'); });
    document.querySelectorAll('[data-wb-swatch]').forEach(b => b.addEventListener('click', () => setColor(b.dataset.wbSwatch)));
    const cc = document.getElementById('wbCustomCol');
    if (cc) cc.addEventListener('input', e => setColor(e.target.value));
    const sz = document.getElementById('wbSizeInp');
    if (sz) sz.addEventListener('input', e => { lw = Number(e.target.value) || 4; });
    const undo = document.getElementById('btnWbUndo');
    if (undo) undo.addEventListener('click', () => {
      if (history.length <= 1) return;
      history.pop();
      const img = new Image();
      img.onload = () => { ctx.clearRect(0, 0, cvs.width, cvs.height); ctx.drawImage(img, 0, 0); saveImg(); };
      img.src = history[history.length - 1];
    });
    const clr = document.getElementById('btnWbClear');
    if (clr) clr.addEventListener('click', () => { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, cvs.width, cvs.height); pushHist(); saveImg(); toast('Whiteboard cleared'); });
  }

  // Mutual Friends Invite modal (they follow you AND you follow them)
  const invBtn = document.getElementById('btnSrMutualInvite');
  if (invBtn) invBtn.addEventListener('click', async () => {
    const me = String(state.user?.name || '').trim();
    const myFol = (state.following || []).map(x => String(x || '').trim());
    let followers = [];
    if (me && typeof cvGetFollowListOnline === 'function') {
      followers = await cvGetFollowListOnline(me, 'followers');
    }
    const folSet = new Set(followers.map(x => x.toLowerCase()));
    const mutuals = myFol.filter(n => folSet.has(n.toLowerCase()));
    const listToShow = mutuals.length ? mutuals : [];
    const sr = state.studyRoom || { members: [] };
    openModal(`<div class="modal-head"><h3>👥 Invite Mutual Friends</h3><button class="icon-btn" id="clSrInv">×</button></div>
      <div class="subtle mb-10">Only friends where <strong>you follow them &amp; they follow you</strong> appear here.</div>
      <div class="stack" style="gap:8px;max-height:300px;overflow-y:auto;">
        ${listToShow.length ? listToShow.map(nm => {
          const inRoom = (sr.members || []).includes(nm);
          return `<div class="vault-row">
            <div class="flex items-center gap-8"><span class="avatar" style="width:32px;height:32px;font-size:11px;background:var(--accent);">${esc(nm.slice(0,2).toUpperCase())}</span><strong>${esc(nm)}</strong></div>
            <button type="button" class="btn ${inRoom ? 'btn-surface' : 'btn-accent'} btn-sm" data-sr-add="${esc(nm)}" ${inRoom ? 'disabled' : ''}>${inRoom ? 'In room ✓' : '+ Invite'}</button>
          </div>`;
        }).join('') : `<div class="card-flat subtle" style="text-align:center;padding:18px;">No mutual friends yet — follow back someone who follows you first!</div>`}
      </div>`);
    const cl = document.getElementById('clSrInv'); if (cl) cl.addEventListener('click', closeModal);
    document.querySelectorAll('[data-sr-add]').forEach(b => b.addEventListener('click', () => {
      const nm = b.dataset.srAdd;
      if (!state.studyRoom) state.studyRoom = { id: 'CV-' + Math.floor(1000 + Math.random()*9000), host: me || 'You', muted: false, members: [], mutedMembers: [] };
      if (!Array.isArray(state.studyRoom.members)) state.studyRoom.members = [];
      if (!state.studyRoom.members.includes(nm)) state.studyRoom.members.push(nm);
      saveState(); closeModal(); renderStudy(); toast(`Invited ${nm} to the Study Room!`);
    }));
  });

  // Participant click -> Mute or Kick (with "Are you sure?" confirmation)
  document.querySelectorAll('[data-sr-person]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.srPerson);
      const sr = state.studyRoom;
      if (!sr || !Array.isArray(sr.members) || !sr.members[idx]) return;
      const mem = sr.members[idx];
      if (!Array.isArray(sr.mutedMembers)) sr.mutedMembers = [];
      const isMuted = sr.mutedMembers.includes(mem);
      openModal(`<div class="modal-head"><h3>Manage ${esc(mem)}</h3><button class="icon-btn" id="clSrP">×</button></div>
        <div class="stack" style="gap:10px;">
          <button type="button" class="btn btn-surface" id="btnSrTogglePMute">${isMuted ? '🔊 Unmute ' + esc(mem) : '🔇 Mute ' + esc(mem)}</button>
          <button type="button" class="btn btn-danger" id="btnSrAskKick">🚪 Kick ${esc(mem)} from Room</button>
        </div>`);
      document.getElementById('clSrP').addEventListener('click', closeModal);
      document.getElementById('btnSrTogglePMute').addEventListener('click', () => {
        if (isMuted) sr.mutedMembers = sr.mutedMembers.filter(x => x !== mem);
        else sr.mutedMembers.push(mem);
        saveState(); closeModal(); renderStudy(); toast(isMuted ? `Unmuted ${mem}` : `Muted ${mem}`);
      });
      document.getElementById('btnSrAskKick').addEventListener('click', () => {
        openModal(`<div class="modal-head"><h3>Kick Participant?</h3><button class="icon-btn" id="clSrK">×</button></div>
          <p class="muted" style="margin:0 0 14px;">Are you sure you want to kick <strong>${esc(mem)}</strong> from this Study Room?</p>
          <div class="flex gap-8">
            <button type="button" class="btn btn-surface" id="btnSrCanK" style="flex:1;">Cancel</button>
            <button type="button" class="btn btn-danger" id="btnSrDoK" style="flex:1;">Yes, Kick</button>
          </div>`);
        document.getElementById('clSrK').addEventListener('click', closeModal);
        document.getElementById('btnSrCanK').addEventListener('click', closeModal);
        document.getElementById('btnSrDoK').addEventListener('click', () => {
          sr.members.splice(idx, 1);
          sr.mutedMembers = (sr.mutedMembers || []).filter(x => x !== mem);
          saveState(); closeModal(); renderStudy(); toast(`Kicked ${mem} from Study Room`);
        });
      });
    });
  });
}
