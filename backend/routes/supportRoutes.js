const express = require('express');
const router = express.Router();
const { getAllTicketsShared, updateTicketStatusShared } = require('../controllers/supportController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * SHARED SUPPORT ROUTES
 * Matching structure from existing Routes
 */

// Everyone can see all tickets (Requirement 3)
router.get('/all', protect, getAllTicketsShared);

// Only Admin can update status
router.put('/status/:id', protect, authorize('Admin'), updateTicketStatusShared);

module.exports = router;
