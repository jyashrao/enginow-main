const express = require('express');
const router = express.Router();
const { getCourses, createCourse, updateCourse, deleteCourse, completeLecture, getCourseById, addLectureNote, getCourseNotes, deleteLectureNote, saveLecturePosition, enrollCourse } = require('../controllers/courseController');
const { createCourseRobust } = require('../controllers/courseFixController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * COURSE ROUTES
 * Used by Jeet/Janmejay for Dashboard and Course listings
 */

// Public route to get courses
router.get('/', getCourses);

// Enrollment route
router.post('/:id/enroll', protect, enrollCourse);

// Lecture completion & position routes
router.post('/:id/lectures/:lectureId/complete', protect, completeLecture);
router.post('/:id/lectures/:lectureId/position', protect, saveLecturePosition);

// Notes routes
router.post('/:id/lectures/:lectureId/notes', protect, addLectureNote);
router.get('/:id/notes', protect, getCourseNotes);
router.delete('/:id/notes/:noteId', protect, deleteLectureNote);

// Admin routes
router.post('/', protect, authorize('Admin'), createCourseRobust);
router.route('/:id')
  .get(getCourseById)
  .put(protect, authorize('Admin'), updateCourse)
  .delete(protect, authorize('Admin'), deleteCourse);

router.get('/test', (req, res) => res.json({ message: 'Course Route Skeleton Working' }));

module.exports = router;
