// Logique Frontend KlasKonekte v5.0 — Bilingue (Français par défaut / Kreyòl), PWA & Administration
let token = localStorage.getItem('kv_token');
let currentUser = JSON.parse(localStorage.getItem('kv_user') || 'null');
let currentLang = localStorage.getItem('kv_lang') || 'fr'; // Français par défaut
let allMembers = [];
let activeChatUser = null;
let currentFeedScope = 'class';
let currentNavKey = 'nav_dashboard';
let deferredInstallPrompt = null;

// ==========================================
// DICTIONNAIRE BILINGUE (FRANÇAIS / KREYÒL)
// ==========================================
const I18N = {
  fr: {
    header_subtitle: 'Plateforme Éducative',
    install_app: "Installer l'App",
    nav_menu_title: 'Navigation KlasKonekte',
    nav_dashboard: 'Accueil',
    nav_social: 'Réseau Social',
    nav_documents: 'Documents de cours',
    nav_assignments: 'Devoirs & Notes',
    nav_announcements: 'Annonces & Questions',
    nav_calendar: 'Calendrier',
    nav_students: 'Élèves & Journal',
    nav_admin: 'Administration',
    nav_profile: 'Paramètres du profil',
    logout: 'Déconnexion',
    confirm_logout: 'Voulez-vous vraiment vous déconnecter de KlasKonekte ?',
    auth_badge: 'Salle de Classe Virtuelle',
    login_title: 'Connexion à votre espace',
    login_subtitle: 'Entrez votre identifiant ou votre adresse e-mail pour accéder à vos cours et à votre classe.',
    label_username: 'Identifiant ou E-mail',
    label_password: 'Mot de passe',
    btn_login: 'Se connecter',
    no_account_yet: "Vous n'avez pas encore de compte élève ?",
    btn_go_register: 'Créer un compte élève',
    demo_student_title: 'Comptes Élèves de démonstration (Mot de passe : Elev123!) :',
    register_title: 'Inscription Élève',
    register_subtitle: 'Sélectionnez votre établissement et votre classe. Votre professeur validera votre accès.',
    label_fullname: 'Nom complet',
    label_email: 'Adresse e-mail',
    label_user_id: "Nom d'utilisateur",
    label_school: 'Établissement (École)',
    label_class: 'Classe',
    btn_submit_register: "Envoyer ma demande d'inscription",
    btn_back_login: "← J'ai déjà un compte — Retour à la connexion",
    subtab_feed: 'Fil Social',
    subtab_chat: 'Messages Privés & Membres',
    mention_hint: 'Mentionnez un membre avec @username',
    post_box_title: 'Partager une idée, une question ou une image',
    scope_class: 'Ma Classe uniquement',
    scope_school: 'Tout mon Établissement',
    scope_teachers: 'Salle des Professeurs',
    post_placeholder: "Exprimez-vous... Utilisez @username pour mentionner quelqu'un.",
    btn_add_image: 'Ajouter une image',
    btn_publish_post: 'Publier',
    filter_class: 'Fil de la Classe',
    filter_school: "Fil de l'Établissement",
    filter_teachers: 'Salle des Professeurs',
    group_members_title: 'Membres du Groupe',
    group_members_hint: 'Cliquez sur un membre pour voir son profil ou lui écrire en privé.',
    online_suffix: 'en ligne',
    chat_select_hint: 'Sélectionnez un membre pour démarrer une discussion',
    search_member: 'Rechercher par nom ou @username...',
    btn_back: '← Retour',
    chat_no_partner: 'Sélectionnez un membre',
    chat_no_partner_sub: 'Pour ouvrir une conversation privée',
    chat_input_placeholder: 'Écrivez votre message privé...',
    btn_send: 'Envoyer',
    doc_upload_title: 'Publier un nouveau document',
    doc_title_ph: 'Titre du document',
    all_classes: 'Toutes les classes',
    doc_subject_ph: 'Matière / Cours',
    cat_course: 'Cours',
    cat_exercises: 'Exercices',
    cat_correction: 'Correction',
    btn_publish: 'Publier',
    doc_desc_ph: 'Brève description du document...',
    search_doc_ph: 'Rechercher par titre ou mot-clé...',
    all_categories: 'Toutes les catégories',
    all_file_types: 'Tous les formats',
    btn_download: 'Télécharger',
    assign_create_title: 'Créer un nouveau devoir',
    assign_title_ph: 'Titre du devoir',
    assign_desc_ph: 'Consignes du devoir...',
    btn_publish_assign: 'Publier le devoir',
    btn_submit_work: 'Rendre mon devoir',
    ann_create_title: 'Publier une annonce',
    ann_title_ph: "Objet de l'annonce",
    all_students_class: 'Tous les élèves de la classe',
    ann_content_ph: "Contenu de l'annonce...",
    btn_publish_ann: "Publier l'annonce",
    cal_add_title: 'Ajouter un événement au calendrier',
    cal_title_ph: "Titre de l'événement",
    cal_exam: 'Examen',
    cal_course: 'Cours spécial',
    cal_deadline: 'Échéance',
    btn_add: 'Ajouter',
    students_manage_title: 'Gestion des Élèves',
    students_manage_sub: "Approuvez ou refusez les demandes d'inscription de votre établissement",
    btn_backup: 'Sauvegarde (.JSON)',
    audit_title: "Journal d'activité (Audit Log)",
    admin_title: 'Administration Générale de la Plateforme',
    admin_subtitle: 'Ajoutez de nouveaux établissements, créez des comptes pour de nouveaux professeurs et configurez de nouveaux cours.',
    admin_add_school_title: '1. Ajouter un Établissement',
    admin_school_code: "Sigle de l'école (ex: LNV, CND)",
    admin_school_name: "Nom complet de l'établissement",
    admin_school_city: 'Ville / Commune',
    btn_add_school: "Enregistrer l'établissement",
    admin_add_teacher_title: '2. Créer un Compte Professeur',
    admin_grant_admin: 'Accorder les droits Administrateur',
    btn_create_teacher: 'Créer le compte Professeur',
    admin_teacher_classes_label: 'Classes enseignées :',
    option_all_classes: 'TOUT',
    admin_add_course_title: '3. Ajouter un Cours / Matière',
    admin_course_name: 'Nom du cours',
    admin_assign_teacher: 'Professeur titulaire',
    btn_add_course: 'Ajouter le cours',
    profile_title: 'Paramètres de mon profil',
    profile_subtitle: 'Modifiez votre photo de profil, votre nom, votre e-mail ou votre mot de passe.',
    profile_photo: 'Photo de profil',
    profile_new_pass: 'Nouveau mot de passe',
    profile_contact: 'Contact (Téléphone / WhatsApp)',
    profile_bio: 'Biographie',
    btn_save_profile: 'Enregistrer les modifications',
    profile_role_label: 'Rôle :',
    profile_contact_short: 'Contact :',
    btn_view_edit_profile: 'Voir et modifier mon profil',
    profile_lang_label: 'Langue',
    profile_lang_sub: 'Choisissez entre Français et Kreyòl',
    btn_send_dm: 'Envoyer un message privé',
    notif_title: 'Mes Notifications',
    footer_desc: 'Application Web de Salle de Classe Virtuelle & Réseau Éducatif',
    role_teacher: 'Professeur',
    role_admin: 'Admin',
    role_student: 'Élève',
    react_like: "J'aime",
    react_clap: 'Bravo',
    react_idea: 'Utile',
    comment_ph: 'Écrire un commentaire (@username)...',
    btn_reply: 'Répondre'
  },
  ht: {
    header_subtitle: 'Platfòm Edikatif',
    install_app: 'Enstale App la',
    nav_menu_title: 'Navigasyon KlasKonekte',
    nav_dashboard: 'Akèy',
    nav_social: 'Rezo Sosyal',
    nav_documents: 'Dokiman Kou',
    nav_assignments: 'Devwa & Nòt',
    nav_announcements: 'Anons & Kesyon',
    nav_calendar: 'Kalandriye',
    nav_students: 'Elèv & Jounal',
    nav_admin: 'Administrasyon',
    nav_profile: 'Paramèt Pwofil',
    logout: 'Dekonekte',
    confirm_logout: 'Èske ou vrèman vle dekonekte sou KlasKonekte ?',
    auth_badge: 'Klas Vityèl',
    login_title: 'Konekte nan Kont Ou',
    login_subtitle: 'Antre idantifyan ou oswa imèl ou pou jwenn aksè ak kou ou yo epi klas ou.',
    label_username: 'Idantifyan oswa Imèl',
    label_password: 'Modpas',
    btn_login: 'Konekte',
    no_account_yet: 'Ou poko gen kont elèv ?',
    btn_go_register: 'Kreye yon kont elèv',
    demo_student_title: 'Kont Elèv pou tès (Modpas : Elev123!) :',
    register_title: 'Enskripsyon Elèv',
    register_subtitle: 'Chwazi lekòl ou ak klas ou. Pwofesè lekòl la ap valide kont ou.',
    label_fullname: 'Non konplè',
    label_email: 'Adrès imèl',
    label_user_id: 'Non itilizatè (username)',
    label_school: 'Lekòl (Etablisman)',
    label_class: 'Klas',
    btn_submit_register: 'Voye demann enskripsyon mwen',
    btn_back_login: '← Mwen deja gen kont — Retounen nan koneksyon',
    subtab_feed: 'Fil Sosyal',
    subtab_chat: 'Mesaj Prive & Manm',
    mention_hint: 'Mansyone yon manm ak @username',
    post_box_title: 'Pataje yon ide, yon kesyon oswa yon imaj',
    scope_class: 'Klas mwen sèlman',
    scope_school: 'Tout Lekòl mwen',
    scope_teachers: 'Sal Pwofesè yo',
    post_placeholder: 'Ki sa w ap panse ? Sèvi ak @username pou mansyone yon moun.',
    btn_add_image: 'Ajoute yon imaj',
    btn_publish_post: 'Pibliye',
    filter_class: 'Fil Klas la',
    filter_school: 'Fil Tout Lekòl la',
    filter_teachers: 'Sal Pwofesè yo',
    group_members_title: 'Manm Gwoup la',
    group_members_hint: 'Klike sou yon manm pou wè pwofil li oswa ekri l mesaj prive.',
    online_suffix: 'an liy',
    chat_select_hint: 'Chwazi yon manm pou kòmanse yon konvèsasyon',
    search_member: 'Chèche pa non oswa @username...',
    btn_back: '← Retounen',
    chat_no_partner: 'Chwazi yon manm',
    chat_no_partner_sub: 'Pou louvri yon konvèsasyon prive',
    chat_input_placeholder: 'Ekri mesaj prive ou a...',
    btn_send: 'Voye',
    doc_upload_title: 'Pibliye yon nouvo dokiman',
    doc_title_ph: 'Tit dokiman an',
    all_classes: 'Tout klas yo',
    doc_subject_ph: 'Matyè / Kou',
    cat_course: 'Kou',
    cat_exercises: 'Egzèsis',
    cat_correction: 'Koreksyon',
    btn_publish: 'Pibliye',
    doc_desc_ph: 'Deskripsyon kout dokiman an...',
    search_doc_ph: 'Chèche pa tit oswa mo-kle...',
    all_categories: 'Tout kategori yo',
    all_file_types: 'Tout fòma fichye',
    btn_download: 'Telechaje',
    assign_create_title: 'Kreye yon nouvo devwa',
    assign_title_ph: 'Tit devwa a',
    assign_desc_ph: 'Enstriksyon devwa a...',
    btn_publish_assign: 'Pibliye devwa a',
    btn_submit_work: 'Depoze devwa mwen',
    ann_create_title: 'Pibliye yon anons',
    ann_title_ph: 'Sijè anons la',
    all_students_class: 'Tout elèv klas la',
    ann_content_ph: 'Kontni anons la...',
    btn_publish_ann: 'Pibliye anons la',
    cal_add_title: 'Ajoute yon evènman nan kalandriye a',
    cal_title_ph: 'Tit evènman an',
    cal_exam: 'Egzamen',
    cal_course: 'Kou espesyal',
    cal_deadline: 'Dat limit',
    btn_add: 'Ajoute',
    students_manage_title: 'Jesyon Elèv yo',
    students_manage_sub: 'Apwouve oswa rejte demann enskripsyon lekòl ou a',
    btn_backup: 'Sovgad (.JSON)',
    audit_title: 'Jounal Aktivite (Audit Log)',
    admin_title: 'Administrasyon Jeneral Platfòm nan',
    admin_subtitle: 'Ajoute nouvo lekòl, kreye kont pou nouvo pwofesè epi ajoute nouvo kou.',
    admin_add_school_title: '1. Ajoute yon Nouvo Lekòl',
    admin_school_code: 'Sig lekòl la (egz: LNV, CND)',
    admin_school_name: 'Non konplè lekòl la',
    admin_school_city: 'Vil / Komin',
    btn_add_school: 'Anrejistre lekòl la',
    admin_add_teacher_title: '2. Kreye yon Kont Pwofesè',
    admin_grant_admin: 'Bay dwa Administratè',
    btn_create_teacher: 'Kreye kont Pwofesè a',
    admin_teacher_classes_label: 'Klas li anseye yo :',
    option_all_classes: 'TOUT',
    admin_add_course_title: '3. Ajoute yon Nouvo Kou / Matyè',
    admin_course_name: 'Non kou a',
    admin_assign_teacher: 'Pwofesè responsab',
    btn_add_course: 'Ajoute kou a',
    profile_title: 'Paramèt pwofil mwen',
    profile_subtitle: 'Modifye foto pwofil ou, non w, imèl ou oswa modpas ou.',
    profile_photo: 'Foto pwofil',
    profile_new_pass: 'Nouvo modpas',
    profile_contact: 'Kontak (Telefòn / WhatsApp)',
    profile_bio: 'Biyografi',
    btn_save_profile: 'Anrejistre modifikasyon yo',
    profile_role_label: 'Wòl :',
    profile_contact_short: 'Kontak :',
    btn_view_edit_profile: 'Wè epi modifye pwofil mwen',
    profile_lang_label: 'Lang',
    profile_lang_sub: 'Chwazi ant Fransè ak Kreyòl',
    btn_send_dm: 'Voye yon mesaj prive',
    notif_title: 'Notifikasyon Mwen Yo',
    footer_desc: 'Aplikasyon Web Klas Vityèl & Rezo Sosyal Edikatif',
    role_teacher: 'Pwofesè',
    role_admin: 'Admin',
    role_student: 'Elèv',
    react_like: 'Dakò',
    react_clap: 'Bravo',
    react_idea: 'Itil',
    comment_ph: 'Ekri yon komantè (@username)...',
    btn_reply: 'Reponn'
  }
};

