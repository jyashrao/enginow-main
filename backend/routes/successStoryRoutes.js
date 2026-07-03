const express = require('express');
const router = express.Router();
const {
  getSuccessStories,
  createSuccessStory,
  deleteSuccessStory,
} = require('../controllers/successStoryController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public route to view stories
router.get('/', getSuccessStories);

// Admin-only routes to manage stories
router.post('/', protect, authorize('Admin'), createSuccessStory);
router.delete('/:id', protect, authorize('Admin'), deleteSuccessStory);

module.exports = router;
