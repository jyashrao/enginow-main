const express = require('express');
const router = express.Router();
const { 
  getInternships, 
  createInternship, 
  updateInternship, 
  deleteInternship,
  applyInternship,
  getMyApplications,
  getRecruiterApplications,
  updateApplicationStatus
} = require('../controllers/internshipController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getInternships);
router.get('/my-applications', protect, getMyApplications);
router.get('/recruiter-apps', protect, authorize('Admin', 'Recruiter'), getRecruiterApplications);
router.put('/applications/:id/status', protect, authorize('Admin', 'Recruiter'), updateApplicationStatus);
router.post('/:id/apply', protect, applyInternship);

// Admin & Recruiter routes
router.post('/', protect, authorize('Admin', 'Recruiter'), createInternship);
router.route('/:id')
  .put(protect, authorize('Admin', 'Recruiter'), updateInternship)
  .delete(protect, authorize('Admin', 'Recruiter'), deleteInternship);

module.exports = router;