function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.fr[key] || key;
}

function setLanguage(lang) {
  currentLang = ['fr', 'ht'].includes(lang) ? lang : 'fr';
  localStorage.setItem('kv_lang', currentLang);
  document.documentElement.lang = currentLang;

  ['language-switcher', 'profile-language-switcher', 'tab-profile-language-switcher'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = currentLang;
  });

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.placeholder = t(key);
  });

  const activeLabel = document.getElementById('active-section-label');
  if (activeLabel && currentNavKey) {
    activeLabel.textContent = t(currentNavKey);
  }

  if (token && currentUser) {
    updateHeaderProfileUI();
    updateWelcomeText();
    loadGroupMembers();
    loadSocialPosts();
    loadDocuments();
    loadAssignments();
  }
}

// ==========================================
// PWA INSTALLATION SUR TÉLÉPHONE
// ==========================================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  const btn = document.getElementById('pwa-install-btn');
  if (btn) {
    btn.classList.remove('hidden');
    btn.classList.add('flex');
  }
});

async function installPWA() {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  document.getElementById('pwa-install-btn').classList.add('hidden');
}

// ==========================================
// NAVIGATION & AUTHENTIFICATION
// ==========================================
function notify(msg, isError = false) {
  const box = document.getElementById('alert-box');
  const txt = document.getElementById('alert-msg');
  box.classList.remove('hidden');
  txt.textContent = msg;
  txt.className = isError
    ? 'p-3.5 rounded-xl text-xs sm:text-sm font-medium shadow-lg bg-rose-100 text-rose-800 border border-rose-300'
    : 'p-3.5 rounded-xl text-xs sm:text-sm font-medium shadow-lg bg-emerald-100 text-emerald-800 border border-emerald-300';
  setTimeout(() => box.classList.add('hidden'), 5000);
}

function toggleAuthMode(mode) {
  if (mode === 'register') {
    document.getElementById('login-card').classList.add('hidden');
    document.getElementById('register-card').classList.remove('hidden');
    loadPublicSchools();
  } else {
    document.getElementById('register-card').classList.add('hidden');
    document.getElementById('login-card').classList.remove('hidden');
  }
}

