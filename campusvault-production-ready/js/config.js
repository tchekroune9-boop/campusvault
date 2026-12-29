/* CampusVault: config.js */
/* CampusVault: config.js */
const CV_SUPABASE_URL = 'https://zuyuhkxmglcdlpyehmhj.supabase.co';
const CV_SUPABASE_KEY = 'sb_publishable_MYBEvZ9dhPJVnRHhtyt_FQ_HaPe4KM0';
const CV_BUCKETS = { resources: 'resources', dm: 'dm-media', studentIds: 'student', avatars: 'avatars', stories: 'stories' };
const sb = (window.supabase && typeof window.supabase.createClient === 'function')
  ? window.supabase.createClient(CV_SUPABASE_URL, CV_SUPABASE_KEY)
  : null;
window.CV_SB = sb;
window.CV_BUCKETS = CV_BUCKETS;
const MAJORS = {
  ST: {
    code: 'ST', short: 'ST', color: '#2563EB', soft: '#EFF6FF', icon: '⚡',
    name: { en: 'Sciences & Technologie', fr: 'Sciences & Technologie', ar: 'علوم وتكنولوجيا' },
    desc: { en: 'Engineering foundations: mathematics, mechanics, chemistry, and intro computing.', fr: 'Bases d’ingénierie : maths, mécanique, chimie et informatique.', ar: 'أساسيات الهندسة: رياضيات، ميكانيك، كيمياء وإعلام آلي.' },
    modules: [
      {"id": "st-ana1", "sem": 1, "name": "Mathématiques 1", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Real numbers", "Sequences", "Limits and continuity", "Derivatives", "Elementary functions"]},
      {"id": "st-phy1", "sem": 1, "name": "Physique 1", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Vectors and dimensions", "Kinematics", "Dynamics", "Work and energy"]},
      {"id": "st-chi1", "sem": 1, "name": "Structure de la matière", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Atomic structure", "Periodic table", "Chemical bonding"]},
      {"id": "st-tpphy1", "sem": 1, "name": "TP Physique 1", "coef": 1, "cred": 2, "cc": 1, "td": false, "tp": true, "chapters": ["Lab work"]},
      {"id": "st-tpchi1", "sem": 1, "name": "TP Chimie 1", "coef": 1, "cred": 2, "cc": 1, "td": false, "tp": true, "chapters": ["Lab work"]},
      {"id": "st-inf1", "sem": 1, "name": "Informatique 1", "coef": 2, "cred": 4, "cc": 0.4, "td": false, "tp": true, "chapters": ["Number systems", "Algorithms", "Conditions and loops"]},
      {"id": "st-red", "sem": 1, "name": "Méthodologie de la rédaction", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "st-met1", "sem": 1, "name": "Les métiers en ST 1", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "st-lang1", "sem": 1, "name": "Langue étrangère 1", "coef": 2, "cred": 2, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "st-ana2", "sem": 2, "name": "Mathématiques 2", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Integrals", "Primitives", "Differential equations"]},
      {"id": "st-phy2", "sem": 2, "name": "Physique 2", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Electrostatics", "Conductors", "Electrokinetics", "Magnetism"]},
      {"id": "st-thermo", "sem": 2, "name": "Thermodynamique", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Basic concepts", "First law", "Second law"]},
      {"id": "st-tpphy2", "sem": 2, "name": "TP Physique 2", "coef": 1, "cred": 2, "cc": 1, "td": false, "tp": true, "chapters": ["Lab work"]},
      {"id": "st-tpchi2", "sem": 2, "name": "TP Chimie 2", "coef": 1, "cred": 2, "cc": 1, "td": false, "tp": true, "chapters": ["Lab work"]},
      {"id": "st-inf2", "sem": 2, "name": "Informatique 2", "coef": 2, "cred": 4, "cc": 0.4, "td": false, "tp": true, "chapters": ["Course", "Programming practice"]},
      {"id": "st-pres", "sem": 2, "name": "Méthodologie de la présentation", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "st-met2", "sem": 2, "name": "Les métiers en ST 2", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "st-lang2", "sem": 2, "name": "Langue étrangère 2", "coef": 2, "cred": 2, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]}
    ]
  },
  SM: {
    code: 'SM', short: 'SM', color: '#7C3AED', soft: '#F3E8FF', icon: '⚛️',
    name: { en: 'Sciences de la Matière', fr: 'Sciences de la Matière', ar: 'علوم المادة' },
    desc: { en: 'Core physics, quantum chemistry, thermodynamics, and analytical math.', fr: 'Physique, chimie quantique, thermodynamique et analyse.', ar: 'فيزياء، كيمياء كمومية، ديناميكا حرارية وتحليل.' },
    modules: [
      {"id": "sm-mat1", "sem": 1, "name": "Mathématiques 1 (Analyse et Algèbre)", "coef": 3, "cred": 6, "cc": 0.33, "td": true, "tp": false, "chapters": ["Sets and applications", "Functions and limits", "Continuity", "Vector spaces", "Linear maps"]},
      {"id": "sm-phy1", "sem": 1, "name": "Physique 1 (Mécanique du point)", "coef": 3, "cred": 6, "cc": 0.33, "td": true, "tp": false, "chapters": ["Math review", "Kinematics", "Dynamics", "Work and energy"]},
      {"id": "sm-chi1", "sem": 1, "name": "Chimie 1 (Structure de la matière)", "coef": 3, "cred": 6, "cc": 0.33, "td": true, "tp": false, "chapters": ["Atom structure", "Energy quantization", "Periodic table", "Chemical bond"]},
      {"id": "sm-tpmec", "sem": 1, "name": "TP Mécanique", "coef": 1, "cred": 2, "cc": 0.5, "td": false, "tp": true, "chapters": ["Lab work"]},
      {"id": "sm-tpchi1", "sem": 1, "name": "TP Chimie 1", "coef": 1, "cred": 2, "cc": 0.5, "td": false, "tp": true, "chapters": ["Lab work"]},
      {"id": "sm-inf1", "sem": 1, "name": "Informatique 1", "coef": 2, "cred": 4, "cc": 0.5, "td": false, "tp": true, "chapters": ["Office and Web", "Algorithms"]},
      {"id": "sm-dec1", "sem": 1, "name": "Matière découverte S1 (au choix)", "coef": 1, "cred": 2, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "sm-lang1", "sem": 1, "name": "Langue étrangère 1", "coef": 1, "cred": 2, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "sm-mat2", "sem": 2, "name": "Mathématiques 2 (Analyse et Algèbre)", "coef": 3, "cred": 6, "cc": 0.33, "td": true, "tp": false, "chapters": ["Derivatives and expansions", "Integrals", "Differential equations", "Matrices"]},
      {"id": "sm-phy2", "sem": 2, "name": "Physique 2 (Électricité)", "coef": 3, "cred": 6, "cc": 0.33, "td": true, "tp": false, "chapters": ["Electrostatics", "Conductors", "Electrokinetics", "Magnetostatics", "Induction"]},
      {"id": "sm-chi2", "sem": 2, "name": "Chimie 2 (Thermodynamique et cinétique)", "coef": 3, "cred": 6, "cc": 0.33, "td": true, "tp": false, "chapters": ["First law", "Second law", "Chemical kinetics"]},
      {"id": "sm-tpelec", "sem": 2, "name": "TP Électricité", "coef": 1, "cred": 2, "cc": 0.5, "td": false, "tp": true, "chapters": ["Lab work"]},
      {"id": "sm-tpchi2", "sem": 2, "name": "TP Chimie 2", "coef": 1, "cred": 2, "cc": 0.5, "td": false, "tp": true, "chapters": ["Lab work"]},
      {"id": "sm-inf2", "sem": 2, "name": "Informatique 2 (Programmation)", "coef": 2, "cred": 4, "cc": 0.5, "td": false, "tp": true, "chapters": ["Language basics", "Control structures", "Subprograms", "Matrices"]},
      {"id": "sm-dec2", "sem": 2, "name": "Matière découverte S2 (au choix)", "coef": 1, "cred": 2, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "sm-lang2", "sem": 2, "name": "Langue étrangère 2", "coef": 1, "cred": 2, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]}
    ]
  },
  SNV: {
    code: 'SNV', short: 'SNV', color: '#16A34A', soft: '#DCFCE7', icon: '🧬',
    name: { en: 'Sciences de la Nature et de la Vie', fr: 'Sciences de la Nature et de la Vie', ar: 'علوم الطبيعة والحياة' },
    desc: { en: 'Cell biology, organic chemistry, geology, and biophysics foundations.', fr: 'Biologie cellulaire, chimie organique, géologie et biophysique.', ar: 'بيولوجيا الخلية، كيمياء عضوية، جيولوجيا وفيزياء حيوية.' },
    modules: [
      {"id": "snv-chi1", "sem": 1, "name": "Chimie générale et organique", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": true, "chapters": ["Atoms and bonds", "Solutions", "Organic functions"]},
      {"id": "snv-bio1", "sem": 1, "name": "Biologie cellulaire", "coef": 4, "cred": 8, "cc": 0.4, "td": true, "tp": true, "chapters": ["Cell theory", "Plasma membrane", "Organelles", "Nucleus and mitosis"]},
      {"id": "snv-mat1", "sem": 1, "name": "Mathématiques et statistiques", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "snv-geo1", "sem": 1, "name": "Géologie", "coef": 3, "cred": 5, "cc": 0.4, "td": true, "tp": true, "chapters": ["Earth structure", "Minerals", "Rocks"]},
      {"id": "snv-tce1", "sem": 1, "name": "Techniques de communication 1 (français)", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "snv-mt1", "sem": 1, "name": "Méthode de travail et terminologie 1", "coef": 2, "cred": 2, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "snv-hist", "sem": 1, "name": "Histoire des sciences biologiques", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "snv-thermo", "sem": 2, "name": "Thermodynamique et chimie des solutions", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": true, "chapters": ["Thermodynamics", "Solutions"]},
      {"id": "snv-bv", "sem": 2, "name": "Biologie végétale", "coef": 3, "cred": 6, "cc": 0.4, "td": false, "tp": true, "chapters": ["Course", "Lab work"]},
      {"id": "snv-bio2", "sem": 2, "name": "Biologie animale", "coef": 3, "cred": 6, "cc": 0.4, "td": false, "tp": true, "chapters": ["Embryology", "Histology"]},
      {"id": "snv-phy", "sem": 2, "name": "Physique", "coef": 3, "cred": 5, "cc": 0.4, "td": true, "tp": true, "chapters": ["Course"]},
      {"id": "snv-tce2", "sem": 2, "name": "Techniques de communication 2 (anglais)", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "snv-imp", "sem": 2, "name": "Sciences de la vie et impacts socio-économiques", "coef": 2, "cred": 2, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "snv-mt2", "sem": 2, "name": "Méthode de travail et terminologie 2", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]}
    ]
  },
  INFO: {
    code: 'INFO', short: 'Info', color: '#F59E0B', soft: '#FEF3C7', icon: '💻',
    name: { en: 'Mathématiques et Informatique', fr: 'Mathématiques et Informatique', ar: 'إعلام آلي' },
    desc: { en: 'Algorithms, C programming, machine structure, and discrete algebra.', fr: 'Algorithmique, langage C, structure machine et algèbre.', ar: 'خوارزميات، لغة C، بنية الآلة والجبر.' },
    modules: [
      {"id": "inf-ana1", "sem": 1, "name": "Analyse 1", "coef": 4, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Real numbers", "Complex numbers", "Sequences", "Functions", "Derivatives", "Elementary functions"]},
      {"id": "inf-alg1", "sem": 1, "name": "Algèbre 1", "coef": 3, "cred": 5, "cc": 0.4, "td": true, "tp": false, "chapters": ["Logic", "Sets and maps", "Relations", "Algebraic structures", "Polynomials"]},
      {"id": "inf-asd1", "sem": 1, "name": "Algorithmique et structure de données 1", "coef": 4, "cred": 6, "cc": 0.4, "td": true, "tp": true, "chapters": ["Introduction", "Sequential algorithms", "Conditions", "Loops", "Subprograms", "Arrays and strings"]},
      {"id": "inf-sm1", "sem": 1, "name": "Structure machine", "coef": 3, "cred": 5, "cc": 0.4, "td": true, "tp": false, "chapters": ["Number systems", "Data representation", "Boolean algebra"]},
      {"id": "inf-oss", "sem": 1, "name": "Logiciels libres (Open source)", "coef": 2, "cred": 4, "cc": 0, "td": false, "tp": false, "chapters": ["IT basics", "Open source tools"]},
      {"id": "inf-ang", "sem": 1, "name": "Langue étrangère", "coef": 1, "cred": 2, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "inf-phy1", "sem": 1, "name": "Physique 1 ou Électronique (au choix)", "coef": 1, "cred": 2, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "inf-ana2", "sem": 2, "name": "Analyse 2", "coef": 4, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Limited expansions", "Integrals", "Differential equations"]},
      {"id": "inf-alg2", "sem": 2, "name": "Algèbre 2", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Vector spaces", "Linear maps", "Matrices", "Linear systems"]},
      {"id": "inf-asd2", "sem": 2, "name": "Algorithmique et structure de données 2", "coef": 3, "cred": 4, "cc": 0.4, "td": true, "tp": true, "chapters": ["Custom types", "Files", "Linked lists"]},
      {"id": "inf-prob", "sem": 2, "name": "Probabilités et statistique descriptive", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Statistics", "Data summaries", "Probability"]},
      {"id": "inf-ia", "sem": 2, "name": "Introduction à l’intelligence artificielle", "coef": 2, "cred": 4, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "inf-py", "sem": 2, "name": "Programmation Python", "coef": 3, "cred": 5, "cc": 0.4, "td": false, "tp": true, "chapters": ["Syntax", "Functions", "Data structures", "NumPy and Matplotlib"]},
      {"id": "inf-phy2", "sem": 2, "name": "Physique 2 (Électricité générale)", "coef": 2, "cred": 3, "cc": 0.4, "td": true, "tp": false, "chapters": ["Electrostatics", "Conductors", "Circuits", "Magnetostatics"]}
    ]
  },
  MED: {
    code: 'MED', short: 'Médecine', color: '#E11D48', soft: '#FFE4E6', icon: '🩺',
    name: { en: 'Médecine', fr: 'Médecine', ar: 'طب' },
    desc: { en: 'Anatomy, cytology, biochemistry, histology, and QCM exam banks.', fr: 'Anatomie, cytologie, biochimie, histologie et QCM.', ar: 'تشريح، علم الخلية، كيمياء حيوية، أنسجة وبنك QCM.' },
    modules: [
      {"id": "med-ana1", "sem": 0, "name": "Anatomie", "coef": 2, "cred": 0, "cc": 0, "td": false, "tp": true, "chapters": ["Generalities", "Upper limb", "Lower limb"]},
      {"id": "med-bioch1", "sem": 0, "name": "Biochimie", "coef": 2, "cred": 0, "cc": 0, "td": true, "tp": false, "chapters": ["Carbohydrates", "Lipids", "Amino acids and proteins", "Enzymes", "Bioenergetics", "Nucleic acids"]},
      {"id": "med-cyt1", "sem": 0, "name": "Cytologie", "coef": 2, "cred": 0, "cc": 0, "td": true, "tp": true, "chapters": ["Cell organization", "Study methods", "Membrane", "Cytoskeleton", "Endomembranes", "Mitochondria", "Nucleus and cycle"]},
      {"id": "med-bph", "sem": 0, "name": "Physique et Biophysique", "coef": 2, "cred": 0, "cc": 0, "td": true, "tp": true, "chapters": ["Course"]},
      {"id": "med-stat", "sem": 0, "name": "Biostatistique et Informatique", "coef": 2, "cred": 0, "cc": 0, "td": true, "tp": true, "chapters": ["Descriptive statistics", "Probability and tests", "Computing"]},
      {"id": "med-chim", "sem": 0, "name": "Chimie", "coef": 2, "cred": 0, "cc": 0, "td": true, "tp": true, "chapters": ["Structure of matter", "Chemical bonds", "Thermodynamics", "Solutions", "Kinetics", "Organic chemistry"]},
      {"id": "med-lang", "sem": 0, "name": "Langues", "coef": 2, "cred": 0, "cc": 0, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "med-emb", "sem": 1, "name": "Embryologie", "coef": 1, "cred": 0, "cc": 0, "td": false, "tp": true, "chapters": ["Gametogenesis", "Fertilization", "Weeks 1 to 4", "Fetal membranes"]},
      {"id": "med-ssh", "sem": 1, "name": "Santé, Société et Humanité", "coef": 1, "cred": 0, "cc": 0, "td": true, "tp": false, "chapters": ["History of medicine", "Ethics", "Public health", "Sociology"]},
      {"id": "med-hist2", "sem": 2, "name": "Histologie générale", "coef": 1, "cred": 0, "cc": 0, "td": true, "tp": true, "chapters": ["Epithelia", "Connective tissue", "Cartilage and bone", "Blood", "Muscle", "Nervous tissue"]},
      {"id": "med-phys", "sem": 2, "name": "Physiologie générale", "coef": 1, "cred": 0, "cc": 0, "td": true, "tp": true, "chapters": ["Cell membrane", "Internal environment", "Muscle", "Autonomic system", "Nutrition"]}
    ]
  }
};

function yearOptions() {
  const now = new Date().getFullYear();
  return [0, 1, 2, 3].map(i => `<option>${now - i}</option>`).join('');
}

const semLabel = sem => sem ? 'S' + sem : 'Annual';
const creditText = mod => mod.cred ? mod.cred + ' credits' : 'Annual system';
