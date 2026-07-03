const express = require('express');
const router = express.Router();
const { getTrainings, createTraining, updateTraining, deleteTraining } = require('../controllers/trainingController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getTrainings);

// Admin routes
router.post('/', protect, authorize('Admin'), createTraining);
router.route('/:id')
  .put(protect, authorize('Admin'), updateTraining)
  .delete(protect, authorize('Admin'), deleteTraining);

module.exports = router;