async function loadPublicSchools() {
  try {
    const res = await fetch('/api/schools');
    const schools = await res.json();
    const regSelect = document.getElementById('reg-school');
    if (regSelect && Array.isArray(schools)) {
      regSelect.innerHTML = schools.map(s => `<option value="${s.code}">${s.code} — ${s.full_name}</option>`).join('');
    }
  } catch (e) {
    console.error(e);
  }
}

function goHome(e) {
  if (e) e.preventDefault();
  if (token && currentUser) {
    switchTab('tab-dashboard', document.getElementById('btn-tab-dashboard'), 'nav_dashboard');
  } else {
    toggleAuthMode('login');
  }
}

function toggleNavDropdown() {
  document.getElementById('nav-dropdown-menu').classList.toggle('hidden');
}

function toggleProfileDropdown() {
  document.getElementById('nav-dropdown-menu')?.classList.add('hidden');
  document.getElementById('profile-dropdown-menu')?.classList.toggle('hidden');
}

function openMyProfile() {
  document.getElementById('profile-dropdown-menu')?.classList.add('hidden');
  switchTab('tab-profile', null, 'nav_profile');
  loadProfileForm();
}

function updateHeaderProfileUI() {
  if (!currentUser) return;
  const initials = (currentUser.full_name || 'KK')
    .split(' ')
    .map(p => p[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const firstName = (currentUser.full_name || '').split(' ')[0] || currentUser.username;
  const firstNameEl = document.getElementById('header-user-firstname');
  const headerInitialsEl = document.getElementById('header-user-initials');
  const menuInitialsEl = document.getElementById('menu-profile-initials');

  if (firstNameEl) firstNameEl.textContent = firstName;
  if (headerInitialsEl) headerInitialsEl.textContent = initials;
  if (menuInitialsEl) menuInitialsEl.textContent = initials;

  const headerImg = document.getElementById('header-user-avatar');
  const menuImg = document.getElementById('menu-profile-avatar');
  if (currentUser.avatar_url) {
    if (headerImg) {
      headerImg.src = currentUser.avatar_url;
      headerImg.classList.remove('hidden');
    }
    if (headerInitialsEl) headerInitialsEl.classList.add('hidden');

    if (menuImg) {
      menuImg.src = currentUser.avatar_url;
      menuImg.classList.remove('hidden');
    }
    if (menuInitialsEl) menuInitialsEl.classList.add('hidden');
  } else {
    if (headerImg) headerImg.classList.add('hidden');
    if (headerInitialsEl) headerInitialsEl.classList.remove('hidden');

    if (menuImg) menuImg.classList.add('hidden');
    if (menuInitialsEl) menuInitialsEl.classList.remove('hidden');
  }

  const fullEl = document.getElementById('menu-profile-fullname');
  const userEl = document.getElementById('menu-profile-username');
  const schoolEl = document.getElementById('menu-profile-school');
  const roleEl = document.getElementById('menu-profile-role');
  const emailEl = document.getElementById('menu-profile-email');
  const contactEl = document.getElementById('menu-profile-contact');
  const bioWrap = document.getElementById('menu-profile-bio-wrap');

  if (fullEl) fullEl.textContent = currentUser.full_name || '';
  if (userEl) userEl.textContent = `@${currentUser.username}`;
  if (schoolEl) schoolEl.textContent = `${currentUser.school_full_name || currentUser.school} • ${currentUser.class_name}`;

  const roleText = currentUser.is_admin
    ? `${t('role_teacher')} (${t('role_admin')})`
    : (currentUser.role === 'teacher' ? t('role_teacher') : t('role_student'));
  if (roleEl) roleEl.textContent = roleText;
  if (emailEl) emailEl.textContent = currentUser.email || '—';
  if (contactEl) contactEl.textContent = currentUser.contact || '—';

  if (bioWrap) {
    if (currentUser.bio) {
      bioWrap.textContent = currentUser.bio;
      bioWrap.classList.remove('hidden');
    } else {
      bioWrap.classList.add('hidden');
    }
  }
}

document.addEventListener('click', (e) => {
  const wrapper = document.getElementById('nav-dropdown-wrapper');
  const menu = document.getElementById('nav-dropdown-menu');
  if (wrapper && menu && !wrapper.contains(e.target)) {
    menu.classList.add('hidden');
  }
  const profWrapper = document.getElementById('profile-dropdown-wrapper');
  const profMenu = document.getElementById('profile-dropdown-menu');
  if (profWrapper && profMenu && !profWrapper.contains(e.target)) {
    profMenu.classList.add('hidden');
  }
});

function setActiveHeaderButton(btnEl) {
  document.querySelectorAll('.header-nav-btn').forEach(btn => {
    btn.classList.remove('bg-emerald-600', 'text-white', 'shadow-sm');
    if (!btn.classList.contains('admin-only')) {
      btn.classList.add('bg-slate-100', 'text-slate-700', 'hover:bg-slate-200');
    }
  });
  if (btnEl) {
    btnEl.classList.remove('bg-slate-100', 'text-slate-700', 'hover:bg-slate-200');
    btnEl.classList.add('bg-emerald-600', 'text-white', 'shadow-sm');
  }
}

function switchTab(tabId, btnEl, navKey) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
  document.getElementById(tabId).classList.remove('hidden');
  const targetBtn = btnEl || document.getElementById(`btn-${tabId}`);
  setActiveHeaderButton(targetBtn);
  if (navKey) {
    currentNavKey = navKey;
    document.getElementById('active-section-label').textContent = t(navKey);
  }
  document.getElementById('nav-dropdown-menu').classList.add('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function switchSocialSubtab(mode) {
  const feedBtn = document.getElementById('subtab-feed-btn');
  const chatBtn = document.getElementById('subtab-chat-btn');
  const feedPanel = document.getElementById('social-feed-panel');
  const chatPanel = document.getElementById('social-chat-panel');

  if (mode === 'chat') {
    feedPanel.classList.add('hidden');
    chatPanel.classList.remove('hidden');
    chatBtn.className = 'px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 text-white shadow-sm transition';
    feedBtn.className = 'px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition';
  } else {
    chatPanel.classList.add('hidden');
    feedPanel.classList.remove('hidden');
    feedBtn.className = 'px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 text-white shadow-sm transition';
    chatBtn.className = 'px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition';
  }
}

function backToMembersMobile() {
  document.getElementById('chat-window-col').classList.add('hidden');
  document.getElementById('chat-window-col').classList.remove('flex');
  document.getElementById('chat-members-col').classList.remove('hidden');
}

async function apiFetch(url, options = {}) {
  const headers = options.headers || {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(url, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erreur serveur');
  return data;
}

async function handleLogin(e) {
  e.preventDefault();
  try {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: document.getElementById('login-username').value,
        password: document.getElementById('login-password').value
      })
    });
    token = data.token;
    currentUser = data.user;
    localStorage.setItem('kv_token', token);
    localStorage.setItem('kv_user', JSON.stringify(currentUser));
    initApp();
  } catch (err) {
    notify(err.message, true);
  }
}

async function handleRegister(e) {
  e.preventDefault();
  try {
    const data = await apiFetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: document.getElementById('reg-fullname').value,
        email: document.getElementById('reg-email').value,
        username: document.getElementById('reg-username').value,
        password: document.getElementById('reg-password').value,
        school: document.getElementById('reg-school').value,
        class_name: document.getElementById('reg-class').value
      })
    });
    notify(data.message);
    e.target.reset();
    toggleAuthMode('login');
  } catch (err) {
    notify(err.message, true);
  }
}

function logout() {
  if (!window.confirm(t('confirm_logout'))) return;
  localStorage.removeItem('kv_token');
  localStorage.removeItem('kv_user');
  location.reload();
}

function updateWelcomeText() {
  if (!currentUser) return;
  document.getElementById('welcome-heading').textContent =
    currentLang === 'ht' ? `Byenvini, ${currentUser.full_name} !` : `Bienvenue, ${currentUser.full_name} !`;
  document.getElementById('welcome-sub').textContent =
    currentLang === 'ht'
      ? `${currentUser.role === 'teacher' ? 'Pwofesè' : 'Elèv'} nan ${currentUser.school_full_name} — Klas ${currentUser.class_name}.`
      : `${currentUser.role === 'teacher' ? 'Professeur' : 'Élève'} à ${currentUser.school_full_name} — Classe ${currentUser.class_name}.`;
}

