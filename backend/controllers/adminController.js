const User = require('../models/User');
const Blog = require('../models/Blog');
const Application = require('../models/Application');
const NotifySignup = require('../models/NotifySignup');


/**
 * @desc    Create Educator account (Admin Only)
 * @route   POST /api/admin/create-educator
 * @access  Private/Admin
 */
const createEducator = async (req, res) => {
  const { name, email, password, contactNumber, address } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Generate Unique Teacher ID (EDU-YYYY-RAND)
    const year = new Date().getFullYear();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const teacherId = `EDU-${year}-${randomNum}`;

    const user = await User.create({
      name,
      email,
      password,
      role: 'Educator',
      contactNumber,
      address,
      teacherId,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        teacherId: user.teacherId,
      });
    } else {
      res.status(400).json({ message: 'Invalid educator data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get all users (Admin Only)
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users' });
  }
};

/**
 * @desc    Update any user profile (Admin Only)
 * @route   PUT /api/admin/users/:id
 * @access  Private/Admin
 */
const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.role = req.body.role || user.role;
    user.contactNumber = req.body.contactNumber || user.contactNumber;
    user.address = req.body.address || user.address;

    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Delete any user profile (Admin Only)
 * @route   DELETE /api/admin/users/:id
 * @access  Private/Admin
 */
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deleting self (Optional security check)
    if (user._id.toString() === req.user.id) {
        return res.status(400).json({ message: 'Admin cannot delete their own profile from this route' });
    }

    await user.deleteOne();
    res.json({ message: 'User removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error removing user' });
  }
};

/**
 * @desc    Blog Moderation: Approve or Reject (Admin Only)
 * @route   PUT /api/admin/blogs/:id/approve
 * @access  Private/Admin
 */
const approveBlog = async (req, res) => {
  try {
    const { isApproved } = req.body;
    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      { isApproved },
      { returnDocument: 'after' }
    );

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    res.json(blog);
  } catch (error) {
    res.status(500).json({ message: 'Error moderating blog' });
  }
};

/**
 * @desc    Get all applications with optional sorting (Admin Only)
 * @route   GET /api/admin/applications
 * @access  Private/Admin
 */
const getApplications = async (req, res) => {
  try {
    const { status, type } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (type) filter.onModel = type;

    const applications = await Application.find(filter)
      .populate('user', 'name email contactNumber')
      .populate('appliedFor')
      .sort({ appliedAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching applications' });
  }
};

/**
 * @desc    Update application status (Admin Only)
 * @route   PUT /api/admin/applications/:id/status
 * @access  Private/Admin
 */
const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: 'after' }
    );

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    try {
      const populatedApp = await Application.findById(application._id).populate('appliedFor');
      const title = populatedApp.appliedFor?.title || 'Internship/Training';
      const Notification = require('../models/Notification');
      await Notification.create({
        user: application.user,
        title: `Application ${status}`,
        message: `Your application for "${title}" has been ${status.toLowerCase()} by the admin.`,
        type: 'Application',
        relatedId: application._id,
      });
    } catch (notifError) {
      console.error('Failed to create notification for application status change:', notifError);
    }

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: 'Error updating application' });
  }
};

/**
 * @desc    Get all blogs for moderation (Admin Only)
 * @route   GET /api/admin/blogs
 * @access  Private/Admin
 */
const getBlogs = async (req, res) => {
  try {
    const { status } = req.query; // 'Pending' or 'Approved'
    const filter = {};
    if (status) filter.isApproved = (status === 'Approved');

    const blogs = await Blog.find(filter)
      .populate('author', 'name email')
      .sort({ createdAt: -1 });

    res.json(blogs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching blogs' });
  }
};

/**
 * @desc    Get telemetry HUD stats (Admin Only)
 * @route   GET /api/admin/telemetry
 * @access  Private/Admin
 */
const getTelemetryHUD = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'Student' });
    const totalEducators = await User.countDocuments({ role: 'Educator' });
    const pendingCareers = await Application.countDocuments({ status: 'Pending' });
    const pendingBlogs = await Blog.countDocuments({ isApproved: false });

    res.json({
      totalUsers,
      totalEducators,
      pendingCareers,
      pendingBlogs,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching telemetry data' });
  }
};

/**
 * @desc    Get all email subscriptions (Admin Only)
 * @route   GET /api/admin/subscriptions
 * @access  Private/Admin
 */
const getSubscriptions = async (req, res) => {
  try {
    const subscriptions = await NotifySignup.find().sort({ createdAt: -1 });
    res.json(subscriptions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subscriptions' });
  }
};

module.exports = {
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
};


