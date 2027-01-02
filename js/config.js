/* CampusVault: config.js */
const CV_SUPABASE_URL = 'https://zuyuhkxmglcdlpyehmhj.supabase.co';
const CV_SUPABASE_KEY = 'sb_publishable_MYBEvZ9dhPJVnRHhtyt_FQ_HaPe4KM0';
const CV_BUCKETS = { resources: 'resources', dm: 'dm-media', studentIds: 'student', avatars: 'avatars', stories: 'stories' };
const sb = (window.supabase && typeof window.supabase.createClient === 'function')
  ? window.supabase.createClient(CV_SUPABASE_URL, CV_SUPABASE_KEY)
  : null;
window.CV_SB = sb;
window.CV_BUCKETS = CV_BUCKETS;

const UNIVERSITIES = [
  { id: 'bejaia', name: 'Université Abderrahmane Mira de Béjaïa', short: 'Univ. Béjaïa', active: true }
];

const FACULTIES = [
  { id: 'tech', name: 'Technology & Sciences', short: 'Tech & Sci', icon: '⚡' },
  { id: 'exact', name: 'Exact Sciences & Computing', short: 'Exact Sci', icon: '💻' },
  { id: 'snv', name: 'Nature & Life Sciences', short: 'SNV', icon: '🧬' },
  { id: 'med', name: 'Medicine', short: 'Medicine', icon: '🩺' },
  { id: 'letters', name: 'Letters & Languages', short: 'Letters & Lang.', icon: '📚' },
  { id: 'law', name: 'Law & Political Sciences', short: 'Law', icon: '⚖️' },
  { id: 'segc', name: 'Economics, Management & Commerce', short: 'SEGC', icon: '📊' },
  { id: 'shs', name: 'Human & Social Sciences', short: 'SHS', icon: '🧠' }
];

const ACADEMIC_LEVELS = [
  { id: 1, code: 'L1', label: 'L1 – First Year', status: 'available' },
  { id: 2, code: 'L2', label: 'L2 – Second Year', status: 'coming_soon' }
];