async function initApp() {
  setLanguage(currentLang);
  if (!token || !currentUser) {
    loadPublicSchools();
    return;
  }

  document.getElementById('auth-section').classList.add('hidden');
  document.getElementById('guest-lang-wrapper')?.classList.add('hidden');
  document.getElementById('app-section').classList.remove('hidden');
  document.getElementById('nav-user-area').classList.remove('hidden');
  updateHeaderProfileUI();
  document.getElementById('nav-school-subtitle').textContent = `${currentUser.school} • ${currentUser.class_name}`;
  document.getElementById('dropdown-user-badge').textContent = `@${currentUser.username} (${currentUser.school})`;

  updateWelcomeText();
  setActiveHeaderButton(document.getElementById('btn-tab-dashboard'));

  if (currentUser.role === 'teacher') {
    document.querySelectorAll('.teacher-only').forEach(el => el.classList.remove('hidden'));
    await loadTeacherDashboard();
    await loadStudents();
    await loadAuditLogs();
  }

  if (currentUser.is_admin) {
    document.querySelectorAll('.admin-only').forEach(el => el.classList.remove('hidden'));
    await loadAdminOverview();
  }

  await loadCoursesList();
  await loadGroupMembers();
  await loadSocialPosts();
  await loadDocuments();
  await loadAssignments();
  await loadAnnouncements();
  await loadCalendar();
  await loadNotifications();
  loadProfileForm();

  setInterval(async () => {
    if (!token) return;
    await loadGroupMembers();
    await loadNotifications();
    if (!document.getElementById('tab-members').classList.contains('hidden')) {
      if (!document.getElementById('social-feed-panel').classList.contains('hidden')) {
        await loadSocialPosts();
      } else if (activeChatUser) {
        await openConversation(activeChatUser.id, true);
      }
    }
  }, 12000);
}

// ==========================================
// ADMINISTRATION (ÉCOLES, PROFESSEURS, COURS)
// ==========================================
async function loadAdminOverview() {
  try {
    const data = await apiFetch('/api/admin/overview');
    const schoolList = document.getElementById('admin-schools-datalist');
    const courseSchoolSel = document.getElementById('adm-c-school');
    const courseTeacherSel = document.getElementById('adm-c-teacher');

    if (schoolList) {
      schoolList.innerHTML = data.schools.map(s => `<option value="${s.code}">${s.full_name}</option>`).join('');
    }
    if (courseSchoolSel) {
      courseSchoolSel.innerHTML = data.schools.map(s => `<option value="${s.code}">${s.code} — ${s.full_name}</option>`).join('');
    }
    if (courseTeacherSel) {
      courseTeacherSel.innerHTML = data.teachers.map(tc => `<option value="${tc.id}">${tc.full_name} (${tc.school})</option>`).join('');
    }

    document.getElementById('admin-overview-lists').innerHTML = `
      <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <h4 class="font-bold text-sm text-slate-900 mb-2">Établissements (${data.schools.length})</h4>
        <div class="space-y-1.5 text-xs max-h-56 overflow-y-auto">
          ${data.schools.map(s => `<div class="p-2 bg-slate-50 rounded-lg border"><b>${s.code}</b> — ${s.full_name}</div>`).join('')}
        </div>
      </div>
      <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <h4 class="font-bold text-sm text-slate-900 mb-2">Professeurs (${data.teachers.length})</h4>
        <div class="space-y-1.5 text-xs max-h-56 overflow-y-auto">
          ${data.teachers.map(tc => `<div class="p-2 bg-slate-50 rounded-lg border flex justify-between items-center gap-2"><div class="min-w-0 truncate"><b>${tc.full_name}</b> <span class="text-slate-500">(@${tc.username})</span><div class="text-[11px] text-emerald-700 font-semibold">${tc.class_name || 'NS4'}</div></div><span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold shrink-0">${tc.school}${tc.is_admin ? ' • ADMIN' : ''}</span></div>`).join('')}
        </div>
      </div>
      <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <h4 class="font-bold text-sm text-slate-900 mb-2">Cours configurés (${data.courses.length})</h4>
        <div class="space-y-1.5 text-xs max-h-56 overflow-y-auto">
          ${data.courses.map(c => `<div class="p-2 bg-slate-50 rounded-lg border"><b>${c.name}</b> — ${c.school} (${c.class_name})<div class="text-[11px] text-slate-500">${c.teacher_name || ''}</div></div>`).join('') || '<p class="text-slate-400">Aucun cours ajouté.</p>'}
        </div>
      </div>
    `;
  } catch (err) {
    console.error(err);
  }
}

async function handleAdminCreateSchool(e) {
  e.preventDefault();
  try {
    const res = await apiFetch('/api/admin/schools', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: document.getElementById('adm-school-code').value,
        full_name: document.getElementById('adm-school-name').value,
        city: document.getElementById('adm-school-city').value
      })
    });
    notify(res.message);
    e.target.reset();
    loadAdminOverview();
  } catch (err) {
    notify(err.message, true);
  }
}

function toggleTeacherAllClasses(allCheckbox) {
  const items = document.querySelectorAll('input[name="adm-t-class-item"]');
  items.forEach(cb => {
    cb.checked = allCheckbox.checked;
  });
}

function syncTeacherClassCheckboxes() {
  const items = Array.from(document.querySelectorAll('input[name="adm-t-class-item"]'));
  const allCb = document.getElementById('adm-t-class-all');
  if (allCb) {
    allCb.checked = items.length > 0 && items.every(cb => cb.checked);
  }
}

function getSelectedTeacherClasses() {
  const allCb = document.getElementById('adm-t-class-all');
  const items = Array.from(document.querySelectorAll('input[name="adm-t-class-item"]'));
  const checked = items.filter(cb => cb.checked).map(cb => cb.value);
  if ((allCb && allCb.checked) || checked.length === items.length) {
    return 'TOUT';
  }
  return checked.join(', ');
}

async function handleAdminCreateTeacher(e) {
  e.preventDefault();
  const selectedClasses = getSelectedTeacherClasses();
  if (!selectedClasses) {
    notify(currentLang === 'ht' ? 'Tanpri chwazi omwen yon klas oswa TOUT.' : 'Veuillez sélectionner au moins une classe ou TOUT.', true);
    return;
  }
  try {
    const res = await apiFetch('/api/admin/teachers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: document.getElementById('adm-t-name').value,
        email: document.getElementById('adm-t-email').value,
        username: document.getElementById('adm-t-username').value,
        password: document.getElementById('adm-t-password').value,
        school_code: document.getElementById('adm-t-school').value,
        class_name: selectedClasses,
        is_admin: document.getElementById('adm-t-isadmin').checked
      })
    });
    notify(res.message);
    e.target.reset();
    loadAdminOverview();
    loadGroupMembers();
  } catch (err) {
    notify(err.message, true);
  }
}

async function handleAdminCreateCourse(e) {
  e.preventDefault();
  try {
    const res = await apiFetch('/api/admin/courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: document.getElementById('adm-c-name').value,
        school: document.getElementById('adm-c-school').value,
        class_name: document.getElementById('adm-c-class').value,
        teacher_id: document.getElementById('adm-c-teacher').value
      })
    });
    notify(res.message);
    e.target.reset();
    loadAdminOverview();
    loadCoursesList();
  } catch (err) {
    notify(err.message, true);
  }
}

async function loadCoursesList() {
  try {
    const courses = await apiFetch('/api/courses');
    const dl = document.getElementById('courses-datalist');
    if (dl && Array.isArray(courses)) {
      dl.innerHTML = courses.map(c => `<option value="${c.name}">`).join('');
    }
  } catch (_) {}
}

// ==========================================
// MINI RÉSEAU SOCIAL
// ==========================================
function formatMentions(text) {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped.replace(/@([a-zA-Z0-9_-]+)/g, '<span class="text-emerald-700 font-bold bg-emerald-50 px-1 rounded">@$1</span>');
}

function changeFeedFilter(scope, btnEl) {
  currentFeedScope = scope;
  document.querySelectorAll('.feed-filter-btn').forEach(b => {
    b.className = 'feed-filter-btn shrink-0 bg-white text-slate-700 border px-3.5 py-1.5 rounded-full text-xs font-semibold hover:bg-slate-100';
  });
  if (btnEl) {
    btnEl.className = 'feed-filter-btn shrink-0 bg-slate-900 text-white px-3.5 py-1.5 rounded-full text-xs font-semibold';
  }
  loadSocialPosts();
}

async function loadSocialPosts() {
  try {
    const posts = await apiFetch(`/api/social/posts?scope=${currentFeedScope}`);
    const container = document.getElementById('social-posts-list');

    if (posts.length === 0) {
      container.innerHTML = `<div class="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs sm:text-sm text-slate-500">${currentLang === 'ht' ? 'Poko gen okenn piblikasyon nan espas sa a.' : 'Aucune publication dans cet espace pour le moment.'}</div>`;
      return;
    }

    container.innerHTML = posts.map(p => {
      const initials = p.author_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
      const avatarHtml = p.author_avatar
        ? `<img src="${p.author_avatar}" class="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border shrink-0" />`
        : `<div class="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs text-slate-700 shrink-0">${initials}</div>`;
      const roleTag = p.author_role === 'teacher'
        ? `<span class="text-[10px] bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full font-bold">${t('role_teacher')}${p.author_is_admin ? ' • ' + t('role_admin') : ''} • ${p.author_school}</span>`
        : `<span class="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-semibold">${t('role_student')} • ${p.author_class}</span>`;

      const canDelete = p.author_id === currentUser.id || currentUser.role === 'teacher';
      const canPin = currentUser.role === 'teacher';

      return `
        <article class="bg-white p-4 sm:p-5 rounded-2xl border ${p.is_pinned ? 'border-amber-400 ring-1 ring-amber-200' : 'border-slate-200'} shadow-sm space-y-3">
          ${p.is_pinned ? `<div class="text-[11px] font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg inline-block">📌 ${currentLang === 'ht' ? 'Piblikasyon Epengle' : 'Publication épinglée'}</div>` : ''}

          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2.5 sm:gap-3 cursor-pointer min-w-0" onclick="openMemberModal(${p.author_id})">
              ${avatarHtml}
              <div class="min-w-0">
                <div class="font-bold text-xs sm:text-sm text-slate-900 hover:underline truncate">${p.author_name} <span class="text-[11px] font-normal text-slate-500">@${p.author_username}</span></div>
                <div class="flex flex-wrap items-center gap-1.5 mt-0.5">
                  ${roleTag}
                  <span class="text-[10px] sm:text-[11px] text-slate-400">${new Date(p.created_at).toLocaleString(currentLang === 'ht' ? 'fr-HT' : 'fr-FR')}</span>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              ${canPin ? `<button onclick="togglePinPost(${p.id})" class="text-[11px] px-2 py-1 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-600">📌</button>` : ''}
              ${canDelete ? `<button onclick="deleteSocialPost(${p.id})" class="text-[11px] px-2 py-1 rounded-lg bg-slate-100 hover:bg-rose-100 text-rose-600">✕</button>` : ''}
            </div>
          </div>

          <div class="text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed break-anywhere">${formatMentions(p.content)}</div>

          ${p.image_url ? `<div class="pt-1"><img src="${p.image_url}" class="w-full max-h-80 rounded-xl border object-contain bg-slate-50" /></div>` : ''}

          <div class="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div class="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button onclick="reactToPost(${p.id}, 'like')" class="px-2.5 py-1.5 rounded-xl border transition ${p.user_reaction === 'like' ? 'bg-blue-50 border-blue-400 text-blue-700 font-bold' : 'bg-slate-50 hover:bg-slate-100 text-slate-700'}">
                👍 ${t('react_like')} (${p.reaction_summary.like})
              </button>
              <button onclick="reactToPost(${p.id}, 'clap')" class="px-2.5 py-1.5 rounded-xl border transition ${p.user_reaction === 'clap' ? 'bg-emerald-50 border-emerald-400 text-emerald-700 font-bold' : 'bg-slate-50 hover:bg-slate-100 text-slate-700'}">
                👏 ${t('react_clap')} (${p.reaction_summary.clap})
              </button>
              <button onclick="reactToPost(${p.id}, 'idea')" class="px-2.5 py-1.5 rounded-xl border transition ${p.user_reaction === 'idea' ? 'bg-amber-50 border-amber-400 text-amber-700 font-bold' : 'bg-slate-50 hover:bg-slate-100 text-slate-700'}">
                💡 ${t('react_idea')} (${p.reaction_summary.idea})
              </button>
            </div>
            <span class="text-[11px] text-slate-400">${p.comments.length}</span>
          </div>

          <div class="bg-slate-50 p-3 rounded-xl space-y-2">
            ${p.comments.map(c => `
              <div class="text-xs bg-white p-2.5 rounded-xl border border-slate-200/80">
                <div class="flex justify-between items-center gap-2 mb-0.5">
                  <span class="font-bold text-slate-800 truncate">${c.author_name} <span class="text-emerald-700 font-normal">@${c.author_username}</span></span>
                  <span class="text-[10px] text-slate-400 shrink-0">${new Date(c.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div class="text-slate-700 break-anywhere">${formatMentions(c.content)}</div>
              </div>
            `).join('')}
            <form onsubmit="handleAddPostComment(event, ${p.id})" class="flex gap-2 pt-1">
              <input type="text" required placeholder="${t('comment_ph')}" class="flex-1 min-w-0 border border-slate-300 rounded-xl px-3 py-1.5 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500" />
              <button type="submit" class="bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0">${t('btn_reply')}</button>
            </form>
          </div>
        </article>
      `;
    }).join('');
  } catch (err) {
    notify(err.message, true);
  }
}

async function handleCreateSocialPost(e) {
  e.preventDefault();
  try {
    const fd = new FormData();
    fd.append('content', document.getElementById('social-post-content').value);
    fd.append('scope', document.getElementById('post-scope-select').value);
    const imgInput = document.getElementById('social-post-image');
    if (imgInput.files[0]) {
      fd.append('image', imgInput.files[0]);
    }
    const res = await apiFetch('/api/social/posts', { method: 'POST', body: fd });
    notify(res.message);
    e.target.reset();
    document.getElementById('post-img-name').textContent = '';
    loadSocialPosts();
  } catch (err) {
    notify(err.message, true);
  }
}

async function reactToPost(postId, reaction) {
  try {
    await apiFetch(`/api/social/posts/${postId}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reaction })
    });
    loadSocialPosts();
  } catch (err) {
    notify(err.message, true);
  }
}

