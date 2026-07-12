const express = require('express');
const router = express.Router();
const {
  createEducator,
  getUsers,
  updateUser,
  deleteUser,
  approveBlog,
  getBlogs,
  getApplications,
  updateApplicationStatus,
  getTelemetryHUD,
  getSubscriptions,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * ADMIN ROUTES
 * All routes below are restricted to Admin role only.
 */
router.use(protect);
router.use(authorize('Admin'));

// Telemetry HUD
router.get('/telemetry', getTelemetryHUD);
router.get('/subscriptions', getSubscriptions);



// Educator Management
router.post('/create-educator', createEducator);

// User Management (Full CRUD)
router.get('/users', getUsers);
router.route('/users/:id')
  .put(updateUser)
  .delete(deleteUser);

// Content Moderation
router.get('/blogs', getBlogs);
router.put('/blogs/:id/approve', approveBlog);

// Application Tracking (Sorting for Internships/Training)
router.get('/applications', getApplications);
router.put('/applications/:id/status', updateApplicationStatus);

module.exports = router;
