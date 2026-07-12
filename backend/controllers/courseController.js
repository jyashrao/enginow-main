const Course = require('../models/Course');

/**
 * Course Controllers
 * Handles logic for fetching course data with dynamic sorting
 */

const getCourses = async (req, res) => {
    try {
        // Industry Pattern: Dynamic query handling
        let query = Course.find().populate('instructor', 'name');

        // Sorting Logic
        if (req.query.sort === 'rating') {
            query = query.sort('-rating');
        } else if (req.query.sort === 'bestseller') {
            query = query.sort('-enrollments');
        } else {
            query = query.sort('-createdAt');
        }

        // Limit for Landing Page
        if (req.query.limit) {
            query = query.limit(parseInt(req.query.limit));
        }

        const courses = await query;
        res.json(courses);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Create new course (Admin)
 * @route   POST /api/courses
 */
const createCourse = async (req, res) => {
    try {
        const course = await Course.create(req.body);
        res.status(201).json(course);
    } catch (error) {
        res.status(500).json({ message: 'Error creating course' });
    }
};

/**
 * @desc    Delete course (Admin)
 * @route   DELETE /api/courses/:id
 */
const deleteCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ message: 'Course not found' });
        await course.deleteOne();
        res.json({ message: 'Course removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Update course (Admin)
 * @route   PUT /api/courses/:id
 */
const updateCourse = async (req, res) => {
    try {
        const oldCourse = await Course.findById(req.params.id);
        const course = await Course.findByIdAndUpdate(
            req.params.id,
            req.body,
            { returnDocument: 'after', runValidators: true }
        );
        if (!course) return res.status(404).json({ message: 'Course not found' });

        // Notify if instructor has changed or newly assigned
        if (course.instructor && (!oldCourse || oldCourse.instructor?.toString() !== course.instructor.toString())) {
            try {
                const Notification = require('../models/Notification');
                await Notification.create({
                    user: course.instructor,
                    title: 'New Course Assignment',
                    message: `You have been assigned as the instructor for the course "${course.title}".`,
                    type: 'Course',
                    relatedId: course._id
                });
            } catch (notifError) {
                console.error("Educator assignment notification failed:", notifError);
            }
        }

        res.json(course);
    } catch (error) {
        res.status(500).json({ message: 'Error updating course' });
    }
};

const User = require('../models/User');

module.exports = {
    getCourses,
    createCourse,
    updateCourse,
    deleteCourse,
};

/**
 * @desc    Mark a lecture as complete and recalculate progress percentage
 * @route   POST /api/courses/:id/lectures/:lectureId/complete
 * @access  Private
 */
const completeLecture = async (req, res) => {
    const { id: courseId, lectureId } = req.params;

    try {
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Count total lectures in this course
        let totalLectures = 0;
        if (course.modules && course.modules.length > 0) {
            course.modules.forEach(mod => {
                if (mod.lectures) totalLectures += mod.lectures.length;
            });
        }
        if (totalLectures === 0) totalLectures = 1; // Prevent division by zero

        // Find progress for this course
        let progressItem = user.progress.find(p => p.course.toString() === courseId);

        if (!progressItem) {
            progressItem = {
                course: courseId,
                lessonsCompleted: [lectureId],
                percentComplete: Math.round((1 / totalLectures) * 100),
                lastAccessed: new Date()
            };
            user.progress.push(progressItem);
        } else {
            if (!progressItem.lessonsCompleted.includes(lectureId)) {
                progressItem.lessonsCompleted.push(lectureId);
            }
            progressItem.percentComplete = Math.round((progressItem.lessonsCompleted.length / totalLectures) * 100);
            progressItem.lastAccessed = new Date();
        }

        // Update learning dates & streaks
        const todayStr = new Date().toISOString().split('T')[0];
        if (!user.learningDates.includes(todayStr)) {
            user.learningDates.push(todayStr);
        }

        // Streak calculation
        const uniqueDates = [...new Set(user.learningDates)].sort();
        let longest = user.longestStreak || 0;
        let tempStreak = 0;
        let prevDate = null;

        for (let i = 0; i < uniqueDates.length; i++) {
            const d = new Date(uniqueDates[i]);
            if (prevDate) {
                const diffTime = Math.abs(d - prevDate);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                if (diffDays === 1) {
                    tempStreak++;
                } else if (diffDays > 1) {
                    tempStreak = 1;
                }
            } else {
                tempStreak = 1;
            }
            if (tempStreak > longest) longest = tempStreak;
            prevDate = d;
        }

        // Current streak
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        const hasToday = uniqueDates.includes(todayStr);
        const hasYesterday = uniqueDates.includes(yesterdayStr);

        let current = 0;
        if (hasToday || hasYesterday) {
            let tempCurrent = 0;
            let checkDate = new Date();
            if (!hasToday) {
                checkDate.setDate(checkDate.getDate() - 1);
            }
            while (true) {
                const dateStr = checkDate.toISOString().split('T')[0];
                if (uniqueDates.includes(dateStr)) {
                    tempCurrent++;
                    checkDate.setDate(checkDate.getDate() - 1);
                } else {
                    break;
                }
            }
            current = tempCurrent;
        }

        user.currentStreak = current;
        user.longestStreak = Math.max(longest, current);

        // Auto certificate issue check
        let certificateIssued = false;
        let certificateDetails = null;
        if (progressItem.percentComplete >= 100) {
            const Certificate = require('../models/Certificate');
            const certExists = await Certificate.findOne({ user: user._id, course: courseId });
            if (!certExists) {
                const newCert = await Certificate.create({
                    user: user._id,
                    course: courseId,
                    grade: 'A+',
                });
                certificateIssued = true;
                certificateDetails = newCert;
            }
        }

        await user.save();

        res.json({
            success: true,
            progress: progressItem,
            certificateIssued,
            certificateDetails
        });
    } catch (error) {
        console.error("Lecture completion error:", error);
        res.status(500).json({ message: 'Error updating course progress' });
    }
};

/**
 * @desc    Get single course details by ID
 * @route   GET /api/courses/:id
 * @access  Public
 */
const getCourseById = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id).populate('instructor', 'name email picture');
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }
        res.json(course);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Add a timestamped note to a lecture
 * @route   POST /api/courses/:id/lectures/:lectureId/notes
 * @access  Private
 */
