/* CampusVault: state.js */
/* CampusVault: state.js */
let state = loadState();
// Old "Instant Role Preview" sessions must not survive in visitors' browsers.
if (state.user && (state.user.isPreview || String(state.user.id).startsWith('preview-'))) {
  state.user = null; state.verifyStatus = 'none';
  state.profile = structuredClone(DEFAULT_STATE.profile);
}
// Remove the old sample exams that had no real PDF behind them.
state.resources = (state.resources || []).filter(r => !/^r([1-9]|1[01])$/.test(r.id));
function loadState() {
  try { const r = localStorage.getItem('campusvault_v5'); if (!r) return structuredClone(DEFAULT_STATE);
    const base = structuredClone(DEFAULT_STATE), saved = JSON.parse(r);
    return { ...base, ...saved, profile: { ...base.profile, ...(saved.profile || {}) } }; }
  catch { return structuredClone(DEFAULT_STATE); }
}
const saveState = () => { try { localStorage.setItem('campusvault_v5', JSON.stringify(state)); } catch { if (document.getElementById('toastWrap')) toast('Storage is full: recent changes will be lost on reload'); } };
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
const mj = (c = state.major) => MAJORS[c] || MAJORS.ST;
const findMod = id => { for (const m of Object.values(MAJORS)) { const f = m.modules.find(x => x.id === id); if (f) return { mod: f, major: m }; } return { mod: MAJORS.ST.modules[0], major: MAJORS.ST }; };

const timer = { mode: 'focus', total: 1500, left: 1500, running: false, id: null };
const fmtTime = sec => `${String(Math.floor(sec / 60)).padStart(2,'0')}:${String(sec % 60).padStart(2,'0')}`;
