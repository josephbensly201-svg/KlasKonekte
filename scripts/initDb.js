// Initialisation de la base de données KlasKonekte (Production — 3 Admins fondateurs, écoles, cours et comptes élèves)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('../models/db');

async function seed() {
  try {
    const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    const statements = schema.split(';').map(s => s.trim()).filter(Boolean);
    for (const stmt of statements) {
      await db.runAsync(stmt);
    }

    // Établissements initiaux
    const defaultSchools = [
      ['CFEM', 'College Foyer Evangelique de Milot (CFEM)', 'Milot'],
      ['CVEM', "College la Voix de L'Esperance de Milot (CVEM)", 'Milot'],
      ['CMIM', 'College Marie Immacule de Milot (CMIM)', 'Milot']
    ];
    for (const [code, fullName, city] of defaultSchools) {
      await db.runAsync(
        'INSERT OR IGNORE INTO schools (code, full_name, city) VALUES (?, ?, ?)',
        [code, fullName, city]
      );
    }

    const defaultTeacherHash = await bcrypt.hash('Pwofese123!', 10);

    // Les 3 professeurs fondateurs sont Administrateurs (is_admin = 1)
    const adminTeachers = [
      {
        full_name: 'Bensly JOSEPH',
        email: 'bensly.joseph@cfem.ht',
        username: 'bensly',
        school: 'CFEM',
        school_full_name: 'College Foyer Evangelique de Milot (CFEM)',
        class_name: 'NS4',
        class_code: 'CFEM-NS4',
        bio: 'Administrateur & Professeur d’Informatique — CFEM',
        contact: '+509 3700-1001'
      },
      {
        full_name: 'Wilkenson TELFORT',
        email: 'wilkenson.telfort@cvem.ht',
        username: 'wilkenson',
        school: 'CVEM',
        school_full_name: "College la Voix de L'Esperance de Milot (CVEM)",
        class_name: 'NS4',
        class_code: 'CVEM-NS4',
        bio: 'Administrateur & Professeur d’Informatique — CVEM',
        contact: '+509 3700-1002'
      },
      {
        full_name: 'Hantz Dudley JOSEPH',
        email: 'hantz.joseph@cmim.ht',
        username: 'hantz',
        school: 'CMIM',
        school_full_name: 'College Marie Immacule de Milot (CMIM)',
        class_name: 'NS4',
        class_code: 'CMIM-NS4',
        bio: 'Administrateur & Professeur d’Informatique — CMIM',
        contact: '+509 3700-1003'
      }
    ];

    for (const t of adminTeachers) {
      const exists = await db.getAsync('SELECT id FROM users WHERE username = ?', [t.username]);
      if (!exists) {
        await db.runAsync(
          `INSERT INTO users (full_name, email, username, password_hash, role, is_admin, school, school_full_name, class_name, class_code, status, bio, contact)
           VALUES (?, ?, ?, ?, 'teacher', 1, ?, ?, ?, ?, 'approved', ?, ?)`,
          [t.full_name, t.email, t.username, defaultTeacherHash, t.school, t.school_full_name, t.class_name, t.class_code, t.bio, t.contact]
        );
      } else {
        await db.runAsync('UPDATE users SET is_admin = 1 WHERE username = ?', [t.username]);
      }
    }

    // Comptes élèves de démonstration
    const studentHash = await bcrypt.hash('Elev123!', 10);
    const demoStudents = [
      ['Marie-Claire Pierre', 'marie@cfem.ht', 'marie', 'CFEM', 'College Foyer Evangelique de Milot (CFEM)', 'NS4', 'approved', 'Passionnée par l’algorithmique et le développement web !'],
      ['Jean-Luc Baptiste', 'jeanluc@cfem.ht', 'jeanluc', 'CFEM', 'College Foyer Evangelique de Milot (CFEM)', 'NS4', 'approved', 'Toujours prêt pour les travaux pratiques.'],
      ['Widler Joseph', 'widler@cvem.ht', 'widler', 'CVEM', "College la Voix de L'Esperance de Milot (CVEM)", 'NS3', 'approved', 'Élève NS3 CVEM.'],
      ['Steevenson Jean', 'steeve@cmim.ht', 'steeve', 'CMIM', 'College Marie Immacule de Milot (CMIM)', 'NS4', 'pending', 'Nouvel élève CMIM.']
    ];

    for (const [name, email, uname, school, schoolFull, cls, status, bio] of demoStudents) {
      const exists = await db.getAsync('SELECT id FROM users WHERE username = ?', [uname]);
      if (!exists) {
        await db.runAsync(
          `INSERT INTO users (full_name, email, username, password_hash, role, is_admin, school, school_full_name, class_name, class_code, status, bio)
           VALUES (?, ?, ?, ?, 'student', 0, ?, ?, ?, ?, ?, ?)`,
          [name, email, uname, studentHash, school, schoolFull, cls, `${school}-${cls}`, status, bio]
        );
      }
    }

    const bensly = await db.getAsync("SELECT id FROM users WHERE username = 'bensly'");
    if (bensly) {
      const courseExists = await db.getAsync('SELECT id FROM courses LIMIT 1');
      if (!courseExists) {
        await db.runAsync(
          'INSERT INTO courses (name, school, class_name, teacher_id) VALUES (?, ?, ?, ?)',
          ['Informatique & Algorithmique', 'CFEM', 'NS4', bensly.id]
        );
      }
      const postExists = await db.getAsync('SELECT id FROM social_posts LIMIT 1');
      if (!postExists) {
        await db.runAsync(
          `INSERT INTO social_posts (author_id, school, class_name, scope, content, is_pinned)
           VALUES (?, 'CFEM', 'NS4', 'class', ?, 1)`,
          [bensly.id, 'Bienvenue sur KlasKonekte ! Partagez vos questions de cours, vos idées de projets et mentionnez vos camarades avec @username.']
        );
      }
    }

    console.log('✅ Base de données KlasKonekte v5.0 (Production, Bilingue FR/HT & PWA) initialisée !');
  } catch (err) {
    console.error('Erreur initialisation base de données :', err);
  }
}

if (require.main === module) {
  seed().then(() => process.exit(0));
}

module.exports = seed;