async function handleAddPostComment(e, postId) {
  e.preventDefault();
  try {
    const input = e.target.querySelector('input');
    await apiFetch(`/api/social/posts/${postId}/comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: input.value })
    });
    loadSocialPosts();
  } catch (err) {
    notify(err.message, true);
  }
}

async function togglePinPost(postId) {
  try {
    const res = await apiFetch(`/api/social/posts/${postId}/pin`, { method: 'PATCH' });
    notify(res.message);
    loadSocialPosts();
  } catch (err) {
    notify(err.message, true);
  }
}

async function deleteSocialPost(postId) {
  try {
    const res = await apiFetch(`/api/social/posts/${postId}`, { method: 'DELETE' });
    notify(res.message);
    loadSocialPosts();
  } catch (err) {
    notify(err.message, true);
  }
}

// ==========================================
// MEMBRES & MESSAGERIE PRIVÉE
// ==========================================
async function loadGroupMembers() {
  try {
    allMembers = await apiFetch('/api/members');
    const onlineCount = allMembers.filter(m => m.is_online).length;
    const badge = document.getElementById('online-count-badge');
    if (badge) badge.textContent = `${onlineCount} ${t('online_suffix')}`;

    const sidebar = document.getElementById('feed-members-sidebar');
    if (sidebar) {
      sidebar.innerHTML = allMembers.map(m => {
        const initials = m.full_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        const avatarHtml = m.avatar_url
          ? `<img src="${m.avatar_url}" class="w-9 h-9 rounded-full object-cover border" />`
          : `<div class="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs text-slate-700">${initials}</div>`;
        return `
          <div onclick="openMemberModal(${m.id})" class="cursor-pointer p-2 rounded-xl hover:bg-slate-50 border border-slate-100 hover:border-slate-200 flex items-center justify-between gap-2 transition">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="relative shrink-0">
                ${avatarHtml}
                <span class="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white ${m.is_online ? 'bg-emerald-500' : 'bg-slate-300'}"></span>
              </div>
              <div class="truncate">
                <div class="text-xs font-bold text-slate-900 truncate">${m.full_name}</div>
                <div class="text-[10px] text-slate-500 truncate">@${m.username} • ${m.role === 'teacher' ? t('role_teacher') : m.class_name}</div>
              </div>
            </div>
            ${m.unread_count > 0 ? `<span class="bg-rose-600 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold shrink-0">${m.unread_count}</span>` : ''}
          </div>
        `;
      }).join('');
    }

    renderMembersList();
  } catch (err) {
    console.error(err);
  }
}

function openMemberModal(userId) {
  const member = allMembers.find(m => m.id === userId);
  if (!member) return;
  const avatarBox = document.getElementById('modal-member-avatar');
  if (member.avatar_url) {
    avatarBox.innerHTML = `<img src="${member.avatar_url}" class="w-full h-full object-cover" />`;
  } else {
    avatarBox.textContent = member.full_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }
  document.getElementById('modal-member-name').textContent = member.full_name;
  document.getElementById('modal-member-username').textContent = `@${member.username} ${member.is_online ? '• 🟢' : ''}`;
  document.getElementById('modal-member-school').textContent = `${member.role === 'teacher' ? t('role_teacher') : t('role_student')} — ${member.school} (${member.class_name})`;
  document.getElementById('modal-member-bio').textContent = member.bio || '—';

  const msgBtn = document.getElementById('modal-member-msg-btn');
  msgBtn.onclick = () => {
    document.getElementById('member-profile-modal').classList.add('hidden');
    switchTab('tab-members', document.getElementById('btn-tab-members'), 'nav_social');
    switchSocialSubtab('chat');
    openConversation(member.id);
  };
  document.getElementById('member-profile-modal').classList.remove('hidden');
}

function renderMembersList() {
  const query = (document.getElementById('member-search').value || '').toLowerCase();
  const filtered = allMembers.filter(m =>
    m.full_name.toLowerCase().includes(query) ||
    m.username.toLowerCase().includes(query) ||
    m.school.toLowerCase().includes(query)
  );

  document.getElementById('members-list').innerHTML = filtered.map(m => {
    const isSelected = activeChatUser && activeChatUser.id === m.id;
    const initials = m.full_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    const avatarHtml = m.avatar_url
      ? `<img src="${m.avatar_url}" class="w-10 h-10 rounded-full object-cover border" />`
      : `<div class="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs text-slate-700">${initials}</div>`;
    const roleBadge = m.role === 'teacher'
      ? `<span class="text-[10px] bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded font-bold">${t('role_teacher')} • ${m.school}</span>`
      : `<span class="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-semibold">${t('role_student')} • ${m.class_name}</span>`;

    return `
      <button type="button" onclick="openConversation(${m.id})"
        class="w-full text-left p-2.5 rounded-xl border flex items-center justify-between gap-2 transition ${isSelected ? 'bg-emerald-50 border-emerald-500' : 'hover:bg-slate-50 border-slate-200'}">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="relative shrink-0">
            ${avatarHtml}
            <span class="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white ${m.is_online ? 'bg-emerald-500' : 'bg-slate-300'}"></span>
          </div>
          <div class="truncate">
            <div class="font-bold text-xs sm:text-sm text-slate-900 truncate">${m.full_name}</div>
            <div class="text-[11px] text-slate-500 truncate">@${m.username} • ${roleBadge}</div>
          </div>
        </div>
        ${m.unread_count > 0 ? `<span class="bg-rose-600 text-white text-xs px-2 py-0.5 rounded-full font-bold shrink-0">${m.unread_count}</span>` : ''}
      </button>
    `;
  }).join('');
}

async function openConversation(userId, silentRefresh = false) {
  try {
    activeChatUser = allMembers.find(m => m.id === userId);
    if (!activeChatUser) return;
    activeChatUser.unread_count = 0;
    renderMembersList();

    if (!silentRefresh && window.innerWidth < 768) {
      document.getElementById('chat-members-col').classList.add('hidden');
      const winCol = document.getElementById('chat-window-col');
      winCol.classList.remove('hidden');
      winCol.classList.add('flex');
    }

    document.getElementById('chat-partner-name').textContent = `${activeChatUser.full_name} (@${activeChatUser.username})`;
    document.getElementById('chat-partner-meta').textContent =
      (activeChatUser.is_online ? '🟢 ' : '') + `${activeChatUser.school_full_name} (${activeChatUser.class_name})`;
    document.getElementById('chat-form').classList.remove('hidden');

    const msgs = await apiFetch(`/api/messages/${userId}`);
    const box = document.getElementById('chat-messages-box');
    if (msgs.length === 0) {
      box.innerHTML = `<div class="text-center text-xs text-slate-400 mt-16">👋 ${activeChatUser.full_name}</div>`;
    } else {
      box.innerHTML = msgs.map(msg => {
        const mine = msg.sender_id === currentUser.id;
        return `
          <div class="flex ${mine ? 'justify-end' : 'justify-start'}">
            <div class="max-w-[82%] sm:max-w-[75%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm shadow-sm break-anywhere ${mine ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-800'}">
              <div class="text-[10px] opacity-75 mb-0.5">${mine ? 'Moi' : msg.sender_name} • ${new Date(msg.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} ${mine && msg.is_read ? '✓✓' : ''}</div>
              <div>${msg.content}</div>
            </div>
          </div>
        `;
      }).join('');
      box.scrollTop = box.scrollHeight;
    }
  } catch (err) {
    if (!silentRefresh) notify(err.message, true);
  }
}

async function handleSendDirectMessage(e) {
  e.preventDefault();
  if (!activeChatUser) return;
  try {
    const input = document.getElementById('chat-input');
    const content = input.value;
    await apiFetch(`/api/messages/${activeChatUser.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content })
    });
    input.value = '';
    await openConversation(activeChatUser.id);
  } catch (err) {
    notify(err.message, true);
  }
}

