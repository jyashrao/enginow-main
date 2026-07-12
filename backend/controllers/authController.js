const User = require('../models/User');
const Application = require('../models/Application');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

/**
 * @desc    Google Login
 * @route   POST /api/auth/google
 * @access  Public
 */
const googleLogin = async (req, res) => {
  const { idToken } = req.body;

  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const { name, email, picture, sub: googleId } = ticket.getPayload();

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name,
        email,
        googleId,
        picture,
        password: Math.random().toString(36).slice(-8), // Dummy password for required field
      });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      picture: user.picture,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(401).json({ message: 'Invalid Google Token' });
  }
};

/**
 * @desc    Register user
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email }).select('+password');

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret123', {
    expiresIn: '30d',
  });
};

/**
 * @desc    Get user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: 'progress.course',
      select: 'title category instructor',
      populate: {
        path: 'instructor',
        select: 'name'
      }
    });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const applications = await Application.find({ user: req.user.id })
      .populate('appliedFor')
      .sort({ appliedAt: -1 });

    const userObj = user.toObject();
    userObj.applications = applications;

    res.json(userObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Update current user profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (user) {
      user.name = req.body.name || user.name;
      
      if (req.body.email && req.body.email !== user.email) {
        const emailExists = await User.findOne({ email: req.body.email });
        if (emailExists) return res.status(400).json({ message: 'Email already in use' });
        user.email = req.body.email;
      }

      if (req.body.password) user.password = req.body.password;
      if (req.body.picture !== undefined) user.picture = req.body.picture;

      const updatedUser = await user.save();
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        picture: updatedUser.picture,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get public portfolio details for a user
 * @route   GET /api/auth/portfolio/:id
 * @access  Public
 */
const getPublicPortfolio = async (req, res) => {
  try {
    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid Registry Record Key format' });
    }

    const user = await User.findById(req.params.id)
      .select('name email learningDates currentStreak longestStreak progress.course progress.percentComplete')
      .populate('progress.course', 'title category instructor');
      
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let certificates = [];
    try {
      const Certificate = require('../models/Certificate');
      certificates = await Certificate.find({ user: user._id })
        .populate('course', 'title category duration');
    } catch (certError) {
      console.error("Safe certificates fetch error:", certError);
    }

    res.json({
      name: user.name,
      email: user.email,
      learningDates: user.learningDates || [],
      currentStreak: user.currentStreak || 0,
      longestStreak: user.longestStreak || 0,
      certificates: certificates || [],
      progress: user.progress || []
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get weekly cohort leaderboard and public points
 * @route   GET /api/auth/leaderboard
 * @access  Public
 */
const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find({ role: 'Student' })
      .select('name currentStreak progress');
     
    const leaderboard = users.map(user => {
      const completedCount = user.progress.reduce((acc, p) => acc + (p.lessonsCompleted?.length || 0), 0);
      const points = (completedCount * 10) + ((user.currentStreak || 0) * 50);
      
      // Dynamic Badge calculation
      const badges = [];
      if (user.currentStreak >= 7) badges.push({ id: 'streak-7', name: '7-Day Warrior', icon: '🔥' });
      if (user.currentStreak >= 30) badges.push({ id: 'streak-30', name: 'Code Machine', icon: '🤖' });
      if (completedCount >= 5) badges.push({ id: 'lessons-5', name: 'Syllabus Crusher', icon: '📚' });
      
      return {
        _id: user._id,
        name: user.name,
        currentStreak: user.currentStreak || 0,
        completedCount,
        points,
        badges
      };
    });

    // Sort by points descending
    leaderboard.sort((a, b) => b.points - a.points);

    res.json(leaderboard.slice(0, 10));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/**
 * @desc    Get count of registered students
 * @route   GET /api/auth/student-count
 * @access  Public
 */
const getStudentCount = async (req, res) => {
  try {
    const count = await User.countDocuments({ role: 'Student' });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get live stats counters for landing page
 * @route   GET /api/auth/live-counters
 * @access  Public
 */
const getLiveCounters = async (req, res) => {
  try {
    const Course = require('../models/Course');
    const Internship = require('../models/Internship');
    const SuccessStory = require('../models/SuccessStory');

    const activeStudents = await User.countDocuments({ role: 'Student' });
    const totalCourses = await Course.countDocuments({});
    const activeInternships = await Internship.countDocuments({ isOpen: true });

    const stories = await SuccessStory.find({});
    const averageRating = stories.length > 0
      ? parseFloat((stories.reduce((acc, story) => acc + (story.rating || 5), 0) / stories.length).toFixed(1))
      : 4.8;

    res.json({
      activeStudents,
      totalCourses,
      activeInternships,
      averageRating
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  googleLogin,
  getMe,
  updateMyProfile,
  getPublicPortfolio,
  getLeaderboard,
  getStudentCount,
  getLiveCounters,
};

