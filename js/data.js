/* CampusVault: data.js */
/* CampusVault: data.js */
const DEFAULT_STORIES = [];

const DEFAULT_RESOURCES = [];

const DEFAULT_POSTS = [];

const DEFAULT_QA = [];

const DEFAULT_COMMUNITIES = [
  { id: 'co1', name: 'L1 ST Community', type: 'Class Group', major: 'ST', members: 0, joined: false, desc: 'Daily TD reminders, amphi notes, and group revision for L1 ST.' },
  { id: 'co2', name: 'L1 Informatique Lab', type: 'Subject', major: 'INFO', members: 0, joined: false, desc: 'Debug C code, trace tables, and share TP lab solutions together.' },
  { id: 'co3', name: 'L1 Médecine Study Hub', type: 'Study Group', major: 'MED', members: 0, joined: false, desc: 'Share QCMs covering Anatomie, Cytologie, and Biochimie.' },
  { id: 'co4', name: 'L1 SNV Community', type: 'Interest', major: 'SNV', members: 0, joined: false, desc: 'Share cell diagrams, notes, and revision sheets.' }
];

const DEFAULT_DMS = [];

const DEFAULT_NOTIFS = [];

const DEFAULT_STATE = {
  lang: 'en', theme: 'light', view: 'home', major: 'ST', majorChosen: false, founderUpdates: [], detailMajor: 'ST', detailMod: 'st-ana1',
  modTab: 'courses', sem: 1, examYearFilter: 'All', examTypeFilter: 'All', vaultType: 'ALL', vaultLevel: 'ALL', vaultQuery: '', detailLevel: 1, detailUniv: 'bejaia', detailFaculty: 'ALL', tutorialCompleted: false,
  feedTab: 'for_you', qaFilter: 'all', commTab: 'all', activeComm: null,
  dmTab: 'chats', activeDm: null, notifTab: 'all', settingsTab: 'account', profileTab: 'posts',
  user: null,
  aiConfig: { provider: 'gemini', model: 'gemini-2.5-flash', apiKey: '', connected: false },
  siteSocials: { instagram: 'https://www.instagram.com/campusvault_dz?lqvp=MTl4YTFuZ2xxZTdlOA%3D%3D', twitter: 'https://x.com/', youtube: 'https://youtube.com/', gmail: 'tchekroune9@gmail.com' },
  siteDraft: { name: 'CampusVault', tagline: 'Your L1 university hub, built for real exams.', accent: '#2563EB', template: 'tactile', publishedAt: '' },
  partnerAds: [],
  adRequests: [],
  globalAnnouncement: '',
  bannedUsers: [],
  banDetails: [],
  mutedUsers: [],
  promotedAdmins: [],
  verifiedUsers: {},
  reportsQueue: [],
  auditLog: [],
  minutesSpent: 0,
  profile: { name: 'Student', handle: '@student', univ: 'Université de Béjaïa', bio: 'L1 student on CampusVault.', isPrivate: false, allowMsgs: 'everyone', showOnline: true, blocked: [], bannerImg: '', bannerMoving: false, avatarImg: '', theme: 'classic', unlockedThemes: ['classic'], followersCount: 0, reqSent: false },
  ticketTab: 'all', activeTicket: null,
  tickets: [],
  viewProfileAsGuest: false,
  checked: {},
  notes: {}, savedRes: [], savedPosts: [],
  customStickers: [],
  dndMode: false,
  pdfStrikes: 0,
  siteReviews: [], following: [],
  collections: [{ id: 'col1', name: 'Exam Prep', privacy: 'Private', items: [] }],
  grades: {},
  resources: DEFAULT_RESOURCES, posts: DEFAULT_POSTS, qa: DEFAULT_QA, communities: DEFAULT_COMMUNITIES, stories: DEFAULT_STORIES,
  dms: DEFAULT_DMS, notifs: DEFAULT_NOTIFS,
  todos: [],
  scratch: '',
  nextExam: { modId: 'st-ana1', title: 'Analyse 1 Midterm', date: new Date(Date.now() + 14*86400000).toISOString().slice(0,10), room: 'Amphi A · 09:00 AM' },
  referrals: 0,
  verifyStatus: 'none',
  verifyQueue: [],
  bioLinks: [],
  studyStatus: null,
  recentMods: []
};
