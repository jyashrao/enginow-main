const Course = require('../models/Course');
const User = require('../models/User');
const mongoose = require('mongoose');

/**
 * @desc    Get Educator's assigned courses
 * @route   GET /api/educator/courses
 * @access  Private/Educator
 */
const getMyCourses = async (req, res) => {
  try {
    const courses = await Course.find({ instructor: req.user.id });
    res.json(courses);
  } catch (error) {
    console.error("getMyCourses Error:", error);
    res.status(500).json({ message: 'Error fetching educator courses' });
  }
};

/**
 * @desc    Update Course content (Resources/Announcements)
 * @route   PUT /api/educator/courses/:id
 * @access  Private/Educator
 */
const updateCourseContent = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Verify ownership
    if (course.instructor.toString() !== req.user.id && req.user.role !== 'Admin') {
      return res.status(401).json({ message: 'Not authorized to update this course' });
    }

    // Update basic fields if provided
    course.title = req.body.title || course.title;
    course.duration = req.body.duration || course.duration;
    course.category = req.body.category || course.category;
    course.tag = req.body.tag !== undefined ? req.body.tag : course.tag;

    // Manage Resources
    if (req.body.resources) {
        course.resources = req.body.resources;
    }

    // Manage Modules / Curriculum
    if (req.body.modules) {
        course.modules = req.body.modules;
    }

    // Add Announcement
    if (req.body.announcement) {
        course.announcements.unshift({ message: req.body.announcement });
    }

    const updatedCourse = await course.save();
    res.json(updatedCourse);
  } catch (error) {
    console.error("updateCourseContent Error:", error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get Students enrolled in educator's courses
 * @route   GET /api/educator/students
 * @access  Private/Educator
 */
const getEnrolledStudents = async (req, res) => {
  try {
    // 1. Find educator's courses
    const courses = await Course.find({ instructor: req.user.id });
    const courseIds = courses.map(c => c._id);

    if (courseIds.length === 0) return res.json([]);

    // 2. Find users who have these courses in their progress
    const students = await User.find({
      'progress.course': { $in: courseIds }
    }).populate('progress.course', 'title category')
      .select('name email progress picture');

    // 3. Filter the progress to only show courses relevant to this educator
    const formattedStudents = students.map(student => {
        return {
            _id: student._id,
            name: student.name,
            email: student.email,
            picture: student.picture,
            relevantProgress: student.progress
                .filter(p => p.course && courseIds.some(cid => cid.equals(p.course._id)))
        };
    });

    res.json(formattedStudents);
  } catch (error) {
    console.error("getEnrolledStudents Error:", error);
    res.status(500).json({ message: 'Error fetching enrolled students' });
  }
};

module.exports = {
  getMyCourses,
  updateCourseContent,
  getEnrolledStudents,
};
