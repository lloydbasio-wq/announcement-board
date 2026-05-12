const express = require('express');
const router = express.Router();
const AnnouncementController = require('../controllers/announcementController');
const authMiddleware = require('../middleware/auth');

// Public routes
router.get('/', AnnouncementController.getAll);
router.get('/:id', AnnouncementController.getById);

// Protected routes
router.post('/', authMiddleware, AnnouncementController.create);
router.put('/:id', authMiddleware, AnnouncementController.update);
router.delete('/:id', authMiddleware, AnnouncementController.delete);

module.exports = router;