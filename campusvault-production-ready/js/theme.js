/* CampusVault: theme.js */
/* CampusVault: theme.js */
let _previewThemeId = null;
function getThemeProgress(tid) {
  const refs = Number(state.referrals || 0);
  const mins = Number(state.minutesSpent || 0);
  const fols = Number(state.profile?.followersCount || 0);
  if (tid === 'classic') return { done: true, pct: 100, text: '1 / 1 (Default)' };
  if (tid === 'hollow') return { done: refs >= 5, pct: Math.min(100, Math.round((refs / 5) * 100)), text: `${refs} / 5 invites` };
  if (tid === 'anime') return { done: mins >= 60, pct: Math.min(100, Math.round((mins / 60) * 100)), text: `${mins} / 60 min on site` };
  if (tid === 'tomjerry') return { done: fols >= 1000, pct: Math.min(100, Math.round((fols / 1000) * 100)), text: `${fols} / 1,000 followers` };
  if (tid === 'midnight') return { done: mins >= 30, pct: Math.min(100, Math.round((mins / 30) * 100)), text: `${mins} / 30 min on site` };
  if (tid === 'emerald') return { done: refs >= 10, pct: Math.min(100, Math.round((refs / 10) * 100)), text: `${refs} / 10 invites` };
  if (tid === 'galaxy') return { done: fols >= 100, pct: Math.min(100, Math.round(fols / 100 * 100)), text: `${fols} / 100 followers` };
  if (tid === 'royal') return { done: fols >= 250, pct: Math.min(100, Math.round(fols / 250 * 100)), text: `${fols} / 250 followers` };
  if (tid === 'cyber') return { done: fols >= 500, pct: Math.min(100, Math.round(fols / 500 * 100)), text: `${fols} / 500 followers` };
  if (tid === 'inferno') return { done: fols >= 1000, pct: Math.min(100, Math.round(fols / 1000 * 100)), text: `${fols} / 1,000 followers` };
  return { done: false, pct: 0, text: '0 / 1' };
}
function applyTheme() {
  const m = mj();
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  if (state.theme !== 'dark' && state.theme !== 'light') state.theme = 'light';
  document.documentElement.setAttribute('data-theme', state.theme);
  const activeId = _previewThemeId || state.profile?.theme || 'classic';
  const root = document.documentElement.style;
  if (activeId === 'hollow') {
    root.setProperty('--accent', '#3B82F6'); root.setProperty('--accent-soft', state.theme === 'dark' ? '#1E3A8A55' : '#DBEAFE');
    root.setProperty('--bg', state.theme === 'dark' ? '#020617' : '#EFF6FF'); root.setProperty('--surface', state.theme === 'dark' ? '#0F172A' : '#FFFFFF');
  } else if (activeId === 'anime') {
    root.setProperty('--accent', '#E11D48'); root.setProperty('--accent-soft', state.theme === 'dark' ? '#BE123C44' : '#FFE4E6');
    root.setProperty('--bg', state.theme === 'dark' ? '#1C0D14' : '#FFF1F2'); root.setProperty('--surface', state.theme === 'dark' ? '#2A131E' : '#FFFFFF');
  } else if (activeId === 'tomjerry') {
    root.setProperty('--accent', '#D97706'); root.setProperty('--accent-soft', state.theme === 'dark' ? '#B4530944' : '#FEF3C7');
    root.setProperty('--bg', state.theme === 'dark' ? '#1B1608' : '#FEFCE8'); root.setProperty('--surface', state.theme === 'dark' ? '#27200C' : '#FFFFFF');
  } else if (activeId === 'midnight') {
    root.setProperty('--accent', '#0EA5E9'); root.setProperty('--accent-soft', state.theme === 'dark' ? '#0369A144' : '#E0F2FE');
    root.setProperty('--bg', '#09090B'); root.setProperty('--surface', '#18181B');
  } else if (activeId === 'emerald') {
    root.setProperty('--accent', '#059669'); root.setProperty('--accent-soft', state.theme === 'dark' ? '#04785744' : '#D1FAE5');
    root.setProperty('--bg', state.theme === 'dark' ? '#041A13' : '#ECFDF5'); root.setProperty('--surface', state.theme === 'dark' ? '#062C20' : '#FFFFFF');
  } else if (activeId === 'galaxy') {
    root.setProperty('--accent', '#8B5CF6'); root.setProperty('--accent-soft', '#8B5CF633'); root.setProperty('--bg', '#100D24'); root.setProperty('--surface', '#1C1738');
  } else if (activeId === 'royal') {
    root.setProperty('--accent', '#D97706'); root.setProperty('--accent-soft', '#D9770633'); root.setProperty('--bg', '#1B160B'); root.setProperty('--surface', '#2B2110');
  } else if (activeId === 'cyber') {
    root.setProperty('--accent', '#06B6D4'); root.setProperty('--accent-soft', '#06B6D433'); root.setProperty('--bg', '#08131C'); root.setProperty('--surface', '#102331');
  } else if (activeId === 'inferno') {
    root.setProperty('--accent', '#F97316'); root.setProperty('--accent-soft', '#F9731633'); root.setProperty('--bg', '#1D0B0B'); root.setProperty('--surface', '#301212');
  } else {
    root.removeProperty('--bg'); root.removeProperty('--surface');
    root.setProperty('--accent', m.color);
    root.setProperty('--accent-soft', state.theme === 'dark' ? m.color + '29' : m.soft);
  }
  document.querySelectorAll('#langSwitch button').forEach(b => b.classList.toggle('active', b.dataset.lang === state.lang));
}

function toast(msg) {
  const w = document.getElementById('toastWrap'); const el = document.createElement('div');
  el.className = 'toast'; el.textContent = msg; w.appendChild(el); setTimeout(() => el.remove(), 2200);
}
function requireAuth(cb) { if (state.user) { cb(); return; } toast('Sign in to interact'); openAuthModal(cb); }

function nav(view) {
  if (view !== 'profile') state.viewingPeer = null; state.view = view; saveState(); renderAll(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
function openMajorPage(code) { state.detailMajor = code; state.major = code; saveState(); nav('major-detail'); }
function openModulePage(modId, tab = 'courses') {
  const { major } = findMod(modId);
  state.detailMajor = major.code; state.major = major.code; state.detailMod = modId; state.modTab = tab;
  state.recentMods = [modId, ...state.recentMods.filter(x => x !== modId)].slice(0, 3);
  saveState(); nav('module-detail');
}
