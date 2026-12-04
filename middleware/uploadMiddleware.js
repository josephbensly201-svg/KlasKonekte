// Configuration sécurisée Multer pour l'envoi de fichiers
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const ALLOWED_EXTENSIONS = [
  '.pdf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx',
  '.txt', '.py', '.js', '.html', '.css', '.c', '.cpp', '.java',
  '.zip', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.mp4', '.webm'
];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let subFolder = 'documents';
    if (req.uploadCategory === 'assignments') subFolder = 'assignments';
    if (req.uploadCategory === 'submissions') subFolder = 'submissions';
    if (req.uploadCategory === 'avatars') subFolder = 'avatars';
    if (req.uploadCategory === 'social') subFolder = 'social';

    const targetDir = path.join(__dirname, '..', 'uploads', subFolder);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    cb(null, targetDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path.basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .substring(0, 40);
    cb(null, `${Date.now()}_${safeBase}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ALLOWED_EXTENSIONS.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`Type de fichier (${ext}) non autorisé.`), false);
  }
};

const maxMb = parseInt(process.env.MAX_FILE_SIZE_MB || '25', 10);

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxMb * 1024 * 1024 }
});

module.exports = upload;
