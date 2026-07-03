const Course = require('../models/Course');

/**
 * @desc    Create new course with detailed feedback
 * @route   POST /api/courses
 */
const createCourseRobust = async (req, res) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json(course);
  } catch (error) {
    console.error("Course Creation Error:", error);
    // Return specific mongoose validation errors if they exist
    res.status(400).json({ 
      message: error.code === 11000 ? 'Course title already exists' : error.message 
    });
  }
};

module.exports = {
  createCourseRobust,
};
