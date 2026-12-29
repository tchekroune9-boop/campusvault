/* CampusVault: exams.js */
/* CampusVault: exams.js */
// ADD EXAMS HERE: one line per PDF. Put the file in the "exams" folder.
// Module ids are listed in MODULES.md. Use simple file names without spaces.
// Example (remove the // to use it):
// { module: 'st-ana1', type: 'EXAM', year: 2025, title: 'Analyse 1 - EMD', file: 'exams/st-ana1-2025.pdf', correction: true },
const EXAMS = [
];

(function loadExams() {
  const list = EXAMS.map(x => {
    const { mod, major } = findMod(x.module);
    if (mod.id !== x.module) { console.warn('Unknown module id:', x.module); return null; }
    return { id: 'file:' + x.file, major: major.code, sem: mod.sem, modId: mod.id, type: x.type || 'EXAM', examType: x.examType || 'EMD', title: x.title, year: x.year, hasCorrection: !!x.correction, rating: '—', author: 'CampusVault', desc: x.title, pdfUrl: x.file, pdfName: x.file.split('/').pop() };
  }).filter(Boolean);
  state.resources = [...list, ...state.resources.filter(r => !String(r.id).startsWith('file:'))];
})();