// ==========================================
// TABLEAU DE BORD, DOCUMENTS, DEVOIRS, ANNONCES, CALENDRIER, PROFIL
// ==========================================
async function loadTeacherDashboard() {
  try {
    const stats = await apiFetch('/api/dashboard/stats');
    document.getElementById('teacher-stats-grid').innerHTML = `
      <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm"><div class="text-xs text-slate-500">${currentLang === 'ht' ? 'Elèv Apwouve' : 'Élèves approuvés'} (${stats.school})</div><div class="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">${stats.total_students}</div></div>
      <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm"><div class="text-xs text-slate-500">${currentLang === 'ht' ? 'An Atant' : 'En attente'}</div><div class="text-xl sm:text-2xl font-extrabold text-amber-600 mt-1">${stats.pending_approvals}</div></div>
      <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm"><div class="text-xs text-slate-500">${currentLang === 'ht' ? 'Mwayèn Jeneral' : 'Moyenne générale'}</div><div class="text-xl sm:text-2xl font-extrabold text-emerald-600 mt-1">${stats.class_average}%</div></div>
      <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm"><div class="text-xs text-slate-500">${currentLang === 'ht' ? 'Patisipasyon' : 'Participation'}</div><div class="text-xl sm:text-2xl font-extrabold text-indigo-600 mt-1">${stats.participation_rate}%</div></div>
    `;

    const riskBox = document.getElementById('teacher-risk-box');
    if (stats.at_risk_students.length === 0) {
      riskBox.innerHTML = `<h3 class="font-bold text-sm sm:text-base text-emerald-700">${currentLang === 'ht' ? 'Okenn elèv pa nan risk pou kounye a.' : 'Aucun élève en difficulté signalé pour le moment.'}</h3>`;
    } else {
      riskBox.innerHTML = `<h3 class="font-bold text-sm sm:text-base text-amber-800 mb-2">${currentLang === 'ht' ? 'Elèv ki bezwen sipò' : 'Élèves à suivre'} (${stats.school})</h3>` +
        stats.at_risk_students.map(s => `<div class="text-xs sm:text-sm py-1.5 border-b last:border-none"><b>${s.full_name}</b> (${s.class_name}) — ${s.average}</div>`).join('');
    }
  } catch (err) {
    console.error(err);
  }
}

async function loadDocuments() {
  try {
    const search = document.getElementById('filter-doc-search').value;
    const category = document.getElementById('filter-doc-cat').value;
    const type = document.getElementById('filter-doc-type').value;
    const docs = await apiFetch(`/api/documents?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}&type=${encodeURIComponent(type)}`);

    document.getElementById('documents-list').innerHTML = docs.map(d => `
      <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between gap-3">
        <div>
          <div class="flex justify-between items-start gap-2">
            <h4 class="font-bold text-sm sm:text-base text-slate-900 break-anywhere">${d.title}</h4>
            <span class="text-[11px] bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-semibold shrink-0">${d.school} • ${d.class_name}</span>
          </div>
          <p class="text-xs text-slate-500 mt-1">${d.subject} — ${d.category} (v${d.version}, .${d.file_type})</p>
          <p class="text-xs sm:text-sm text-slate-600 mt-2 break-anywhere">${d.description || ''}</p>
        </div>
        <div class="pt-3 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
          <span class="truncate">${d.author_name}</span>
          <a href="/api/documents/${d.id}/download?token=${token}" class="bg-slate-900 hover:bg-slate-700 text-white px-3.5 py-1.5 rounded-xl font-semibold shrink-0 transition">${t('btn_download')}</a>
        </div>
      </div>
    `).join('') || `<p class="text-xs sm:text-sm text-slate-500 col-span-full bg-white p-6 rounded-2xl border text-center">${currentLang === 'ht' ? 'Okenn dokiman disponib.' : 'Aucun document disponible.'}</p>`;
  } catch (err) {
    notify(err.message, true);
  }
}

