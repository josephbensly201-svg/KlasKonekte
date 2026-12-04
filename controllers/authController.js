// Contrôleur d'authentification, profil, administration (création d'écoles, cours et comptes professeurs) et messagerie
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../models/db');
const { JWT_SECRET, logActivity } = require('../middleware/authMiddleware');

function buildClassCode(school, className) {
  return `${school.toUpperCase()}-${className.toUpperCase().replace(/\s+/g, '')}`;
}

exports.getPublicSchools = async (req, res) => {
  try {
    const schools = await db.allAsync('SELECT id, code, full_name, city FROM schools ORDER BY code ASC');
    res.json(schools);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.register = async (req, res) => {
  try {
    const { full_name, email, username, password, school, class_name } = req.body;
    if (!full_name || !email || !username || !password || !school || !class_name) {
      return res.status(400).json({ error: 'Tous les champs sont obligatoires.' });
    }

    const schoolCode = school.trim().toUpperCase();
    const schoolRow = await db.getAsync('SELECT * FROM schools WHERE code = ?', [schoolCode]);
    const schoolFullName = schoolRow ? schoolRow.full_name : schoolCode;
    const cleanClass = class_name.trim();
    const classCode = buildClassCode(schoolCode, cleanClass);

    const existing = await db.getAsync(
      'SELECT id FROM users WHERE email = ? OR username = ?',
      [email.trim(), username.trim()]
    );
    if (existing) {
      return res.status(400).json({ error: 'Cet e-mail ou nom d’utilisateur existe déjà.' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const result = await db.runAsync(
      `INSERT INTO users (full_name, email, username, password_hash, role, is_admin, school, school_full_name, class_name, class_code, status)
       VALUES (?, ?, ?, ?, 'student', 0, ?, ?, ?, ?, 'pending')`,
      [full_name.trim(), email.trim(), username.trim(), password_hash, schoolCode, schoolFullName, cleanClass, classCode]
    );

    const schoolTeachers = await db.allAsync(
      "SELECT id FROM users WHERE role = 'teacher' AND school = ?",
      [schoolCode]
    );
    for (const t of schoolTeachers) {
      await db.runAsync(
        'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
        [t.id, `Nouvelle demande d'inscription : ${full_name.trim()} (${schoolCode} - ${cleanClass})`]
      );
    }

    await logActivity(result.id, 'REGISTER', `Inscription élève ${full_name} dans ${schoolCode} / ${cleanClass}`, req.ip);
    res.status(201).json({
      message: `Inscription enregistrée pour ${schoolCode} (${cleanClass}). En attente de validation par un professeur de l'établissement.`
    });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur lors de l’inscription : ' + err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await db.getAsync(
      'SELECT * FROM users WHERE username = ? OR email = ?',
      [username.trim(), username.trim()]
    );

    if (!user) {
      return res.status(401).json({ error: 'Identifiant ou mot de passe incorrect.' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Identifiant ou mot de passe incorrect.' });
    }

    if (user.status === 'pending') {
      return res.status(403).json({ error: 'Votre compte est en attente de validation par un professeur.' });
    }
    if (user.status === 'rejected') {
      return res.status(403).json({ error: 'Votre demande d’inscription a été refusée.' });
    }

    await db.runAsync('UPDATE users SET last_active = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
        is_admin: Boolean(user.is_admin),
        school: user.school,
        school_full_name: user.school_full_name,
        class_name: user.class_name,
        class_code: user.class_code,
        full_name: user.full_name
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    await logActivity(user.id, 'LOGIN', `Connexion (${user.role}${user.is_admin ? '/ADMIN' : ''} - ${user.school})`, req.ip);

    res.json({
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        username: user.username,
        role: user.role,
        is_admin: Boolean(user.is_admin),
        school: user.school,
        school_full_name: user.school_full_name,
        class_name: user.class_name,
        class_code: user.class_code,
        bio: user.bio,
        contact: user.contact,
        avatar_url: user.avatar_url
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Erreur de connexion : ' + err.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await db.getAsync(
      `SELECT id, full_name, email, username, role, is_admin, school, school_full_name, class_name, class_code, status, bio, contact, avatar_url, created_at
       FROM users WHERE id = ?`,
      [req.user.id]
    );
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { full_name, email, new_password, bio, contact } = req.body;
    const current = await db.getAsync('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (!current) return res.status(404).json({ error: 'Utilisateur introuvable.' });

    const nextName = full_name ? full_name.trim() : current.full_name;
    const nextEmail = email ? email.trim() : current.email;
    const nextBio = bio !== undefined ? bio : current.bio;
    const nextContact = contact !== undefined ? contact : current.contact;
    const nextAvatar = req.file ? `/uploads/avatars/${req.file.filename}` : current.avatar_url;

    let nextPasswordHash = current.password_hash;
    if (new_password && new_password.trim().length > 0) {
      if (new_password.trim().length < 6) {
        return res.status(400).json({ error: 'Le nouveau mot de passe doit contenir au moins 6 caractères.' });
      }
      nextPasswordHash = await bcrypt.hash(new_password.trim(), 10);
    }

    await db.runAsync(
      `UPDATE users
       SET full_name = ?, email = ?, password_hash = ?, bio = ?, contact = ?, avatar_url = ?
       WHERE id = ?`,
      [nextName, nextEmail, nextPasswordHash, nextBio, nextContact, nextAvatar, req.user.id]
    );

    const updatedUser = await db.getAsync(
      `SELECT id, full_name, email, username, role, is_admin, school, school_full_name, class_name, class_code, bio, contact, avatar_url
       FROM users WHERE id = ?`,
      [req.user.id]
    );

    await logActivity(req.user.id, 'UPDATE_PROFILE', 'Mise à jour du profil', req.ip);
    res.json({ message: 'Profil mis à jour avec succès !', user: updatedUser });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'Cet e-mail est déjà utilisé par un autre compte.' });
    }
    res.status(500).json({ error: err.message });
  }
};

// =======================================================
// GESTION ADMINISTRATEUR : ÉCOLES, PROFESSEURS & COURS
// =======================================================
exports.getAdminOverview = async (req, res) => {
  try {
    const schools = await db.allAsync('SELECT * FROM schools ORDER BY code ASC');
    const teachers = await db.allAsync(
      "SELECT id, full_name, email, username, is_admin, school, school_full_name, class_name, created_at FROM users WHERE role = 'teacher' ORDER BY is_admin DESC, school ASC, full_name ASC"
    );
    const courses = await db.allAsync(
      `SELECT c.*, u.full_name as teacher_name FROM courses c
       LEFT JOIN users u ON c.teacher_id = u.id
       ORDER BY c.school ASC, c.class_name ASC, c.name ASC`
    );
    res.json({ schools, teachers, courses });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createSchool = async (req, res) => {
  try {
    const { code, full_name, city } = req.body;
    if (!code || !full_name) {
      return res.status(400).json({ error: "Le sigle et le nom complet de l'école sont obligatoires." });
    }
    const cleanCode = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    await db.runAsync(
      'INSERT INTO schools (code, full_name, city) VALUES (?, ?, ?)',
      [cleanCode, full_name.trim(), (city || '').trim()]
    );
    await logActivity(req.user.id, 'ADMIN_ADD_SCHOOL', `Ajout établissement ${cleanCode} (${full_name})`, req.ip);
    res.status(201).json({ message: `Établissement ${cleanCode} ajouté avec succès !` });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'Ce sigle d’établissement existe déjà.' });
    }
    res.status(500).json({ error: err.message });
  }
};

exports.createTeacherAccount = async (req, res) => {
  try {
    const { full_name, email, username, password, school_code, school_full_name, class_name, is_admin } = req.body;
    if (!full_name || !email || !username || !password || !school_code) {
      return res.status(400).json({ error: 'Nom complet, e-mail, identifiant, mot de passe et école sont requis.' });
    }

    const cleanSchool = school_code.trim().toUpperCase();
    let schoolRow = await db.getAsync('SELECT * FROM schools WHERE code = ?', [cleanSchool]);
    if (!schoolRow) {
      const fullLabel = (school_full_name || cleanSchool).trim();
      await db.runAsync('INSERT INTO schools (code, full_name) VALUES (?, ?)', [cleanSchool, fullLabel]);
      schoolRow = { code: cleanSchool, full_name: fullLabel };
    }

    const existing = await db.getAsync('SELECT id FROM users WHERE email = ? OR username = ?', [email.trim(), username.trim()]);
    if (existing) {
      return res.status(400).json({ error: 'Cet identifiant ou e-mail est déjà utilisé.' });
    }

    let cleanClass = 'NS4';
    if (Array.isArray(class_name)) {
      const unique = [...new Set(class_name.map(c => String(c).trim().toUpperCase()).filter(Boolean))];
      cleanClass = unique.includes('TOUT') || unique.length >= 4 ? 'TOUT' : (unique.join(', ') || 'NS4');
    } else if (typeof class_name === 'string' && class_name.trim()) {
      const parts = [...new Set(class_name.split(',').map(c => c.trim().toUpperCase()).filter(Boolean))];
      cleanClass = parts.includes('TOUT') || parts.length >= 4 ? 'TOUT' : (parts.join(', ') || 'NS4');
    }
    const classCode = buildClassCode(cleanSchool, cleanClass === 'TOUT' ? 'TOUT' : cleanClass.replace(/,\s*/g, '-'));
    const password_hash = await bcrypt.hash(password.trim(), 10);
    const adminFlag = is_admin ? 1 : 0;

    await db.runAsync(
      `INSERT INTO users (full_name, email, username, password_hash, role, is_admin, school, school_full_name, class_name, class_code, status)
       VALUES (?, ?, ?, ?, 'teacher', ?, ?, ?, ?, ?, 'approved')`,
      [full_name.trim(), email.trim(), username.trim(), password_hash, adminFlag, cleanSchool, schoolRow.full_name, cleanClass, classCode]
    );

    await logActivity(req.user.id, 'ADMIN_CREATE_TEACHER', `Création compte professeur ${full_name} (@${username}) pour ${cleanSchool}`, req.ip);
    res.status(201).json({ message: `Compte professeur créé pour ${full_name.trim()} (${cleanSchool}) !` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createCourse = async (req, res) => {
  try {
    const { name, school, class_name, teacher_id } = req.body;
    if (!name || !school || !class_name) {
      return res.status(400).json({ error: 'Nom du cours, école et classe sont obligatoires.' });
    }
    await db.runAsync(
      'INSERT INTO courses (name, school, class_name, teacher_id) VALUES (?, ?, ?, ?)',
      [name.trim(), school.trim().toUpperCase(), class_name.trim(), teacher_id || req.user.id]
    );
    await logActivity(req.user.id, 'ADMIN_ADD_COURSE', `Ajout cours "${name}" (${school} - ${class_name})`, req.ip);
    res.status(201).json({ message: `Cours "${name.trim()}" ajouté avec succès !` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCourses = async (req, res) => {
  try {
    const courses = await db.allAsync(
      `SELECT c.*, u.full_name as teacher_name FROM courses c
       LEFT JOIN users u ON c.teacher_id = u.id
       WHERE c.school = ? ORDER BY c.name ASC`,
      [req.user.school]
    );
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getStudents = async (req, res) => {
  try {
    const students = await db.allAsync(
      `SELECT id, full_name, email, username, school, school_full_name, class_name, status, bio, contact, avatar_url, created_at
       FROM users WHERE role = 'student' AND school = ? ORDER BY class_name ASC, full_name ASC`,
      [req.user.school]
    );
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateStudentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Statut invalide.' });
    }

    const student = await db.getAsync("SELECT * FROM users WHERE id = ? AND role = 'student'", [id]);
    if (!student) {
      return res.status(404).json({ error: 'Élève introuvable.' });
    }
    if (student.school !== req.user.school && !req.user.is_admin) {
      return res.status(403).json({
        error: `Vous ne pouvez valider que les élèves de ${req.user.school}.`
      });
    }

    await db.runAsync('UPDATE users SET status = ? WHERE id = ?', [status, id]);
    await db.runAsync(
      'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
      [student.id, `Statut de votre inscription à ${student.school} (${student.class_name}) : ${status === 'approved' ? 'APPROUVÉ' : 'REFUSÉ'}`]
    );
    await logActivity(req.user.id, 'STUDENT_STATUS', `Statut élève ${student.full_name} -> ${status}`, req.ip);
    res.json({ message: `Statut de ${student.full_name} mis à jour : ${status}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getGroupMembers = async (req, res) => {
  try {
    let members;
    if (req.user.role === 'student') {
      members = await db.allAsync(
        `SELECT id, full_name, username, role, is_admin, school, school_full_name, class_name, bio, contact, avatar_url, last_active,
                (strftime('%s', 'now') - strftime('%s', last_active)) < 300 AS is_online
         FROM users
         WHERE status = 'approved'
           AND id != ?
           AND (
             (role = 'student' AND school = ? AND class_name = ?)
             OR (role = 'teacher' AND school = ?)
           )
         ORDER BY is_online DESC, role DESC, full_name ASC`,
        [req.user.id, req.user.school, req.user.class_name, req.user.school]
      );
    } else {
      members = await db.allAsync(
        `SELECT id, full_name, username, role, is_admin, school, school_full_name, class_name, bio, contact, avatar_url, last_active,
                (strftime('%s', 'now') - strftime('%s', last_active)) < 300 AS is_online
         FROM users
         WHERE status = 'approved'
           AND id != ?
           AND (
             (role = 'student' AND school = ?)
             OR role = 'teacher'
           )
         ORDER BY is_online DESC, role DESC, school ASC, class_name ASC, full_name ASC`,
        [req.user.id, req.user.school]
      );
    }

    for (const m of members) {
      const row = await db.getAsync(
        'SELECT COUNT(*) as unread FROM direct_messages WHERE sender_id = ? AND receiver_id = ? AND is_read = 0',
        [m.id, req.user.id]
      );
      m.unread_count = row ? row.unread : 0;
    }

    res.json(members);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getConversation = async (req, res) => {
  try {
    const otherId = parseInt(req.params.userId, 10);
    await db.runAsync(
      'UPDATE direct_messages SET is_read = 1 WHERE sender_id = ? AND receiver_id = ?',
      [otherId, req.user.id]
    );

    const messages = await db.allAsync(
      `SELECT dm.*, u.full_name as sender_name, u.username as sender_username, u.avatar_url as sender_avatar
       FROM direct_messages dm
       JOIN users u ON dm.sender_id = u.id
       WHERE (dm.sender_id = ? AND dm.receiver_id = ?)
          OR (dm.sender_id = ? AND dm.receiver_id = ?)
       ORDER BY dm.created_at ASC`,
      [req.user.id, otherId, otherId, req.user.id]
    );
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.sendDirectMessage = async (req, res) => {
  try {
    const receiverId = parseInt(req.params.userId, 10);
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Le message ne peut pas être vide.' });
    }

    const receiver = await db.getAsync("SELECT id, full_name FROM users WHERE id = ? AND status = 'approved'", [receiverId]);
    if (!receiver) {
      return res.status(404).json({ error: 'Destinataire introuvable.' });
    }

    await db.runAsync(
      'INSERT INTO direct_messages (sender_id, receiver_id, content) VALUES (?, ?, ?)',
      [req.user.id, receiverId, content.trim()]
    );

    await db.runAsync(
      'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
      [receiverId, `Nouveau message privé de ${req.user.full_name} (@${req.user.username}) : "${content.trim().substring(0, 60)}"`]
    );

    res.status(201).json({ message: 'Message envoyé !' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
