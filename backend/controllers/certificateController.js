const Certificate = require('../models/Certificate');

/**
 * @desc    Issue a certificate to a student (Admin)
 * @route   POST /api/certificates
 * @access  Private/Admin
 */
const issueCertificate = async (req, res) => {
  const { userId, courseId, grade } = req.body;

  try {
    const certificate = await Certificate.create({
      user: userId,
      course: courseId,
      grade,
    });
    res.status(201).json(certificate);
  } catch (error) {
    res.status(500).json({ message: 'Error issuing certificate' });
  }
};

/**
 * @desc    Get student's certificates
 * @route   GET /api/certificates/my-certificates
 * @access  Private
 */
const getMyCertificates = async (req, res) => {
  try {
    const certs = await Certificate.find({ user: req.user.id }).populate('course', 'title');
    res.json(certs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching certificates' });
  }
};

module.exports = { issueCertificate, getMyCertificates };
