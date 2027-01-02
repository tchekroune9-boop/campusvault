/* CampusVault: state.js */
/* CampusVault: state.js */
let state = loadState();
// Old "Instant Role Preview" sessions must not survive in visitors' browsers.
if (state.user && (state.user.isPreview || String(state.user.id).startsWith('preview-'))) {
  state.user = null; state.verifyStatus = 'none';
  state.profile = structuredClone(DEFAULT_STATE.profile);
}
if (typeof MAJORS !== 'undefined' && (!MAJORS[state.major])) state.major = 'ST';
if (typeof MAJORS !== 'undefined' && (!MAJORS[state.detailMajor])) state.detailMajor = state.major;
if (state.detailLevel !== 1 && state.detailLevel !== 2) state.detailLevel = 1;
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


// Algerian Darija profanity / insult filter (normalizes spacing, leet, and repeated chars)
const _CV_DZ_BAD_PATTERNS = [
  /\b(nik\s*mok|nikmok|nik\s*omok|nik\s*oumok|nik\s*ouk|nik\s*yemak|nique\s*ta\s*mere|ntm)\b/i,
  /\b(kahba|qahba|gaha?ba|9ahba|3ahira|sharmouta|charmouta)\b/i,
  /\b(zabi|zabbi|zbi|zebi|zeb|zobbi|zoub|terma|tremma|koss?|kous+ek|sorm|sormak)\b/i,
  /\b(weld\s*el?\s*kahba|weld\s*el?\s*9ahba|weld\s*el?\s*qahba|bent\s*el?\s*kahba|hmar|7mar|kelb|bgar|atay|3atay)\b/i,
  /\b(tfo+u?|tfou|tfi+|khra|5ra|khara|manyak|manyok|mnyek|mnayek|pd|enfoir[eé]|putain|salope|connard)\b/i,
  /(نيك\s*(امك|أمك|مك|يماك|ختك)|قحبة|قحبه|عاهرة|شرموطة|زبي|زب|ترمة|سرم|ولد\s*القحبة|بنت\s*القحبة|عطاي|منايك|منيوك|خرا|تفو)/i
];
function cvNormalizeForFilter(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[0]/g, 'o').replace(/[1]/g, 'i').replace(/[3]/g, 'a').replace(/[4]/g, 'a')
    .replace(/[5]/g, 'kh').replace(/[7]/g, 'h').replace(/[8]/g, 'gh').replace(/[9]/g, 'q')
    .replace(/(.)\1{2,}/g, '$1$1')
    .replace(/[_.*\-]+/g, ' ')
    .trim();
}
function cvHasBadAlgerianWord(text) {
  const norm = cvNormalizeForFilter(text);
  const raw = String(text || '');
  return _CV_DZ_BAD_PATTERNS.some(rx => rx.test(norm) || rx.test(raw));
}
function cvCheckBadWordsOrToast(text) {
  if (cvHasBadAlgerianWord(text)) {
    if (typeof toast === 'function') toast('🚫 Please keep CampusVault respectful — profanity is not allowed.');
    return true;
  }
  return false;
}

// Security Layer: strict URL & media sanitizers (blocks javascript:, vbscript:, data:image/svg+xml XSS)
function cvSafeUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (s.startsWith('/') && !s.startsWith('//')) return esc(s);
  try {
    const u = new URL(s, window.location.origin);
    if (u.protocol === 'https:' || u.protocol === 'http:') return esc(u.href);
  } catch (e) {}
  return '';
}
function cvSafeImgUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(s)) return esc(s);
  if (s.startsWith('/') && !s.startsWith('//')) return esc(s);
  try {
    const u = new URL(s, window.location.origin);
    if (u.protocol === 'https:' || u.protocol === 'http:') return esc(u.href);
  } catch (e) {}
  return '';
}
function cvSafeMediaUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^data:audio\/(mpeg|mp3|ogg|webm|wav|mp4|x-m4a);base64,[A-Za-z0-9+/=\s]+$/i.test(s)) return esc(s);
  if (/^blob:/i.test(s)) return esc(s);
  return cvSafeImgUrl(s);
}
