const express = require('express');
const router = express.Router();
const { issueCertificate, getMyCertificates } = require('../controllers/certificateController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * CERTIFICATE ROUTES
 * Handled by Yash (Week 3 Task)
 */

router.post('/', protect, authorize('Admin'), issueCertificate);
router.get('/my-certificates', protect, getMyCertificates);

module.exports = router;
