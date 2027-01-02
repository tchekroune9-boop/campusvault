/* CampusVault: i18n.js */
/* CampusVault: i18n.js */
const I18N = {
  en: {
    grp_main: 'Main', grp_tools: 'Tools & You',
    home: 'Home', majors: 'Majors', vault: 'Vault', feed: 'Feed', messages: 'Chat',
    calc: 'XP Shop', study: 'Study Space', collections: 'Personal Space', profile: 'Profile', settings: 'Settings',
    signin: '→ Sign in', out: 'Out', new_post: '+ New Post',
    search_ph: 'Search majors, modules, people, PDFs...',
    lang_updated: 'Language switched to English'
  },
  fr: {
    grp_main: 'Principal', grp_tools: 'Outils & Profil',
    home: 'Accueil', majors: 'Filières', vault: 'Vault PDF', feed: 'Fil Campus', messages: 'Messages',
    calc: 'Boutique XP', study: 'Espace Étude', collections: 'Enregistrés', profile: 'Profil', settings: 'Paramètres',
    signin: '→ Connexion', out: 'Déco', new_post: '+ Publier',
    search_ph: 'Rechercher filières, modules, étudiants, PDF...',
    lang_updated: 'Langue changée en Français'
  },
  ar: {
    grp_main: 'الرئيسية', grp_tools: 'الأدوات وحسابك',
    home: 'الرئيسية', majors: 'التخصصات', vault: 'المكتبة', feed: 'المجتمع', messages: 'الدردشة',
    calc: 'متجر XP', study: 'فضاء الدراسة', collections: 'المحفوظات', profile: 'حسابي', settings: 'الإعدادات',
    signin: '← تسجيل الدخول', out: 'خروج', new_post: '+ منشور جديد',
    search_ph: 'ابحث عن تخصص، مقياس، طالب، أو ملف PDF...',
    lang_updated: 'تم تغيير اللغة إلى العربية'
  }
};
const t = k => (I18N[state.lang] && I18N[state.lang][k]) || I18N.en[k] || k;

// Lightweight phrase map for seamless EN / FR / AR across all views
const PHRASE_MAP = {
  fr: {
    'Explore Majors': 'Explorer les Filières',
    'Campus Stories · 24h': 'Stories Campus · 24h',
    'Trending on Campus': 'Tendances Campus',
    'Your Feed Score': 'Ton Score Fil',
    'Top 3 Right Now': 'Top 3 en Direct',
    'Academic Q&A': 'Questions & Réponses',
    'Student Communities': 'Communautés Étudiantes',
    'Campus Chat': 'Chat Campus',
    'Meet an L1 Student': 'Rencontrer un L1',
    'Saved Collections': 'Collections Enregistrées',
    'Notifications': 'Notifications',
    'Study Space': 'Espace Étude',
    'LMD Calculator': 'Classement & Boutique XP',
    'Recently Viewed Modules': 'Modules Récents',
    '7-Day Survival Pack': 'Pack Survie 7 Jours',
    'Create Post': 'Créer un Post',
    'Publish Post': 'Publier',
    'Settings & Support': 'Paramètres & Support',
    'Support & Tickets': 'Support & Tickets',
    'Change PFP': 'Changer Photo',
    'Mark all read': 'Tout marquer lu',
    'Share to Stories (24h)': 'Partager (24h)',
    'Follow': 'Suivre',
    'Following': 'Abonné',
    'Request Follow': 'Demander'
  },
  ar: {
    'Explore Majors': 'استكشف التخصصات',
    'Campus Stories · 24h': 'ستوري الجامعة · 24 ساعة',
    'Trending on Campus': 'الأكثر تداولاً',
    'Your Feed Score': 'نقاطك في المجتمع',
    'Top 3 Right Now': 'أفضل 3 الآن',
    'Academic Q&A': 'أسئلة وأجوبة دراسية',
    'Student Communities': 'مجموعات الطلبة',
    'Campus Chat': 'دردشة الجامعة',
    'Meet an L1 Student': 'تعرّف على طالب L1',
    'Saved Collections': 'المجموعات المحفوظة',
    'Notifications': 'الإشعارات',
    'Study Space': 'فضاء الدراسة',
    'LMD Calculator': 'المتصدرون ومتجر XP',
    'Recently Viewed Modules': 'آخر المقاييس التي فتحتها',
    '7-Day Survival Pack': 'حقيبة الإنقاذ (7 أيام)',
    'Create Post': 'إنشاء منشور',
    'Publish Post': 'نشر المنشور',
    'Settings & Support': 'الإعدادات والدعم',
    'Support & Tickets': 'الدعم والتذاكر',
    'Change PFP': 'تغيير الصورة',
    'Mark all read': 'تحديد الكل كمقروء',
    'Share to Stories (24h)': 'نشر الستوري (24 ساعة)',
    'Follow': 'متابعة',
    'Following': 'متابَع',
    'Request Follow': 'طلب متابعة'
  }
};

function applyLangPhrases() {
  const topBtn = document.getElementById('btnTopNewPost');
  if (topBtn) topBtn.textContent = t('new_post');
  const srBtn = document.getElementById('btnSearch');
  if (srBtn) {
    const sp = srBtn.querySelector('span');
    if (sp) sp.textContent = t('search_ph');
  }
  if (state.lang === 'en') return;
  const map = PHRASE_MAP[state.lang];
  if (!map) return;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  let node;
  while ((node = walker.nextNode())) {
    const raw = node.nodeValue;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > 48) continue;
    if (map[trimmed]) node.nodeValue = raw.replace(trimmed, map[trimmed]);
  }
}
