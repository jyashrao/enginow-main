const Internship = require('../models/Internship');
const Application = require('../models/Application');

/**
 * @desc    Get all internships
 * @route   GET /api/internships
 * @access  Public
 */
const getInternships = async (req, res) => {
  try {
    const internships = await Internship.find({ isOpen: true });
    res.json(internships);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

/**
 * @desc    Create an internship (Admin only)
 * @route   POST /api/internships
 * @access  Private/Admin
 */
const createInternship = async (req, res) => {
  try {
    const internship = await Internship.create(req.body);
    res.status(201).json(internship);
  } catch (error) {
    res.status(500).json({ message: 'Error creating internship' });
  }
};

/**
 * @desc    Update internship (Admin)
 * @route   PUT /api/internships/:id
 */
const updateInternship = async (req, res) => {
  try {
    const internship = await Internship.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: 'after', runValidators: true }
    );
    if (!internship) return res.status(404).json({ message: 'Internship not found' });
    res.json(internship);
  } catch (error) {
    res.status(500).json({ message: 'Error updating internship' });
  }
};

/**
 * @desc    Delete internship (Admin)
 * @route   DELETE /api/internships/:id
 */
const deleteInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) return res.status(404).json({ message: 'Internship not found' });
    await internship.deleteOne();
    res.json({ message: 'Internship removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

/**
 * @desc    Apply for an internship
 * @route   POST /api/internships/:id/apply
 * @access  Private
 */
const applyInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }

    // Check if duplicate application exists
    const alreadyApplied = await Application.findOne({
      user: req.user.id,
      appliedFor: req.params.id,
      onModel: 'Internship'
    });

    if (alreadyApplied) {
      return res.status(400).json({ message: 'You have already applied for this internship' });
    }

    const application = await Application.create({
      user: req.user.id,
      appliedFor: req.params.id,
      onModel: 'Internship',
      resumeUrl: req.body.resumeUrl || ''
    });

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error submitting application' });
  }
};

/**
 * @desc    Get user's internship applications
 * @route   GET /api/internships/my-applications
 * @access  Private
 */
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ user: req.user.id, onModel: 'Internship' })
      .populate('appliedFor')
      .sort({ appliedAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching applications' });
  }
};

/**
 * @desc    Get all candidate applications for recruiters
 * @route   GET /api/internships/recruiter-apps
 * @access  Private/Recruiter/Admin
 */
const getRecruiterApplications = async (req, res) => {
  try {
    const apps = await Application.find()
      .populate('user', 'name email picture')
      .populate('appliedFor')
      .sort({ appliedAt: -1 });
    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching applications' });
  }
};

/**
 * @desc    Update application status (Kanban pipeline action)
 * @route   PUT /api/internships/applications/:id/status
 * @access  Private/Recruiter/Admin
 */
const updateApplicationStatus = async (req, res) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ message: 'Application not found' });
    
    app.status = req.body.status || app.status;
    await app.save();
    res.json(app);
  } catch (error) {
    res.status(500).json({ message: 'Error updating application status' });
  }
};

module.exports = { 
  getInternships, 
  createInternship, 
  updateInternship, 
  deleteInternship,
  applyInternship,
  getMyApplications,
  getRecruiterApplications,
  updateApplicationStatus,
};