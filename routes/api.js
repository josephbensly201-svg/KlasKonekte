// Routes API REST de KlasKonekte
const express = require('express');
const router = express.Router();
const { authenticateToken, requireTeacher, requireAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const authCtrl = require('../controllers/authController');
const socialCtrl = require('../controllers/socialController');
const docCtrl = require('../controllers/documentController');
const assignCtrl = require('../controllers/assignmentController');
const dashCtrl = require('../controllers/dashboardController');

// Routes publiques (Établissements, Inscription, Connexion)
router.get('/schools', authCtrl.getPublicSchools);
router.post('/auth/register', authCtrl.register);
router.post('/auth/login', authCtrl.login);

// Profil utilisateur
router.get('/auth/profile', authenticateToken, authCtrl.getProfile);
router.put('/auth/profile', authenticateToken, (req, res, next) => { req.uploadCategory = 'avatars'; next(); }, upload.single('avatar'), authCtrl.updateProfile);

// Administration de la plateforme (Les 3 professeurs fondateurs / admins)
router.get('/admin/overview', authenticateToken, requireAdmin, authCtrl.getAdminOverview);
router.post('/admin/schools', authenticateToken, requireAdmin, authCtrl.createSchool);
router.post('/admin/teachers', authenticateToken, requireAdmin, authCtrl.createTeacherAccount);
router.post('/admin/courses', authenticateToken, requireAdmin, authCtrl.createCourse);
router.get('/courses', authenticateToken, authCtrl.getCourses);

// Membres & Messagerie privée
router.get('/members', authenticateToken, authCtrl.getGroupMembers);
router.get('/messages/:userId', authenticateToken, authCtrl.getConversation);
router.post('/messages/:userId', authenticateToken, authCtrl.sendDirectMessage);

// Mini Réseau Social
router.get('/social/posts', authenticateToken, socialCtrl.getPosts);
router.post('/social/posts', authenticateToken, (req, res, next) => { req.uploadCategory = 'social'; next(); }, upload.single('image'), socialCtrl.createPost);
router.post('/social/posts/:id/like', authenticateToken, socialCtrl.toggleReaction);
router.post('/social/posts/:id/comment', authenticateToken, socialCtrl.addPostComment);
router.patch('/social/posts/:id/pin', authenticateToken, requireTeacher, socialCtrl.togglePinPost);
router.delete('/social/posts/:id', authenticateToken, socialCtrl.deletePost);

// Gestion des élèves
router.get('/students', authenticateToken, requireTeacher, authCtrl.getStudents);
router.patch('/students/:id/status', authenticateToken, requireTeacher, authCtrl.updateStudentStatus);

// Documents de cours
router.get('/documents', authenticateToken, docCtrl.getDocuments);
router.post('/documents', authenticateToken, requireTeacher, (req, res, next) => { req.uploadCategory = 'documents'; next(); }, upload.single('file'), docCtrl.uploadDocument);
router.put('/documents/:id', authenticateToken, requireTeacher, (req, res, next) => { req.uploadCategory = 'documents'; next(); }, upload.single('file'), docCtrl.updateDocumentVersion);
router.get('/documents/:id/download', authenticateToken, docCtrl.downloadDocument);

// Devoirs et soumissions
router.get('/assignments', authenticateToken, assignCtrl.getAssignments);
router.post('/assignments', authenticateToken, requireTeacher, (req, res, next) => { req.uploadCategory = 'assignments'; next(); }, upload.single('attachment'), assignCtrl.createAssignment);
router.post('/assignments/:id/submit', authenticateToken, (req, res, next) => { req.uploadCategory = 'submissions'; next(); }, upload.single('file'), assignCtrl.submitAssignment);
router.get('/assignments/:id/submissions', authenticateToken, requireTeacher, assignCtrl.getSubmissionsForAssignment);
router.patch('/submissions/:submissionId/grade', authenticateToken, requireTeacher, assignCtrl.gradeSubmission);
router.get('/submissions/:submissionId/download', authenticateToken, assignCtrl.downloadSubmission);

// Tableau de bord, Annonces, Calendrier, Notifications, Audit & Sauvegarde
router.get('/dashboard/stats', authenticateToken, requireTeacher, dashCtrl.getTeacherDashboard);
router.get('/announcements', authenticateToken, dashCtrl.getAnnouncements);
router.post('/announcements', authenticateToken, requireTeacher, dashCtrl.createAnnouncement);
router.post('/announcements/:id/comments', authenticateToken, dashCtrl.addComment);

router.get('/calendar', authenticateToken, dashCtrl.getCalendar);
router.post('/calendar', authenticateToken, requireTeacher, dashCtrl.addCalendarEvent);

router.get('/notifications', authenticateToken, dashCtrl.getNotifications);
router.post('/notifications/read', authenticateToken, dashCtrl.markNotificationsRead);

router.get('/audit-logs', authenticateToken, requireTeacher, dashCtrl.getAuditLogs);
router.get('/backup', authenticateToken, requireTeacher, dashCtrl.exportBackup);

module.exports = router;
