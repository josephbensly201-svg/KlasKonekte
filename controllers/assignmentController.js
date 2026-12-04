// Contrôleur des devoirs, soumissions et évaluations
const path = require('path');
const db = require('../models/db');
const { logActivity } = require('../middleware/authMiddleware');

exports.createAssignment = async (req, res) => {
  try {
    const { title, description, due_date, max_score, class_name } = req.body;
    if (!title || !description || !due_date) {
      return res.status(400).json({ error: 'Titre, description et date limite obligatoires.' });
    }

    const targetClass = (class_name || req.user.class_name || 'NS4').trim();
    const school = req.user.school;
    const classCode = `${school}-${targetClass.toUpperCase().replace(/\s+/g, '')}`;
    const attachmentPath = req.file ? `/uploads/assignments/${req.file.filename}` : null;
    const attachmentName = req.file ? req.file.originalname : null;

    const result = await db.runAsync(
      `INSERT INTO assignments (title, description, school, class_name, class_code, due_date, max_score, attachment_path, attachment_name, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, school, targetClass, classCode, due_date, max_score || 100, attachmentPath, attachmentName, req.user.id]
    );

    await db.runAsync(
      `INSERT INTO calendar_events (title, event_date, event_type, description, school, class_name, class_code)
       VALUES (?, ?, 'devoir', ?, ?, ?, ?)`,
      [`Échéance (${targetClass}) : ${title}`, due_date, description, school, targetClass, classCode]
    );

    const students = targetClass.toUpperCase() === 'TOUT'
      ? await db.allAsync("SELECT id FROM users WHERE role = 'student' AND status = 'approved' AND school = ?", [school])
      : await db.allAsync("SELECT id FROM users WHERE role = 'student' AND status = 'approved' AND school = ? AND class_name = ?", [school, targetClass]);

    for (const st of students) {
      await db.runAsync(
        'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
        [st.id, `Nouveau devoir (${targetClass}) : "${title}" (Échéance : ${new Date(due_date).toLocaleString('fr-FR')})`]
      );
    }

    await logActivity(req.user.id, 'CREATE_ASSIGNMENT', `Création devoir #${result.id} pour ${school}/${targetClass}`, req.ip);
    res.status(201).json({ message: `Devoir publié pour la classe ${targetClass} (${school}) !`, id: result.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAssignments = async (req, res) => {
  try {
    let sql = 'SELECT * FROM assignments WHERE school = ?';
    const params = [req.user.school];

    if (req.user.role === 'student') {
      sql += " AND (class_name = ? OR UPPER(class_name) = 'TOUT')";
      params.push(req.user.class_name);
    }
    sql += ' ORDER BY due_date ASC';

    const assignments = await db.allAsync(sql, params);

    if (req.user.role === 'student') {
      const enriched = [];
      for (const a of assignments) {
        const sub = await db.getAsync(
          'SELECT * FROM submissions WHERE assignment_id = ? AND student_id = ?',
          [a.id, req.user.id]
        );
        let computedStatus = 'missing';
        if (sub) {
          if (sub.status === 'graded') computedStatus = 'graded';
          else if (sub.status === 'late') computedStatus = 'late';
          else computedStatus = 'submitted';
        } else if (new Date() > new Date(a.due_date)) {
          computedStatus = 'late';
        }
        enriched.push({ ...a, submission: sub || null, status_code: computedStatus });
      }
      return res.json(enriched);
    }

    const enrichedTeacher = [];
    for (const a of assignments) {
      const countRow = await db.getAsync(
        'SELECT COUNT(*) as total FROM submissions WHERE assignment_id = ?',
        [a.id]
      );
      enrichedTeacher.push({ ...a, submission_count: countRow.total });
    }
    res.json(enrichedTeacher);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.submitAssignment = async (req, res) => {
  try {
    const assignmentId = req.params.id;
    if (!req.file) {
      return res.status(400).json({ error: 'Veuillez joindre le fichier de votre devoir.' });
    }

    const assignment = await db.getAsync('SELECT * FROM assignments WHERE id = ?', [assignmentId]);
    if (!assignment) return res.status(404).json({ error: 'Devoir introuvable.' });

    const isLate = new Date() > new Date(assignment.due_date);
    const status = isLate ? 'late' : 'submitted';
    const filePath = `/uploads/submissions/${req.file.filename}`;

    const existing = await db.getAsync(
      'SELECT id FROM submissions WHERE assignment_id = ? AND student_id = ?',
      [assignmentId, req.user.id]
    );

    if (existing) {
      await db.runAsync(
        `UPDATE submissions SET file_path = ?, original_name = ?, status = ?, submitted_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [filePath, req.file.originalname, status, existing.id]
      );
    } else {
      await db.runAsync(
        `INSERT INTO submissions (assignment_id, student_id, file_path, original_name, status)
         VALUES (?, ?, ?, ?, ?)`,
        [assignmentId, req.user.id, filePath, req.file.originalname, status]
      );
    }

    const teachers = await db.allAsync(
      "SELECT id FROM users WHERE role = 'teacher' AND school = ?",
      [assignment.school]
    );
    for (const t of teachers) {
      await db.runAsync(
        'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
        [t.id, `${req.user.full_name} (${req.user.class_name}) a rendu le devoir "${assignment.title}"${isLate ? ' [EN RETARD]' : ''}`]
      );
    }

    await logActivity(req.user.id, 'SUBMIT_WORK', `Soumission devoir #${assignmentId}`, req.ip);
    res.json({
      message: isLate
        ? 'Devoir soumis, mais enregistré EN RETARD. Le professeur a été notifié.'
        : 'Devoir soumis avec succès ! Le professeur a été notifié.'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getSubmissionsForAssignment = async (req, res) => {
  try {
    const assignmentId = req.params.id;
    const assignment = await db.getAsync('SELECT * FROM assignments WHERE id = ?', [assignmentId]);
    if (!assignment) return res.status(404).json({ error: 'Devoir introuvable.' });

    let sql = `SELECT u.id as student_id, u.full_name, u.username, u.email, u.class_name,
                      s.id as submission_id, s.file_path, s.original_name, s.status, s.grade, s.feedback, s.submitted_at
               FROM users u
               LEFT JOIN submissions s ON u.id = s.student_id AND s.assignment_id = ?
               WHERE u.role = 'student' AND u.status = 'approved' AND u.school = ?`;
    const params = [assignmentId, req.user.school];

    if (assignment.class_name.toUpperCase() !== 'TOUT') {
      sql += ' AND u.class_name = ?';
      params.push(assignment.class_name);
    }
    sql += ' ORDER BY u.full_name ASC';

    const students = await db.allAsync(sql, params);
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.gradeSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { grade, feedback } = req.body;

    const sub = await db.getAsync(
      `SELECT s.*, a.title as assignment_title, a.school FROM submissions s
       JOIN assignments a ON s.assignment_id = a.id WHERE s.id = ?`,
      [submissionId]
    );
    if (!sub) return res.status(404).json({ error: 'Soumission introuvable.' });
    if (sub.school !== req.user.school && !req.user.is_admin) {
      return res.status(403).json({ error: 'Accès interdit.' });
    }

    await db.runAsync(
      `UPDATE submissions SET grade = ?, feedback = ?, status = 'graded', graded_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [grade, feedback || '', submissionId]
    );

    await db.runAsync(
      'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
      [sub.student_id, `Votre devoir "${sub.assignment_title}" a été corrigé ! Note : ${grade}`]
    );

    await logActivity(req.user.id, 'GRADE_WORK', `Correction soumission #${submissionId} (Note : ${grade})`, req.ip);
    res.json({ message: 'Note et commentaire enregistrés !' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.downloadSubmission = async (req, res) => {
  try {
    const sub = await db.getAsync('SELECT * FROM submissions WHERE id = ?', [req.params.submissionId]);
    if (!sub) return res.status(404).json({ error: 'Fichier introuvable.' });
    if (req.user.role === 'student' && sub.student_id !== req.user.id) {
      return res.status(403).json({ error: 'Accès interdit.' });
    }
    const absPath = path.join(__dirname, '..', sub.file_path);
    await logActivity(req.user.id, 'DOWNLOAD_SUBMISSION', `Téléchargement soumission #${sub.id}`, req.ip);
    res.download(absPath, sub.original_name);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
