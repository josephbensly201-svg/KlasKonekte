// Middleware d'authentification JWT, vérification des rôles (Teacher / Admin) et journal d'activité
const jwt = require('jsonwebtoken');
const db = require('../models/db');

const JWT_SECRET = process.env.JWT_SECRET || 'cle_secrete_production_klaskonekte_2026_x9z';

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = (authHeader && authHeader.split(' ')[1]) || req.query.token;

  if (!token) {
    return res.status(401).json({ error: 'Accès refusé. Veuillez vous connecter.' });
  }

  jwt.verify(token, JWT_SECRET, async (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Session invalide ou expirée.' });
    }
    req.user = user;
    try {
      await db.runAsync('UPDATE users SET last_active = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);
    } catch (_) {}
    next();
  });
}

function requireTeacher(req, res, next) {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ error: 'Accès réservé aux professeurs.' });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user.is_admin) {
    return res.status(403).json({ error: 'Accès réservé aux administrateurs de la plateforme.' });
  }
  next();
}

async function logActivity(userId, action, details, ip = '') {
  try {
    await db.runAsync(
      'INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)',
      [userId, action, details, ip]
    );
  } catch (e) {
    console.error('Erreur audit log:', e.message);
  }
}

module.exports = { authenticateToken, requireTeacher, requireAdmin, logActivity, JWT_SECRET };