const addLectureNote = async (req, res) => {
    const { id: courseId, lectureId } = req.params;
    const { timestamp, content } = req.body;
    if (!content || !timestamp) {
        return res.status(400).json({ message: 'Content and timestamp are required' });
    }

    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        let progressItem = user.progress.find(p => p.course.toString() === courseId);
        if (!progressItem) {
            progressItem = {
                course: courseId,
                lessonsCompleted: [],
                notes: [{ lectureId, timestamp, content }],
                percentComplete: 0,
                lastAccessed: new Date()
            };
            user.progress.push(progressItem);
        } else {
            progressItem.notes.push({ lectureId, timestamp, content });
            progressItem.lastAccessed = new Date();
        }

        await user.save();
        res.status(201).json({ success: true, notes: progressItem.notes });
    } catch (error) {
        console.error("Add note error:", error);
        res.status(500).json({ message: 'Error adding note' });
    }
};

/**
 * @desc    Get all student notes for a specific course
 * @route   GET /api/courses/:id/notes
 * @access  Private
 */
const getCourseNotes = async (req, res) => {
    const { id: courseId } = req.params;

    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const progressItem = user.progress.find(p => p.course.toString() === courseId);
        const notes = progressItem ? progressItem.notes : [];
        res.json(notes);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching notes' });
    }
};

/**
 * @desc    Delete a student note by ID
 * @route   DELETE /api/courses/:id/notes/:noteId
 * @access  Private
 */
const deleteLectureNote = async (req, res) => {
    const { id: courseId, noteId } = req.params;

    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const progressItem = user.progress.find(p => p.course.toString() === courseId);
        if (!progressItem) return res.status(404).json({ message: 'Progress not found' });

        progressItem.notes = progressItem.notes.filter(n => n._id.toString() !== noteId);
        await user.save();
        res.json({ success: true, notes: progressItem.notes });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting note' });
    }
};

/**
 * @desc    Save student playback position for a lecture
 * @route   POST /api/courses/:id/lectures/:lectureId/position
 * @access  Private
 */
const saveLecturePosition = async (req, res) => {
    const { id: courseId, lectureId } = req.params;
    const { seconds } = req.body;

    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        let progressItem = user.progress.find(p => p.course.toString() === courseId);
        if (!progressItem) {
            progressItem = {
                course: courseId,
                lessonsCompleted: [],
                notes: [],
                lecturePositions: new Map([[lectureId, seconds]]),
                percentComplete: 0,
                lastAccessed: new Date()
            };
            user.progress.push(progressItem);
        } else {
            if (!progressItem.lecturePositions) {
                progressItem.lecturePositions = new Map();
            }
            progressItem.lecturePositions.set(lectureId, seconds);
            progressItem.lastAccessed = new Date();
        }

        await user.save();
        res.json({ success: true, positions: Object.fromEntries(progressItem.lecturePositions) });
    } catch (error) {
        console.error("Save position error:", error);
        res.status(500).json({ message: 'Error saving video position' });
    }
};

/**
 * @desc    Enroll in a course
 * @route   POST /api/courses/:id/enroll
 * @access  Private
 */
const enrollCourse = async (req, res) => {
    const { id: courseId } = req.params;

    try {
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if already enrolled
        const alreadyEnrolled = user.progress.some(p => p.course.toString() === courseId);
        if (alreadyEnrolled) {
            return res.status(400).json({ message: 'You are already enrolled in this course' });
        }

        // Enroll
        user.progress.push({
            course: courseId,
            lessonsCompleted: [],
            percentComplete: 0,
            lastAccessed: new Date()
        });

        // Increment enrollments
        course.enrollments = (course.enrollments || 0) + 1;

        await Promise.all([user.save(), course.save()]);

        res.json({ success: true, message: 'Enrolled successfully' });
    } catch (error) {
        console.error("Enroll course error:", error);
        res.status(500).json({ message: 'Error enrolling in course' });
    }
};

module.exports = {
    getCourses,
    createCourse,
    updateCourse,
    deleteCourse,
    completeLecture,
    getCourseById,
    addLectureNote,
    getCourseNotes,
    deleteLectureNote,
    saveLecturePosition,
    enrollCourse,
};