async function handleUploadDoc(e) {
  e.preventDefault();
  try {
    const fd = new FormData();
    fd.append('title', document.getElementById('doc-title').value);
    fd.append('class_name', document.getElementById('doc-class').value);
    fd.append('subject', document.getElementById('doc-subject').value);
    fd.append('category', document.getElementById('doc-category').value);
    fd.append('description', document.getElementById('doc-desc').value);
    fd.append('file', document.getElementById('doc-file').files[0]);

    const res = await apiFetch('/api/documents', { method: 'POST', body: fd });
    notify(res.message);
    e.target.reset();
    loadDocuments();
  } catch (err) {
    notify(err.message, true);
  }
}

async function loadAssignments() {
  try {
    const list = await apiFetch('/api/assignments');
    document.getElementById('assignments-list').innerHTML = list.map(a => {
      if (currentUser.role === 'teacher') {
        return `
          <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <span class="text-[11px] font-bold bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full">${a.school} • ${a.class_name}</span>
                <h4 class="font-bold text-base sm:text-lg mt-1.5 text-slate-900">${a.title}</h4>
                <p class="text-xs text-slate-500">${new Date(a.due_date).toLocaleString('fr-FR')} | Max: ${a.max_score}</p>
              </div>
              <button onclick="viewSubmissions(${a.id}, '${a.title.replace(/'/g, '')}')" class="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition">
                ${currentLang === 'ht' ? 'Soumisyon yo' : 'Voir les remises'} (${a.submission_count})
              </button>
            </div>
            <p class="text-xs sm:text-sm text-slate-700 break-anywhere">${a.description}</p>
          </div>
        `;
      } else {
        const statusLabels = {
          graded: currentLang === 'ht' ? 'Korije' : 'Corrigé',
          submitted: currentLang === 'ht' ? 'Soumèt' : 'Rendu',
          late: currentLang === 'ht' ? 'An reta' : 'En retard',
          missing: currentLang === 'ht' ? 'Pa soumèt' : 'À rendre'
        };
        const badgeColor = a.status_code === 'graded' ? 'bg-emerald-100 text-emerald-800'
          : a.status_code === 'submitted' ? 'bg-blue-100 text-blue-800'
          : a.status_code === 'late' ? 'bg-rose-100 text-rose-800'
          : 'bg-amber-100 text-amber-800';
        return `
          <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div class="flex justify-between items-start gap-2">
              <div>
                <span class="text-[11px] font-bold bg-slate-100 px-2.5 py-0.5 rounded-full">${a.class_name}</span>
                <h4 class="font-bold text-base sm:text-lg mt-1.5 text-slate-900">${a.title}</h4>
                <p class="text-xs text-slate-500">${new Date(a.due_date).toLocaleString('fr-FR')}</p>
              </div>
              <span class="px-3 py-1 rounded-full text-xs font-bold shrink-0 ${badgeColor}">${statusLabels[a.status_code] || a.status_code}</span>
            </div>
            <p class="text-xs sm:text-sm text-slate-700 break-anywhere">${a.description}</p>
            ${a.submission && a.submission.grade !== null ? `<div class="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm"><b>Note : ${a.submission.grade} / ${a.max_score}</b><br/>${a.submission.feedback || ''}</div>` : ''}
            <form onsubmit="handleSubmitWork(event, ${a.id})" class="flex flex-col sm:flex-row gap-2 pt-2 border-t">
              <input type="file" required class="text-xs sm:text-sm border border-slate-300 rounded-xl px-2.5 py-1.5 flex-1" />
              <button type="submit" class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold">${t('btn_submit_work')}</button>
            </form>
          </div>
        `;
      }
    }).join('') || `<p class="text-xs sm:text-sm text-slate-500 bg-white p-6 rounded-2xl border text-center">${currentLang === 'ht' ? 'Okenn devwa pou kounye a.' : 'Aucun devoir pour le moment.'}</p>`;
  } catch (err) {
    notify(err.message, true);
  }
}

async function handleCreateAssignment(e) {
  e.preventDefault();
  try {
    const fd = new FormData();
    fd.append('title', document.getElementById('assign-title').value);
    fd.append('class_name', document.getElementById('assign-class').value);
    fd.append('due_date', document.getElementById('assign-due').value);
    fd.append('max_score', document.getElementById('assign-max').value);
    fd.append('description', document.getElementById('assign-desc').value);
    if (document.getElementById('assign-file').files[0]) {
      fd.append('attachment', document.getElementById('assign-file').files[0]);
    }
    const res = await apiFetch('/api/assignments', { method: 'POST', body: fd });
    notify(res.message);
    e.target.reset();
    loadAssignments();
  } catch (err) {
    notify(err.message, true);
  }
}

async function handleSubmitWork(e, assignmentId) {
  e.preventDefault();
  try {
    const fd = new FormData();
    fd.append('file', e.target.querySelector('input[type="file"]').files[0]);
    const res = await apiFetch(`/api/assignments/${assignmentId}/submit`, { method: 'POST', body: fd });
    notify(res.message);
    loadAssignments();
  } catch (err) {
    notify(err.message, true);
  }
}

async function viewSubmissions(assignmentId, title) {
  try {
    const subs = await apiFetch(`/api/assignments/${assignmentId}/submissions`);
    const panel = document.getElementById('submissions-panel');
    panel.classList.remove('hidden');
    panel.innerHTML = `
      <div class="flex justify-between items-center mb-3">
        <h4 class="font-bold text-base sm:text-lg">${title}</h4>
        <button onclick="document.getElementById('submissions-panel').classList.add('hidden')" class="text-xs text-slate-500 hover:text-slate-800 font-bold">✕</button>
      </div>
      <div class="space-y-3">
        ${subs.map(s => `
          <div class="p-3.5 border border-slate-200 rounded-xl flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
            <div>
              <div class="font-bold text-sm">${s.full_name} <span class="text-xs font-normal text-slate-500">(${s.class_name})</span></div>
              <div class="text-xs text-slate-500">${s.status ? s.status.toUpperCase() : '—'}</div>
            </div>
            ${s.submission_id ? `
              <div class="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                <a href="/api/submissions/${s.submission_id}/download?token=${token}" class="bg-slate-800 text-white px-3 py-1.5 rounded-xl text-xs font-medium">${s.original_name}</a>
                <input type="number" id="grade-${s.submission_id}" value="${s.grade ?? ''}" placeholder="Note" class="w-20 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs" />
                <input type="text" id="fb-${s.submission_id}" value="${s.feedback ?? ''}" placeholder="Commentaire" class="flex-1 sm:w-44 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs" />
                <button onclick="gradeWork(${s.submission_id})" class="bg-emerald-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold">OK</button>
              </div>
            ` : '<span class="text-xs text-rose-600 font-semibold">—</span>'}
          </div>
        `).join('')}
      </div>
    `;
    panel.scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    notify(err.message, true);
  }
}

async function gradeWork(submissionId) {
  try {
    const grade = document.getElementById(`grade-${submissionId}`).value;
    const feedback = document.getElementById(`fb-${submissionId}`).value;
    const res = await apiFetch(`/api/submissions/${submissionId}/grade`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ grade, feedback })
    });
    notify(res.message);
    loadTeacherDashboard();
  } catch (err) {
    notify(err.message, true);
  }
}

async function loadAnnouncements() {
  try {
    const list = await apiFetch('/api/announcements');
    document.getElementById('announcements-list').innerHTML = list.map(a => `
      <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div>
          <span class="text-xs font-semibold text-indigo-600">${a.school} • ${a.class_name} • ${a.author_name}</span>
          <h4 class="font-bold text-base sm:text-lg mt-0.5">${a.title}</h4>
          <p class="text-xs sm:text-sm text-slate-700 mt-1 break-anywhere">${a.content}</p>
        </div>
        <div class="bg-slate-50 p-3 rounded-xl space-y-2">
          <div class="text-xs font-bold text-slate-500">(${a.comments.length})</div>
          ${a.comments.map(c => `<div class="text-xs bg-white p-2 rounded-lg border border-slate-100 break-anywhere"><b>${c.full_name} (${c.class_name}):</b> ${c.message}</div>`).join('')}
          <form onsubmit="handleComment(event, ${a.id})" class="flex gap-2 pt-1">
            <input type="text" required placeholder="..." class="flex-1 min-w-0 border border-slate-300 rounded-xl px-3 py-1.5 text-xs bg-white" />
            <button type="submit" class="bg-slate-800 text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold shrink-0">${t('btn_send')}</button>
          </form>
        </div>
      </div>
    `).join('') || `<p class="text-xs sm:text-sm text-slate-500 bg-white p-6 rounded-2xl border text-center">${currentLang === 'ht' ? 'Okenn anons.' : 'Aucune annonce.'}</p>`;
  } catch (err) {
    notify(err.message, true);
  }
}

