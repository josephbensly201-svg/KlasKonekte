// Contrôleur tableau de bord, annonces, calendrier, notifications et sauvegarde
const db = require('../models/db');
const { logActivity } = require('../middleware/authMiddleware');

exports.getTeacherDashboard = async (req, res) => {
  try {
    const school = req.user.school;

    const students = await db.allAsync(
      "SELECT id, full_name, username, email, class_name, status FROM users WHERE role = 'student' AND school = ?",
      [school]
    );
    const approvedStudents = students.filter(s => s.status === 'approved');
    const pendingStudents = students.filter(s => s.status === 'pending');

    const assignments = await db.allAsync(
      'SELECT id, title, class_name, due_date, max_score FROM assignments WHERE school = ?',
      [school]
    );

    const submissions = await db.allAsync(
      `SELECT s.* FROM submissions s
       JOIN assignments a ON s.assignment_id = a.id
       WHERE a.school = ?`,
      [school]
    );

    const gradedSubs = submissions.filter(s => s.grade !== null && s.grade !== undefined);
    const classAverage = gradedSubs.length > 0
      ? (gradedSubs.reduce((acc, s) => acc + Number(s.grade), 0) / gradedSubs.length).toFixed(2)
      : 0;

    const expectedTotal = approvedStudents.length * assignments.length;
    const participationRate = expectedTotal > 0
      ? Math.round((submissions.length / expectedTotal) * 100)
      : 0;

    const atRiskStudents = [];
    for (const st of approvedStudents) {
      const stSubs = submissions.filter(s => s.student_id === st.id);
      const stGraded = stSubs.filter(s => s.grade !== null);
      const avg = stGraded.length > 0
        ? stGraded.reduce((sum, s) => sum + Number(s.grade), 0) / stGraded.length
        : null;
      const missingCount = assignments.length - stSubs.length;

      if ((avg !== null && avg < 60) || missingCount >= 2) {
        atRiskStudents.push({
          id: st.id,
          full_name: st.full_name,
          class_name: st.class_name,
          average: avg !== null ? avg.toFixed(1) : 'Aucune note',
          missing_assignments: missingCount
        });
      }
    }

    res.json({
      school,
      school_full_name: req.user.school_full_name,
      total_students: approvedStudents.length,
      pending_approvals: pendingStudents.length,
      total_assignments: assignments.length,
      total_submissions: submissions.length,
      class_average: classAverage,
      participation_rate: participationRate,
      at_risk_students: atRiskStudents
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createAnnouncement = async (req, res) => {
  try {
    const { title, content, target_student_id, class_name } = req.body;
    const targetClass = (class_name || req.user.class_name || 'NS4').trim();
    const school = req.user.school;
    const classCode = `${school}-${targetClass.toUpperCase().replace(/\s+/g, '')}`;

    const result = await db.runAsync(
      `INSERT INTO announcements (title, content, author_id, target_student_id, school, class_name, class_code)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, content, req.user.id, target_student_id || null, school, targetClass, classCode]
    );

    if (target_student_id) {
      await db.runAsync(
        'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
        [target_student_id, `Message privé du professeur (${school}) : "${title}"`]
      );
    } else {
      const students = targetClass.toUpperCase() === 'TOUT'
        ? await db.allAsync("SELECT id FROM users WHERE role = 'student' AND status = 'approved' AND school = ?", [school])
        : await db.allAsync("SELECT id FROM users WHERE role = 'student' AND status = 'approved' AND school = ? AND class_name = ?", [school, targetClass]);

      for (const st of students) {
        await db.runAsync(
          'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
          [st.id, `Nouvelle annonce (${school} - ${targetClass}) : "${title}"`]
        );
      }
    }

    res.status(201).json({ message: `Annonce publiée pour ${targetClass} (${school}) !`, id: result.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAnnouncements = async (req, res) => {
  try {
    let sql = `SELECT a.*, u.full_name as author_name FROM announcements a
               JOIN users u ON a.author_id = u.id
               WHERE a.school = ?`;
    const params = [req.user.school];

    if (req.user.role === 'student') {
      sql += " AND (a.class_name = ? OR UPPER(a.class_name) = 'TOUT') AND (a.target_student_id IS NULL OR a.target_student_id = ?)";
      params.push(req.user.class_name, req.user.id);
    }
    sql += ' ORDER BY a.created_at DESC';

    const list = await db.allAsync(sql, params);
    for (const item of list) {
      item.comments = await db.allAsync(
        `SELECT c.*, u.full_name, u.role, u.class_name FROM comments c
         JOIN users u ON c.user_id = u.id
         WHERE c.announcement_id = ? ORDER BY c.created_at ASC`,
        [item.id]
      );
    }
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { message } = req.body;
    const ann = await db.getAsync('SELECT * FROM announcements WHERE id = ?', [req.params.id]);
    if (!ann) return res.status(404).json({ error: 'Annonce introuvable.' });

    await db.runAsync(
      'INSERT INTO comments (announcement_id, user_id, message) VALUES (?, ?, ?)',
      [req.params.id, req.user.id, message]
    );

    if (req.user.role === 'student') {
      const teachers = await db.allAsync(
        "SELECT id FROM users WHERE role = 'teacher' AND school = ?",
        [ann.school]
      );
      for (const t of teachers) {
        await db.runAsync(
          'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
          [t.id, `${req.user.full_name} (${req.user.class_name}) a répondu sur "${ann.title}" : "${message.substring(0, 60)}"`]
        );
      }
    }

    res.status(201).json({ message: 'Réponse ajoutée !' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCalendar = async (req, res) => {
  try {
    let sql = 'SELECT * FROM calendar_events WHERE school = ?';
    const params = [req.user.school];
    if (req.user.role === 'student') {
      sql += " AND (class_name = ? OR UPPER(class_name) = 'TOUT')";
      params.push(req.user.class_name);
    }
    sql += ' ORDER BY event_date ASC';
    const events = await db.allAsync(sql, params);
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addCalendarEvent = async (req, res) => {
  try {
    const { title, event_date, event_type, description, class_name } = req.body;
    const targetClass = (class_name || req.user.class_name || 'NS4').trim();
    const school = req.user.school;
    const classCode = `${school}-${targetClass.toUpperCase().replace(/\s+/g, '')}`;

    await db.runAsync(
      'INSERT INTO calendar_events (title, event_date, event_type, description, school, class_name, class_code) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, event_date, event_type || 'événement', description || '', school, targetClass, classCode]
    );
    res.status(201).json({ message: `Événement ajouté pour ${targetClass} (${school}).` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getNotifications = async (req, res) => {
  try {
    const notes = await db.allAsync(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30',
      [req.user.id]
    );
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.markNotificationsRead = async (req, res) => {
  try {
    await db.runAsync('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]);
    res.json({ message: 'Notifications marquées comme lues.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAuditLogs = async (req, res) => {
  try {
    const logs = await db.allAsync(
      `SELECT l.*, u.full_name, u.role, u.school FROM audit_logs l
       LEFT JOIN users u ON l.user_id = u.id
       WHERE u.school = ? OR u.school IS NULL
       ORDER BY l.created_at DESC LIMIT 100`,
      [req.user.school]
    );
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.exportBackup = async (req, res) => {
  try {
    const school = req.user.school;
    const backup = {
      exported_at: new Date().toISOString(),
      school,
      users: await db.allAsync('SELECT id, full_name, email, username, role, is_admin, school, class_name, status, bio, contact, created_at FROM users WHERE school = ?', [school]),
      courses: await db.allAsync('SELECT * FROM courses WHERE school = ?', [school]),
      documents: await db.allAsync('SELECT * FROM documents WHERE school = ?', [school]),
      assignments: await db.allAsync('SELECT * FROM assignments WHERE school = ?', [school]),
      announcements: await db.allAsync('SELECT * FROM announcements WHERE school = ?', [school]),
      social_posts: await db.allAsync('SELECT * FROM social_posts WHERE school = ?', [school]),
      calendar_events: await db.allAsync('SELECT * FROM calendar_events WHERE school = ?', [school])
    };
    await logActivity(req.user.id, 'EXPORT_BACKUP', `Sauvegarde JSON ${school}`, req.ip);
    res.setHeader('Content-Disposition', `attachment; filename=backup_${school}_${Date.now()}.json`);
    res.json(backup);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
