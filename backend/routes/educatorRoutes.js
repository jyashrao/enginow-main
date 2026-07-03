const express = require('express');
const router = express.Router();
const { getMyCourses, updateCourseContent, getEnrolledStudents } = require('../controllers/educatorController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Course Management
router.get('/', (req, res) => res.json({ message: 'Educator Router Root reached' }));
router.get('/ping', (req, res) => res.json({ message: 'Educator route ping successful' }));
router.get('/courses', protect, authorize('Educator', 'Admin'), getMyCourses);
router.put('/courses/:id', protect, authorize('Educator', 'Admin'), updateCourseContent);

// Student Tracking
router.get('/students', protect, authorize('Educator', 'Admin'), getEnrolledStudents);

module.exports = router;