async function handleCreateAnnouncement(e) {
  e.preventDefault();
  try {
    const res = await apiFetch('/api/announcements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: document.getElementById('ann-title').value,
        class_name: document.getElementById('ann-class').value,
        content: document.getElementById('ann-content').value,
        target_student_id: document.getElementById('ann-target').value || null
      })
    });
    notify(res.message);
    e.target.reset();
    loadAnnouncements();
  } catch (err) {
    notify(err.message, true);
  }
}

async function handleComment(e, annId) {
  e.preventDefault();
  try {
    const input = e.target.querySelector('input');
    const res = await apiFetch(`/api/announcements/${annId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: input.value })
    });
    notify(res.message);
    loadAnnouncements();
  } catch (err) {
    notify(err.message, true);
  }
}

async function loadCalendar() {
  try {
    const events = await apiFetch('/api/calendar');
    document.getElementById('calendar-list').innerHTML = events.map(ev => `
      <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
        <span class="text-[11px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800">${ev.school} • ${ev.class_name} • ${ev.event_type}</span>
        <h4 class="font-bold text-sm sm:text-base mt-2.5 text-slate-900">${ev.title}</h4>
        <p class="text-xs text-slate-500 mt-1">${new Date(ev.event_date).toLocaleString('fr-FR')}</p>
        <p class="text-xs sm:text-sm text-slate-600 mt-2 break-anywhere">${ev.description || ''}</p>
      </div>
    `).join('') || `<p class="text-xs sm:text-sm text-slate-500 col-span-full bg-white p-6 rounded-2xl border text-center">${currentLang === 'ht' ? 'Okenn evènman.' : 'Aucun événement.'}</p>`;
  } catch (err) {
    console.error(err);
  }
}

async function handleAddCalendar(e) {
  e.preventDefault();
  try {
    const res = await apiFetch('/api/calendar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: document.getElementById('cal-title').value,
        class_name: document.getElementById('cal-class').value,
        event_date: document.getElementById('cal-date').value,
        event_type: document.getElementById('cal-type').value
      })
    });
    notify(res.message);
    e.target.reset();
    loadCalendar();
  } catch (err) {
    notify(err.message, true);
  }
}

async function loadStudents() {
  try {
    const students = await apiFetch('/api/students');
    const targetSel = document.getElementById('ann-target');
    targetSel.innerHTML = `<option value="">${t('all_students_class')}</option>` +
      students.filter(s => s.status === 'approved').map(s => `<option value="${s.id}">${s.full_name} (${s.class_name})</option>`).join('');

    document.getElementById('students-table-box').innerHTML = `
      <table class="w-full text-xs sm:text-sm text-left min-w-[540px]">
        <thead class="bg-slate-100 text-[11px] uppercase text-slate-600">
          <tr><th class="p-3.5">Nom</th><th class="p-3.5">École</th><th class="p-3.5">Classe</th><th class="p-3.5">Statut</th><th class="p-3.5">Actions</th></tr>
        </thead>
        <tbody>
          ${students.map(s => `
            <tr class="border-t border-slate-100 hover:bg-slate-50">
              <td class="p-3.5 font-medium">${s.full_name} <span class="text-xs text-slate-400">(@${s.username})</span></td>
              <td class="p-3.5 font-bold text-slate-700">${s.school}</td>
              <td class="p-3.5">${s.class_name}</td>
              <td class="p-3.5 uppercase text-xs font-bold ${s.status === 'approved' ? 'text-emerald-600' : s.status === 'rejected' ? 'text-rose-600' : 'text-amber-600'}">${s.status}</td>
              <td class="p-3.5 space-x-1.5 whitespace-nowrap">
                <button onclick="changeStudentStatus(${s.id}, 'approved')" class="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-lg text-xs font-semibold">✓</button>
                <button onclick="changeStudentStatus(${s.id}, 'rejected')" class="bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1 rounded-lg text-xs font-semibold">✕</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } catch (err) {
    console.error(err);
  }
}

async function changeStudentStatus(id, status) {
  try {
    const res = await apiFetch(`/api/students/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    notify(res.message);
    loadStudents();
    loadTeacherDashboard();
    loadGroupMembers();
  } catch (err) {
    notify(err.message, true);
  }
}

async function loadAuditLogs() {
  try {
    const logs = await apiFetch('/api/audit-logs');
    document.getElementById('audit-logs-box').innerHTML = logs.map(l =>
      `<div class="py-1 border-b border-slate-200/60">[${new Date(l.created_at).toLocaleString('fr-FR')}] <b>${l.full_name || 'Système'}</b> (${l.action}) : ${l.details}</div>`
    ).join('');
  } catch (err) {
    console.error(err);
  }
}

function downloadBackup() {
  window.location.href = `/api/backup?token=${token}`;
}

async function loadNotifications() {
  try {
    const notes = await apiFetch('/api/notifications');
    const unread = notes.filter(n => !n.is_read).length;
    document.getElementById('notif-count').textContent = unread;
    document.getElementById('notif-list').innerHTML = notes.map(n =>
      `<div class="p-2.5 rounded-xl break-anywhere ${n.is_read ? 'bg-slate-50 text-slate-600' : 'bg-emerald-50 text-slate-900 font-semibold border border-emerald-200'}">${n.message}</div>`
    ).join('') || '<p class="text-slate-500 text-center py-4">—</p>';
  } catch (err) {
    console.error(err);
  }
}

async function showNotifications() {
  document.getElementById('notif-modal').classList.remove('hidden');
  await apiFetch('/api/notifications/read', { method: 'POST' });
  document.getElementById('notif-count').textContent = '0';
}

function loadProfileForm() {
  document.getElementById('prof-fullname').value = currentUser.full_name || '';
  document.getElementById('prof-email').value = currentUser.email || '';
  document.getElementById('prof-new-password').value = '';
  document.getElementById('prof-contact').value = currentUser.contact || '';
  document.getElementById('prof-bio').value = currentUser.bio || '';

  document.getElementById('prof-display-username').textContent = `@${currentUser.username}`;
  document.getElementById('prof-display-role').textContent =
    `${currentUser.role === 'teacher' ? t('role_teacher') : t('role_student')}${currentUser.is_admin ? ' (' + t('role_admin') + ')' : ''} • ${currentUser.school} (${currentUser.class_name})`;

  const previewImg = document.getElementById('prof-avatar-preview');
  const initialsEl = document.getElementById('prof-avatar-initials');
  if (currentUser.avatar_url) {
    previewImg.src = currentUser.avatar_url;
    previewImg.classList.remove('hidden');
    initialsEl.classList.add('hidden');
  } else {
    const initials = (currentUser.full_name || 'KK').split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
    initialsEl.textContent = initials;
    previewImg.classList.add('hidden');
    initialsEl.classList.remove('hidden');
  }
}

function previewSelectedAvatar(e) {
  const file = e.target.files[0];
  if (!file) return;
  const previewImg = document.getElementById('prof-avatar-preview');
  const initialsEl = document.getElementById('prof-avatar-initials');
  previewImg.src = URL.createObjectURL(file);
  previewImg.classList.remove('hidden');
  initialsEl.classList.add('hidden');
}

async function handleUpdateProfile(e) {
  e.preventDefault();
  try {
    const fd = new FormData();
    fd.append('full_name', document.getElementById('prof-fullname').value);
    fd.append('email', document.getElementById('prof-email').value);
    fd.append('new_password', document.getElementById('prof-new-password').value);
    fd.append('contact', document.getElementById('prof-contact').value);
    fd.append('bio', document.getElementById('prof-bio').value);
    if (document.getElementById('prof-avatar').files[0]) {
      fd.append('avatar', document.getElementById('prof-avatar').files[0]);
    }
    const res = await apiFetch('/api/auth/profile', { method: 'PUT', body: fd });
    if (res.user) {
      currentUser = { ...currentUser, ...res.user };
      localStorage.setItem('kv_user', JSON.stringify(currentUser));
      loadProfileForm();
      updateHeaderProfileUI();
    }
    notify(res.message);
  } catch (err) {
    notify(err.message, true);
  }
}

initApp();