const MAJORS = {
  ST: {
    code: 'ST', short: 'ST', color: '#2563EB', soft: '#EFF6FF', icon: '⚡',
    univ: 'bejaia', faculty: 'tech', curriculumVerified: true,
    name: { en: 'Sciences & Technologie', fr: 'Sciences & Technologie', ar: 'علوم وتكنولوجيا' },
    desc: { en: 'Engineering foundations: mathematics, mechanics, chemistry, and intro computing.', fr: 'Bases d’ingénierie : maths, mécanique, chimie et informatique.', ar: 'أساسيات الهندسة: رياضيات، ميكانيك، كيمياء وإعلام آلي.' },
    modules: [
      {"id": "st-ana1", "sem": 1, "level": 1, "name": "Mathématiques 1", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Real numbers", "Sequences", "Limits and continuity", "Derivatives", "Elementary functions"]},
      {"id": "st-phy1", "sem": 1, "level": 1, "name": "Physique 1", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Vectors and dimensions", "Kinematics", "Dynamics", "Work and energy"]},
      {"id": "st-chi1", "sem": 1, "level": 1, "name": "Structure de la matière", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Atomic structure", "Periodic table", "Chemical bonding"]},
      {"id": "st-tpphy1", "sem": 1, "level": 1, "name": "TP Physique 1", "coef": 1, "cred": 2, "cc": 1, "td": false, "tp": true, "chapters": ["Lab work"]},
      {"id": "st-tpchi1", "sem": 1, "level": 1, "name": "TP Chimie 1", "coef": 1, "cred": 2, "cc": 1, "td": false, "tp": true, "chapters": ["Lab work"]},
      {"id": "st-inf1", "sem": 1, "level": 1, "name": "Informatique 1", "coef": 2, "cred": 4, "cc": 0.4, "td": false, "tp": true, "chapters": ["Number systems", "Algorithms", "Conditions and loops"]},
      {"id": "st-red", "sem": 1, "level": 1, "name": "Méthodologie de la rédaction", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "st-met1", "sem": 1, "level": 1, "name": "Les métiers en ST 1", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "st-lang1", "sem": 1, "level": 1, "name": "Langue étrangère 1", "coef": 2, "cred": 2, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "st-ana2", "sem": 2, "level": 1, "name": "Mathématiques 2", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Integrals", "Primitives", "Differential equations"]},
      {"id": "st-phy2", "sem": 2, "level": 1, "name": "Physique 2", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Electrostatics", "Conductors", "Electrokinetics", "Magnetism"]},
      {"id": "st-thermo", "sem": 2, "level": 1, "name": "Thermodynamique", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Basic concepts", "First law", "Second law"]},
      {"id": "st-tpphy2", "sem": 2, "level": 1, "name": "TP Physique 2", "coef": 1, "cred": 2, "cc": 1, "td": false, "tp": true, "chapters": ["Lab work"]},
      {"id": "st-tpchi2", "sem": 2, "level": 1, "name": "TP Chimie 2", "coef": 1, "cred": 2, "cc": 1, "td": false, "tp": true, "chapters": ["Lab work"]},
      {"id": "st-inf2", "sem": 2, "level": 1, "name": "Informatique 2", "coef": 2, "cred": 4, "cc": 0.4, "td": false, "tp": true, "chapters": ["Course", "Programming practice"]},
      {"id": "st-pres", "sem": 2, "level": 1, "name": "Méthodologie de la présentation", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "st-met2", "sem": 2, "level": 1, "name": "Les métiers en ST 2", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "st-lang2", "sem": 2, "level": 1, "name": "Langue étrangère 2", "coef": 2, "cred": 2, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]}
    ]
  },
  INFO: {
    code: 'INFO', short: 'Info', color: '#F59E0B', soft: '#FEF3C7', icon: '💻',
    univ: 'bejaia', faculty: 'exact', curriculumVerified: true,
    name: { en: 'Informatique (Computer Science)', fr: 'Mathématiques et Informatique', ar: 'إعلام آلي' },
    desc: { en: 'Algorithms, C programming, machine structure, and discrete algebra.', fr: 'Algorithmique, langage C, structure machine et algèbre.', ar: 'خوارزميات، لغة C، بنية الآلة والجبر.' },
    modules: [
      {"id": "inf-ana1", "sem": 1, "level": 1, "name": "Analyse 1", "coef": 4, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Real numbers", "Complex numbers", "Sequences", "Functions", "Derivatives", "Elementary functions"]},
      {"id": "inf-alg1", "sem": 1, "level": 1, "name": "Algèbre 1", "coef": 3, "cred": 5, "cc": 0.4, "td": true, "tp": false, "chapters": ["Logic", "Sets and maps", "Relations", "Algebraic structures", "Polynomials"]},
      {"id": "inf-asd1", "sem": 1, "level": 1, "name": "Algorithmique et structure de données 1", "coef": 4, "cred": 6, "cc": 0.4, "td": true, "tp": true, "chapters": ["Introduction", "Sequential algorithms", "Conditions", "Loops", "Subprograms", "Arrays and strings"]},
      {"id": "inf-sm1", "sem": 1, "level": 1, "name": "Structure machine", "coef": 3, "cred": 5, "cc": 0.4, "td": true, "tp": false, "chapters": ["Number systems", "Data representation", "Boolean algebra"]},
      {"id": "inf-oss", "sem": 1, "level": 1, "name": "Logiciels libres (Open source)", "coef": 2, "cred": 4, "cc": 0, "td": false, "tp": false, "chapters": ["IT basics", "Open source tools"]},
      {"id": "inf-ang", "sem": 1, "level": 1, "name": "Langue étrangère", "coef": 1, "cred": 2, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "inf-phy1", "sem": 1, "level": 1, "name": "Physique 1 ou Électronique (au choix)", "coef": 1, "cred": 2, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "inf-ana2", "sem": 2, "level": 1, "name": "Analyse 2", "coef": 4, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Limited expansions", "Integrals", "Differential equations"]},
      {"id": "inf-alg2", "sem": 2, "level": 1, "name": "Algèbre 2", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Vector spaces", "Linear maps", "Matrices", "Linear systems"]},
      {"id": "inf-asd2", "sem": 2, "level": 1, "name": "Algorithmique et structure de données 2", "coef": 3, "cred": 4, "cc": 0.4, "td": true, "tp": true, "chapters": ["Custom types", "Files", "Linked lists"]},
      {"id": "inf-prob", "sem": 2, "level": 1, "name": "Probabilités et statistique descriptive", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Statistics", "Data summaries", "Probability"]},
      {"id": "inf-ia", "sem": 2, "level": 1, "name": "Introduction à l’intelligence artificielle", "coef": 2, "cred": 4, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "inf-py", "sem": 2, "level": 1, "name": "Programmation Python", "coef": 3, "cred": 5, "cc": 0.4, "td": false, "tp": true, "chapters": ["Syntax", "Functions", "Data structures", "NumPy and Matplotlib"]},
      {"id": "inf-phy2", "sem": 2, "level": 1, "name": "Physique 2 (Électricité générale)", "coef": 2, "cred": 3, "cc": 0.4, "td": true, "tp": false, "chapters": ["Electrostatics", "Conductors", "Circuits", "Magnetostatics"]}
    ]
  },
  SNV: {
    code: 'SNV', short: 'SNV', color: '#16A34A', soft: '#DCFCE7', icon: '🧬',
    univ: 'bejaia', faculty: 'snv', curriculumVerified: true,
    name: { en: 'Biology (SNV)', fr: 'Sciences de la Nature et de la Vie', ar: 'علوم الطبيعة والحياة' },
    desc: { en: 'Cell biology, organic chemistry, geology, and biophysics foundations.', fr: 'Biologie cellulaire, chimie organique, géologie et biophysique.', ar: 'بيولوجيا الخلية، كيمياء عضوية، جيولوجيا وفيزياء حيوية.' },
    modules: [
      {"id": "snv-chi1", "sem": 1, "level": 1, "name": "Chimie générale et organique", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": true, "chapters": ["Atoms and bonds", "Solutions", "Organic functions"]},
      {"id": "snv-bio1", "sem": 1, "level": 1, "name": "Biologie cellulaire", "coef": 4, "cred": 8, "cc": 0.4, "td": true, "tp": true, "chapters": ["Cell theory", "Plasma membrane", "Organelles", "Nucleus and mitosis"]},
      {"id": "snv-mat1", "sem": 1, "level": 1, "name": "Mathématiques et statistiques", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "snv-geo1", "sem": 1, "level": 1, "name": "Géologie", "coef": 3, "cred": 5, "cc": 0.4, "td": true, "tp": true, "chapters": ["Earth structure", "Minerals", "Rocks"]},
      {"id": "snv-tce1", "sem": 1, "level": 1, "name": "Techniques de communication 1 (français)", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "snv-mt1", "sem": 1, "level": 1, "name": "Méthode de travail et terminologie 1", "coef": 2, "cred": 2, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "snv-hist", "sem": 1, "level": 1, "name": "Histoire des sciences biologiques", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "snv-thermo", "sem": 2, "level": 1, "name": "Thermodynamique et chimie des solutions", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": true, "chapters": ["Thermodynamics", "Solutions"]},
      {"id": "snv-bv", "sem": 2, "level": 1, "name": "Biologie végétale", "coef": 3, "cred": 6, "cc": 0.4, "td": false, "tp": true, "chapters": ["Course", "Lab work"]},
      {"id": "snv-bio2", "sem": 2, "level": 1, "name": "Biologie animale", "coef": 3, "cred": 6, "cc": 0.4, "td": false, "tp": true, "chapters": ["Embryology", "Histology"]},
      {"id": "snv-phy", "sem": 2, "level": 1, "name": "Physique", "coef": 3, "cred": 5, "cc": 0.4, "td": true, "tp": true, "chapters": ["Course"]},
      {"id": "snv-tce2", "sem": 2, "level": 1, "name": "Techniques de communication 2 (anglais)", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "snv-imp", "sem": 2, "level": 1, "name": "Sciences de la vie et impacts socio-économiques", "coef": 2, "cred": 2, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "snv-mt2", "sem": 2, "level": 1, "name": "Méthode de travail et terminologie 2", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]}
    ]
  },
  SM: {
    code: 'SM', short: 'SM', color: '#7C3AED', soft: '#F3E8FF', icon: '⚛️',
    univ: 'bejaia', faculty: 'exact', curriculumVerified: true,
    name: { en: 'Material Sciences (SM)', fr: 'Sciences de la Matière', ar: 'علوم المادة' },
    desc: { en: 'Core physics, quantum chemistry, thermodynamics, and analytical math.', fr: 'Physique, chimie quantique, thermodynamique et analyse.', ar: 'فيزياء، كيمياء كمومية، ديناميكا حرارية وتحليل.' },
    modules: [
      {"id": "sm-mat1", "sem": 1, "level": 1, "name": "Mathématiques 1 (Analyse et Algèbre)", "coef": 3, "cred": 6, "cc": 0.33, "td": true, "tp": false, "chapters": ["Sets and applications", "Functions and limits", "Continuity", "Vector spaces", "Linear maps"]},
      {"id": "sm-phy1", "sem": 1, "level": 1, "name": "Physique 1 (Mécanique du point)", "coef": 3, "cred": 6, "cc": 0.33, "td": true, "tp": false, "chapters": ["Math review", "Kinematics", "Dynamics", "Work and energy"]},
      {"id": "sm-chi1", "sem": 1, "level": 1, "name": "Chimie 1 (Structure de la matière)", "coef": 3, "cred": 6, "cc": 0.33, "td": true, "tp": false, "chapters": ["Atom structure", "Energy quantization", "Periodic table", "Chemical bond"]},
      {"id": "sm-tpmec", "sem": 1, "level": 1, "name": "TP Mécanique", "coef": 1, "cred": 2, "cc": 0.5, "td": false, "tp": true, "chapters": ["Lab work"]},
      {"id": "sm-tpchi1", "sem": 1, "level": 1, "name": "TP Chimie 1", "coef": 1, "cred": 2, "cc": 0.5, "td": false, "tp": true, "chapters": ["Lab work"]},
      {"id": "sm-inf1", "sem": 1, "level": 1, "name": "Informatique 1", "coef": 2, "cred": 4, "cc": 0.5, "td": false, "tp": true, "chapters": ["Office and Web", "Algorithms"]},
      {"id": "sm-dec1", "sem": 1, "level": 1, "name": "Matière découverte S1 (au choix)", "coef": 1, "cred": 2, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "sm-lang1", "sem": 1, "level": 1, "name": "Langue étrangère 1", "coef": 1, "cred": 2, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "sm-mat2", "sem": 2, "level": 1, "name": "Mathématiques 2 (Analyse et Algèbre)", "coef": 3, "cred": 6, "cc": 0.33, "td": true, "tp": false, "chapters": ["Derivatives and expansions", "Integrals", "Differential equations", "Matrices"]},
      {"id": "sm-phy2", "sem": 2, "level": 1, "name": "Physique 2 (Électricité)", "coef": 3, "cred": 6, "cc": 0.33, "td": true, "tp": false, "chapters": ["Electrostatics", "Conductors", "Electrokinetics", "Magnetostatics", "Induction"]},
      {"id": "sm-chi2", "sem": 2, "level": 1, "name": "Chimie 2 (Thermodynamique et cinétique)", "coef": 3, "cred": 6, "cc": 0.33, "td": true, "tp": false, "chapters": ["First law", "Second law", "Chemical kinetics"]},
      {"id": "sm-tpelec", "sem": 2, "level": 1, "name": "TP Électricité", "coef": 1, "cred": 2, "cc": 0.5, "td": false, "tp": true, "chapters": ["Lab work"]},
      {"id": "sm-tpchi2", "sem": 2, "level": 1, "name": "TP Chimie 2", "coef": 1, "cred": 2, "cc": 0.5, "td": false, "tp": true, "chapters": ["Lab work"]},
      {"id": "sm-inf2", "sem": 2, "level": 1, "name": "Informatique 2 (Programmation)", "coef": 2, "cred": 4, "cc": 0.5, "td": false, "tp": true, "chapters": ["Language basics", "Control structures", "Subprograms", "Matrices"]},
      {"id": "sm-dec2", "sem": 2, "level": 1, "name": "Matière découverte S2 (au choix)", "coef": 1, "cred": 2, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "sm-lang2", "sem": 2, "level": 1, "name": "Langue étrangère 2", "coef": 1, "cred": 2, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]}
    ]
  },
  MED: {
    code: 'MED', short: 'Médecine', color: '#E11D48', soft: '#FFE4E6', icon: '🩺',
    univ: 'bejaia', faculty: 'med', curriculumVerified: true,
    name: { en: 'Médecine', fr: 'Médecine', ar: 'طب' },
    desc: { en: 'Anatomy, cytology, biochemistry, histology, and QCM exam banks.', fr: 'Anatomie, cytologie, biochimie, histologie et QCM.', ar: 'تشريح، علم الخلية، كيمياء حيوية، أنسجة وبنك QCM.' },
    modules: [
      {"id": "med-ana1", "sem": 0, "level": 1, "name": "Anatomie", "coef": 2, "cred": 0, "cc": 0, "td": false, "tp": true, "chapters": ["Generalities", "Upper limb", "Lower limb"]},
      {"id": "med-bioch1", "sem": 0, "level": 1, "name": "Biochimie", "coef": 2, "cred": 0, "cc": 0, "td": true, "tp": false, "chapters": ["Carbohydrates", "Lipids", "Amino acids and proteins", "Enzymes", "Bioenergetics", "Nucleic acids"]},
      {"id": "med-cyt1", "sem": 0, "level": 1, "name": "Cytologie", "coef": 2, "cred": 0, "cc": 0, "td": true, "tp": true, "chapters": ["Cell organization", "Study methods", "Membrane", "Cytoskeleton", "Endomembranes", "Mitochondria", "Nucleus and cycle"]},
      {"id": "med-bph", "sem": 0, "level": 1, "name": "Physique et Biophysique", "coef": 2, "cred": 0, "cc": 0, "td": true, "tp": true, "chapters": ["Course"]},
      {"id": "med-stat", "sem": 0, "level": 1, "name": "Biostatistique et Informatique", "coef": 2, "cred": 0, "cc": 0, "td": true, "tp": true, "chapters": ["Descriptive statistics", "Probability and tests", "Computing"]},
      {"id": "med-chim", "sem": 0, "level": 1, "name": "Chimie", "coef": 2, "cred": 0, "cc": 0, "td": true, "tp": true, "chapters": ["Structure of matter", "Chemical bonds", "Thermodynamics", "Solutions", "Kinetics", "Organic chemistry"]},
      {"id": "med-lang", "sem": 0, "level": 1, "name": "Langues", "coef": 2, "cred": 0, "cc": 0, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "med-emb", "sem": 1, "level": 1, "name": "Embryologie", "coef": 1, "cred": 0, "cc": 0, "td": false, "tp": true, "chapters": ["Gametogenesis", "Fertilization", "Weeks 1 to 4", "Fetal membranes"]},
      {"id": "med-ssh", "sem": 1, "level": 1, "name": "Santé, Société et Humanité", "coef": 1, "cred": 0, "cc": 0, "td": true, "tp": false, "chapters": ["History of medicine", "Ethics", "Public health", "Sociology"]},
      {"id": "med-hist2", "sem": 2, "level": 1, "name": "Histologie générale", "coef": 1, "cred": 0, "cc": 0, "td": true, "tp": true, "chapters": ["Epithelia", "Connective tissue", "Cartilage and bone", "Blood", "Muscle", "Nervous tissue"]},
      {"id": "med-phys", "sem": 2, "level": 1, "name": "Physiologie générale", "coef": 1, "cred": 0, "cc": 0, "td": true, "tp": true, "chapters": ["Cell membrane", "Internal environment", "Muscle", "Autonomic system", "Nutrition"]}
    ]
  },
  SEGC: {
    code: 'SEGC', short: 'SEGC', color: '#0F766E', soft: '#CCFBF1', icon: '📊',
    univ: 'bejaia', faculty: 'segc', curriculumVerified: true,
    curriculumNote: 'Official University of Béjaïa 2026–2027 Guide de l’étudiant (17 coef / 30 credits per semester).',
    name: { en: 'Economics, Management & Commercial Sciences (SEGC)', fr: 'Sciences Économiques, de Gestion et Commerciales', ar: 'علوم اقتصادية وتسيير وتجارية' },
    desc: { en: 'Financial accounting, microeconomics, mathematics, statistics, Python, and commercial law.', fr: 'Comptabilité financière, microéconomie, mathématiques, statistiques et droit.', ar: 'محاسبة مالية، اقتصاد جزئي، رياضيات، إحصاء وقانون.' },
    modules: [
      {"id": "segc-cf1", "sem": 1, "level": 1, "name": "Comptabilité financière I", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course & TD"]},
      {"id": "segc-mic1", "sem": 1, "level": 1, "name": "Microéconomie I", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course & TD"]},
      {"id": "segc-ieco", "sem": 1, "level": 1, "name": "Introduction à l'économie", "coef": 2, "cred": 5, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "segc-mat1", "sem": 1, "level": 1, "name": "Mathématiques I", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course & TD"]},
      {"id": "segc-stat1", "sem": 1, "level": 1, "name": "Statistiques I", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Descriptive statistics", "Distributions", "Dispersion", "Indices", "Correlation"]},
      {"id": "segc-soc", "sem": 1, "level": 1, "name": "Introduction à la Sociologie des organisations", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "segc-py1", "sem": 1, "level": 1, "name": "Fondement de la programmation Python I", "coef": 1, "cred": 1, "cc": 0.4, "td": false, "tp": true, "chapters": ["Python basics"]},
      {"id": "segc-idroit", "sem": 1, "level": 1, "name": "Introduction au Droit", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "segc-halg", "sem": 1, "level": 1, "name": "Histoire de l'Algérie", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "segc-ang1", "sem": 1, "level": 1, "name": "Anglais académique", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "segc-cf2", "sem": 2, "level": 1, "name": "Comptabilité financière II", "coef": 3, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course & TD"]},
      {"id": "segc-mic2", "sem": 2, "level": 1, "name": "Microéconomie II", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course & TD"]},
      {"id": "segc-ecoent", "sem": 2, "level": 1, "name": "Économie de l'entreprise", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "segc-hpe", "sem": 2, "level": 1, "name": "Histoire de la pensée économique", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course"]},
      {"id": "segc-mat2", "sem": 2, "level": 1, "name": "Mathématiques II", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course & TD"]},
      {"id": "segc-stat2", "sem": 2, "level": 1, "name": "Statistiques II", "coef": 2, "cred": 4, "cc": 0.4, "td": true, "tp": false, "chapters": ["Course & TD"]},
      {"id": "segc-py2", "sem": 2, "level": 1, "name": "Fondement de la programmation Python II", "coef": 1, "cred": 1, "cc": 0.4, "td": false, "tp": true, "chapters": ["Python practice"]},
      {"id": "segc-dcom", "sem": 2, "level": 1, "name": "Droit Commercial", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "segc-cit", "sem": 2, "level": 1, "name": "Patriotisme et citoyenneté", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]},
      {"id": "segc-ang2", "sem": 2, "level": 1, "name": "Terminologie économique en anglais", "coef": 1, "cred": 1, "cc": 0, "td": false, "tp": false, "chapters": ["Course"]}
    ]
  },
  ENG: {
    code: 'ENG', short: 'English', color: '#4F46E5', soft: '#EEF2FF', icon: '🇬🇧',
    univ: 'bejaia', faculty: 'letters', curriculumVerified: false,
    curriculumNote: 'Awaiting official University of Béjaïa L1 departmental verification (standard Algerian LMD core shown).',
    name: { en: 'English Language & Literature', fr: 'Langue et Littérature Anglaises', ar: 'اللغة والأدب الإنجليزي' },
    desc: { en: 'Written & oral expression, grammar, phonetics, linguistics, and literary texts.', fr: 'Expression écrite et orale, grammaire, phonétique et linguistique.', ar: 'التعبير الكتابي والشفهي، القواعد، الصوتيات واللسانيات.' },
    modules: [
      {"id": "eng-we1", "sem": 1, "level": 1, "name": "Comprehension & Written Expression 1", "coef": 2, "cred": 4, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "eng-oe1", "sem": 1, "level": 1, "name": "Comprehension & Oral Expression 1", "coef": 2, "cred": 4, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "eng-gr1", "sem": 1, "level": 1, "name": "Grammar 1", "coef": 2, "cred": 4, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "eng-ph1", "sem": 1, "level": 1, "name": "Phonetics 1", "coef": 1, "cred": 2, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "eng-ling1", "sem": 1, "level": 1, "name": "Linguistics 1", "coef": 1, "cred": 2, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "eng-we2", "sem": 2, "level": 1, "name": "Comprehension & Written Expression 2", "coef": 2, "cred": 4, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "eng-oe2", "sem": 2, "level": 1, "name": "Comprehension & Oral Expression 2", "coef": 2, "cred": 4, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "eng-gr2", "sem": 2, "level": 1, "name": "Grammar 2", "coef": 2, "cred": 4, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "eng-ph2", "sem": 2, "level": 1, "name": "Phonetics 2", "coef": 1, "cred": 2, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "eng-ling2", "sem": 2, "level": 1, "name": "Linguistics 2", "coef": 1, "cred": 2, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]}
    ]
  },
  FR: {
    code: 'FR', short: 'Français', color: '#DB2777', soft: '#FCE7F3', icon: '🇫🇷',
    univ: 'bejaia', faculty: 'letters', curriculumVerified: false,
    curriculumNote: 'Awaiting official University of Béjaïa L1 departmental verification (Initiation à la linguistique verified on Béjaïa e-learning).',
    name: { en: 'French Language & Literature', fr: 'Langue et Littérature Françaises', ar: 'اللغة والأدب الفرنسي' },
    desc: { en: 'Written & oral comprehension, grammar, phonetics, linguistics, and literary texts.', fr: 'Compréhension écrite/orale, grammaire, phonétique, linguistique et littérature.', ar: 'فهم وتعبير كتابي وشفهي، قواعد، صوتيات، لسانيات ونصوص أدبية.' },
    modules: [
      {"id": "fr-cee1", "sem": 1, "level": 1, "name": "Compréhension et expression écrite 1", "coef": 2, "cred": 4, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "fr-ceo1", "sem": 1, "level": 1, "name": "Compréhension et expression orale 1", "coef": 2, "cred": 4, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "fr-gr1", "sem": 1, "level": 1, "name": "Grammaire de la langue d'étude 1", "coef": 2, "cred": 4, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "fr-ph1", "sem": 1, "level": 1, "name": "Phonétique corrective et articulatoire 1", "coef": 1, "cred": 2, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "fr-ling1", "sem": 1, "level": 1, "name": "Initiation à la linguistique", "coef": 1, "cred": 2, "cc": 1, "td": true, "tp": false, "chapters": ["Langage et langue", "Histoire de la linguistique", "Linguistique saussurienne"]},
      {"id": "fr-lit1", "sem": 1, "level": 1, "name": "Initiation aux textes littéraires", "coef": 1, "cred": 2, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "fr-civ1", "sem": 1, "level": 1, "name": "Culture(s) / Civilisation(s) de la langue 1", "coef": 1, "cred": 2, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "fr-cee2", "sem": 2, "level": 1, "name": "Compréhension et expression écrite 2", "coef": 2, "cred": 4, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "fr-ceo2", "sem": 2, "level": 1, "name": "Compréhension et expression orale 2", "coef": 2, "cred": 4, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "fr-gr2", "sem": 2, "level": 1, "name": "Grammaire de la langue d'étude 2", "coef": 2, "cred": 4, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "fr-ph2", "sem": 2, "level": 1, "name": "Phonétique corrective et articulatoire 2", "coef": 1, "cred": 2, "cc": 0.5, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "fr-ling2", "sem": 2, "level": 1, "name": "Initiation à la linguistique 2", "coef": 1, "cred": 2, "cc": 1, "td": true, "tp": false, "chapters": ["De la grammaire à la linguistique moderne"]}
    ]
  },
  AR: {
    code: 'AR', short: 'العربية', color: '#B45309', soft: '#FEF3C7', icon: '📖',
    univ: 'bejaia', faculty: 'letters', curriculumVerified: false,
    curriculumNote: 'Module list awaiting official University of Béjaïa L1 verification.',
    name: { en: 'Arabic Language & Literature', fr: 'Langue et Littérature Arabes', ar: 'اللغة والأدب العربي' },
    desc: { en: 'Curriculum awaiting official University of Béjaïa L1 verification.', fr: 'Programme en attente de vérification officielle (Université de Béjaïa).', ar: 'البرنامج قيد التحقق الرسمي من جامعة بجاية.' },
    modules: []
  },
  LAW: {
    code: 'LAW', short: 'Droit', color: '#334155', soft: '#E2E8F0', icon: '⚖️',
    univ: 'bejaia', faculty: 'law', curriculumVerified: false,
    curriculumNote: 'Awaiting official University of Béjaïa L1 verification (Introduction aux sciences juridiques & Droit commercial verified on Béjaïa e-learning).',
    name: { en: 'Law & Legal Sciences', fr: 'Droit et Sciences Juridiques', ar: 'الحقوق والعلوم القانونية' },
    desc: { en: 'Introduction to legal sciences, constitutional law, judicial organization, and commercial law.', fr: 'Introduction aux sciences juridiques, droit constitutionnel et droit commercial.', ar: 'المدخل إلى العلوم القانونية، القانون الدستوري والتنظيم القضائي.' },
    modules: [
      {"id": "law-isj", "sem": 1, "level": 1, "name": "Introduction aux sciences juridiques (المدخل إلى العلوم القانونية)", "coef": 2, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Notion de droit", "Règle de droit", "Sources du droit", "Application de la loi", "Droits subjectifs"]},
      {"id": "law-const1", "sem": 1, "level": 1, "name": "Droit constitutionnel (القانون الدستوري)", "coef": 2, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "law-hist", "sem": 1, "level": 1, "name": "Histoire des systèmes juridiques (تاريخ النظم القانونية)", "coef": 1, "cred": 3, "cc": 0, "td": false, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "law-meth", "sem": 1, "level": 1, "name": "Méthodologie des sciences juridiques (منهجية العلوم القانونية)", "coef": 1, "cred": 3, "cc": 0.4, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "law-com", "sem": 2, "level": 1, "name": "Droit commercial (القانون التجاري)", "coef": 2, "cred": 5, "cc": 0.4, "td": true, "tp": false, "chapters": ["Notion de droit commercial", "Actes de commerce", "Le commerçant", "Sociétés commerciales"]},
      {"id": "law-const2", "sem": 2, "level": 1, "name": "Droit constitutionnel 2 (القانون الدستوري 2)", "coef": 2, "cred": 6, "cc": 0.4, "td": true, "tp": false, "chapters": ["Séparation des pouvoirs", "Systèmes politiques"]},
      {"id": "law-orgj", "sem": 2, "level": 1, "name": "Organisation judiciaire (التنظيم القضائي)", "coef": 1, "cred": 3, "cc": 0, "td": false, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "law-adm", "sem": 2, "level": 1, "name": "Droit administratif (القانون الإداري)", "coef": 2, "cred": 5, "cc": 0.4, "td": true, "tp": false, "chapters": ["Awaiting verification"]}
    ]
  },
  SHS: {
    code: 'SHS', short: 'SHS', color: '#0891B2', soft: '#CFFAFE', icon: '🧠',
    univ: 'bejaia', faculty: 'shs', curriculumVerified: false,
    curriculumNote: 'Awaiting official University of Béjaïa L1 departmental verification (core Algerian LMD SHS socle commun shown).',
    name: { en: 'Human & Social Sciences (SHS)', fr: 'Sciences Humaines et Sociales', ar: 'العلوم الإنسانية والاجتماعية' },
    desc: { en: 'Foundations in psychology, sociology, philosophy, epistemology, and education sciences.', fr: 'Bases en psychologie, sociologie, philosophie, épistémologie et sciences de l’éducation.', ar: 'مدخل إلى علم النفس، علم الاجتماع، الفلسفة وعلوم التربية.' },
    modules: [
      {"id": "shs-psy", "sem": 1, "level": 1, "name": "Introduction à la psychologie (مدخل إلى علم النفس)", "coef": 2, "cred": 5, "cc": 0.4, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "shs-soc", "sem": 1, "level": 1, "name": "Introduction à la sociologie (مدخل إلى علم الاجتماع)", "coef": 2, "cred": 5, "cc": 0.4, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "shs-phil", "sem": 1, "level": 1, "name": "Introduction à la philosophie (مدخل إلى الفلسفة)", "coef": 1, "cred": 3, "cc": 0, "td": false, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "shs-epis", "sem": 1, "level": 1, "name": "Épistémologie des sciences sociales (إبستيمولوجيا العلوم الاجتماعية)", "coef": 1, "cred": 3, "cc": 0, "td": false, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "shs-edu", "sem": 2, "level": 1, "name": "Introduction aux sciences de l'éducation (مدخل إلى علوم التربية)", "coef": 2, "cred": 5, "cc": 0.4, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "shs-anth", "sem": 2, "level": 1, "name": "Introduction à l'anthropologie (مدخل إلى الأنثروبولوجيا)", "coef": 2, "cred": 5, "cc": 0.4, "td": true, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "shs-demo", "sem": 2, "level": 1, "name": "Introduction à la démographie (مدخل إلى علم السكان)", "coef": 1, "cred": 3, "cc": 0, "td": false, "tp": false, "chapters": ["Awaiting verification"]},
      {"id": "shs-ortho", "sem": 2, "level": 1, "name": "Introduction à l'orthophonie (مدخل إلى الأرطوفونيا)", "coef": 1, "cred": 3, "cc": 0, "td": false, "tp": false, "chapters": ["Awaiting verification"]}
    ]
  }
};

function yearOptions() {
  const now = new Date().getFullYear();
  return [0, 1, 2, 3].map(i => `<option>${now - i}</option>`).join('');
}

const semLabel = sem => sem ? 'S' + sem : 'Annual';
const creditText = mod => mod.cred ? mod.cred + ' credits' : 'Annual system';
const getFaculty = id => FACULTIES.find(f => f.id === id) || FACULTIES[0];
const getUniversity = id => UNIVERSITIES.find(u => u.id === id) || UNIVERSITIES[0];
