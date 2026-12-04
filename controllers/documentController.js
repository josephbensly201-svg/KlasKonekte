// Contrôleur des documents de cours par établissement et classe
const path = require('path');
const fs = require('fs');
const db = require('../models/db');
const { logActivity } = require('../middleware/authMiddleware');

exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Veuillez sélectionner un fichier.' });
    }
    const { title, description, category, subject, class_name } = req.body;
    const targetClass = (class_name || req.user.class_name || 'NS4').trim();
    const school = req.user.school;
    const classCode = `${school}-${targetClass.toUpperCase().replace(/\s+/g, '')}`;
    const ext = path.extname(req.file.originalname).toLowerCase().replace('.', '');

    const result = await db.runAsync(
      `INSERT INTO documents (title, description, category, subject, school, class_name, class_code, file_path, original_name, file_type, file_size, uploaded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title || req.file.originalname,
        description || '',
        category || 'Cours',
        subject || 'Informatique',
        school,
        targetClass,
        classCode,
        `/uploads/documents/${req.file.filename}`,
        req.file.originalname,
        ext,
        req.file.size,
        req.user.id
      ]
    );

    const students = targetClass.toUpperCase() === 'TOUT'
      ? await db.allAsync("SELECT id FROM users WHERE role = 'student' AND status = 'approved' AND school = ?", [school])
      : await db.allAsync("SELECT id FROM users WHERE role = 'student' AND status = 'approved' AND school = ? AND class_name = ?", [school, targetClass]);

    for (const st of students) {
      await db.runAsync(
        'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
        [st.id, `Nouveau document (${school} - ${targetClass}) : "${title || req.file.originalname}"`]
      );
    }

    await logActivity(req.user.id, 'UPLOAD_DOC', `Publication document #${result.id} pour ${school}/${targetClass}`, req.ip);
    res.status(201).json({ message: `Document publié pour la classe ${targetClass} (${school}) !`, id: result.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateDocumentVersion = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category } = req.body;
    const doc = await db.getAsync('SELECT * FROM documents WHERE id = ?', [id]);
    if (!doc) return res.status(404).json({ error: 'Document introuvable.' });
    if (doc.school !== req.user.school && !req.user.is_admin) {
      return res.status(403).json({ error: 'Accès interdit au document d’un autre établissement.' });
    }

    const newVersion = doc.version + 1;
    let filePath = doc.file_path;
    let originalName = doc.original_name;
    let fileSize = doc.file_size;

    if (req.file) {
      filePath = `/uploads/documents/${req.file.filename}`;
      originalName = req.file.originalname;
      fileSize = req.file.size;
    }

    await db.runAsync(
      `UPDATE documents SET title = ?, description = ?, category = ?, file_path = ?, original_name = ?, file_size = ?, version = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [title || doc.title, description || doc.description, category || doc.category, filePath, originalName, fileSize, newVersion, id]
    );

    await logActivity(req.user.id, 'UPDATE_DOC', `Mise à jour document #${id} (v${newVersion})`, req.ip);
    res.json({ message: `Document mis à jour (Version ${newVersion}).` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getDocuments = async (req, res) => {
  try {
    const { search, category, type, class_name } = req.query;
    let sql = `SELECT d.*, u.full_name as author_name FROM documents d
               JOIN users u ON d.uploaded_by = u.id
               WHERE d.school = ?`;
    const params = [req.user.school];

    if (req.user.role === 'student') {
      sql += " AND (d.class_name = ? OR UPPER(d.class_name) = 'TOUT')";
      params.push(req.user.class_name);
    } else if (class_name) {
      sql += ' AND d.class_name = ?';
      params.push(class_name);
    }

    if (search) {
      sql += ' AND (d.title LIKE ? OR d.description LIKE ? OR d.subject LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term);
    }
    if (category) {
      sql += ' AND d.category = ?';
      params.push(category);
    }
    if (type) {
      sql += ' AND d.file_type = ?';
      params.push(type.toLowerCase());
    }

    sql += ' ORDER BY d.updated_at DESC';
    const docs = await db.allAsync(sql, params);
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.downloadDocument = async (req, res) => {
  try {
    const doc = await db.getAsync('SELECT * FROM documents WHERE id = ?', [req.params.id]);
    if (!doc) return res.status(404).json({ error: 'Document inexistant.' });
    if (doc.school !== req.user.school && !req.user.is_admin) {
      return res.status(403).json({ error: 'Accès interdit aux documents d’un autre établissement.' });
    }

    const absolutePath = path.join(__dirname, '..', doc.file_path);
    if (!fs.existsSync(absolutePath)) {
      return res.status(404).json({ error: 'Fichier introuvable sur le serveur.' });
    }

    await logActivity(req.user.id, 'DOWNLOAD_DOC', `Téléchargement "${doc.title}" (v${doc.version})`, req.ip);
    res.download(absolutePath, doc.original_name);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
