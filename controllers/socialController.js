// Contrôleur Mini Réseau Social KlasKonekte
const db = require('../models/db');
const { logActivity } = require('../middleware/authMiddleware');

async function notifyMentions(text, sender, contextLabel) {
  const matches = text.match(/@([a-zA-Z0-9_-]+)/g);
  if (!matches) return;
  const uniqueUsernames = [...new Set(matches.map(m => m.slice(1).toLowerCase()))];
  for (const uname of uniqueUsernames) {
    if (uname === sender.username.toLowerCase()) continue;
    const target = await db.getAsync(
      "SELECT id FROM users WHERE LOWER(username) = ? AND status = 'approved'",
      [uname]
    );
    if (target) {
      await db.runAsync(
        'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
        [target.id, `${sender.full_name} (@${sender.username}) vous a mentionné dans ${contextLabel} : "${text.substring(0, 60)}"`]
      );
    }
  }
}

exports.getPosts = async (req, res) => {
  try {
    const scope = req.query.scope || 'class';
    let sql = `
      SELECT p.*, u.full_name as author_name, u.username as author_username,
             u.role as author_role, u.is_admin as author_is_admin, u.avatar_url as author_avatar,
             u.school as author_school, u.class_name as author_class
      FROM social_posts p
      JOIN users u ON p.author_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (scope === 'teachers') {
      if (req.user.role !== 'teacher') {
        return res.status(403).json({ error: 'La Salle des Professeurs est réservée aux enseignants.' });
      }
      sql += " AND p.scope = 'teachers'";
    } else if (scope === 'school') {
      sql += " AND p.school = ? AND p.scope IN ('school', 'class')";
      params.push(req.user.school);
    } else {
      sql += " AND p.school = ? AND p.scope = 'class'";
      params.push(req.user.school);
      if (req.user.role === 'student') {
        sql += ' AND p.class_name = ?';
        params.push(req.user.class_name);
      } else if (req.query.class_name) {
        sql += ' AND p.class_name = ?';
        params.push(req.query.class_name);
      }
    }

    sql += ' ORDER BY p.is_pinned DESC, p.created_at DESC LIMIT 60';
    const posts = await db.allAsync(sql, params);

    for (const post of posts) {
      const likes = await db.allAsync(
        `SELECT pl.reaction, pl.user_id, u.full_name FROM post_likes pl
         JOIN users u ON pl.user_id = u.id WHERE pl.post_id = ?`,
        [post.id]
      );
      post.likes_count = likes.length;
      post.user_reaction = (likes.find(l => l.user_id === req.user.id) || {}).reaction || null;
      post.reaction_summary = {
        like: likes.filter(l => l.reaction === 'like').length,
        clap: likes.filter(l => l.reaction === 'clap').length,
        idea: likes.filter(l => l.reaction === 'idea').length
      };

      post.comments = await db.allAsync(
        `SELECT pc.*, u.full_name as author_name, u.username as author_username,
                u.role as author_role, u.avatar_url as author_avatar
         FROM post_comments pc
         JOIN users u ON pc.user_id = u.id
         WHERE pc.post_id = ?
         ORDER BY pc.created_at ASC`,
        [post.id]
      );
    }

    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createPost = async (req, res) => {
  try {
    const { content, scope, class_name } = req.body;
    if ((!content || !content.trim()) && !req.file) {
      return res.status(400).json({ error: 'Écrivez un message ou ajoutez une image pour publier.' });
    }

    const chosenScope = ['class', 'school', 'teachers'].includes(scope) ? scope : 'class';
    if (chosenScope === 'teachers' && req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Seuls les professeurs peuvent publier dans la Salle des Professeurs.' });
    }

    const targetClass = req.user.role === 'teacher' && class_name
      ? class_name.trim()
      : req.user.class_name;
    const imageUrl = req.file ? `/uploads/social/${req.file.filename}` : '';
    const cleanContent = (content || '').trim();

    const result = await db.runAsync(
      `INSERT INTO social_posts (author_id, school, class_name, scope, content, image_url)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, req.user.school, targetClass, chosenScope, cleanContent, imageUrl]
    );

    await notifyMentions(cleanContent, req.user, 'une publication');
    await logActivity(req.user.id, 'SOCIAL_POST', `Publication (${chosenScope}) #${result.id}`, req.ip);

    res.status(201).json({ message: 'Publication ajoutée au mur !', id: result.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.toggleReaction = async (req, res) => {
  try {
    const postId = parseInt(req.params.id, 10);
    const reaction = ['like', 'clap', 'idea'].includes(req.body.reaction) ? req.body.reaction : 'like';

    const post = await db.getAsync('SELECT * FROM social_posts WHERE id = ?', [postId]);
    if (!post) return res.status(404).json({ error: 'Publication introuvable.' });

    const existing = await db.getAsync(
      'SELECT * FROM post_likes WHERE post_id = ? AND user_id = ?',
      [postId, req.user.id]
    );

    if (existing && existing.reaction === reaction) {
      await db.runAsync('DELETE FROM post_likes WHERE id = ?', [existing.id]);
      return res.json({ message: 'Réaction retirée.' });
    } else if (existing) {
      await db.runAsync('UPDATE post_likes SET reaction = ? WHERE id = ?', [reaction, existing.id]);
      return res.json({ message: 'Réaction modifiée.' });
    } else {
      await db.runAsync(
        'INSERT INTO post_likes (post_id, user_id, reaction) VALUES (?, ?, ?)',
        [postId, req.user.id, reaction]
      );
      if (post.author_id !== req.user.id) {
        await db.runAsync(
          'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
          [post.author_id, `${req.user.full_name} (@${req.user.username}) a réagi à votre publication.`]
        );
      }
      return res.json({ message: 'Réaction enregistrée !' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addPostComment = async (req, res) => {
  try {
    const postId = parseInt(req.params.id, 10);
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Le commentaire ne peut pas être vide.' });
    }

    const post = await db.getAsync('SELECT * FROM social_posts WHERE id = ?', [postId]);
    if (!post) return res.status(404).json({ error: 'Publication introuvable.' });

    await db.runAsync(
      'INSERT INTO post_comments (post_id, user_id, content) VALUES (?, ?, ?)',
      [postId, req.user.id, content.trim()]
    );

    if (post.author_id !== req.user.id) {
      await db.runAsync(
        'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
        [post.author_id, `${req.user.full_name} (@${req.user.username}) a commenté votre publication : "${content.trim().substring(0, 60)}"`]
      );
    }

    await notifyMentions(content.trim(), req.user, 'un commentaire');
    res.status(201).json({ message: 'Commentaire ajouté !' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.togglePinPost = async (req, res) => {
  try {
    const postId = parseInt(req.params.id, 10);
    const post = await db.getAsync('SELECT * FROM social_posts WHERE id = ?', [postId]);
    if (!post) return res.status(404).json({ error: 'Publication introuvable.' });

    const nextPin = post.is_pinned ? 0 : 1;
    await db.runAsync('UPDATE social_posts SET is_pinned = ? WHERE id = ?', [nextPin, postId]);
    res.json({ message: nextPin ? 'Publication épinglée en haut !' : 'Publication désépinglée.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const postId = parseInt(req.params.id, 10);
    const post = await db.getAsync('SELECT * FROM social_posts WHERE id = ?', [postId]);
    if (!post) return res.status(404).json({ error: 'Publication introuvable.' });

    if (post.author_id !== req.user.id && req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Vous n’avez pas la permission de supprimer cette publication.' });
    }

    await db.runAsync('DELETE FROM post_comments WHERE post_id = ?', [postId]);
    await db.runAsync('DELETE FROM post_likes WHERE post_id = ?', [postId]);
    await db.runAsync('DELETE FROM social_posts WHERE id = ?', [postId]);
    await logActivity(req.user.id, 'DELETE_SOCIAL_POST', `Suppression publication #${postId}`, req.ip);
    res.json({ message: 'Publication supprimée.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
