const express = require('express');
const router = express.Router();
const {
  generateQuestion,
  saveAttempt,
  smartSearch,
  popularSearchTags,
  courseNotify,
  courseView,
  aiTutor
} = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

// AI Quiz Generator routes
router.post('/ai-test/question', generateQuestion);
router.post('/ai-test/attempt', saveAttempt);

// Smart Search routes
router.get('/search', smartSearch);
router.get('/search/popular', popularSearchTags);

// Notifications and Course Analytics
router.post('/notify', courseNotify);
router.post('/course/view', courseView);

// AI Tutor Router
router.post('/ai-tutor', protect, aiTutor);

module.exports = router;
