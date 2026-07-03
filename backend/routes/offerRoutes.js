const express = require('express');
const router = express.Router();
const { sendOffer, getMyOffers, updateOfferStatus } = require('../controllers/offerController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * OFFER ROUTES
 * Handled by Yash (Week 3 Task)
 */

router.post('/', protect, authorize('Admin', 'Recruiter'), sendOffer);
router.get('/my-offers', protect, getMyOffers);
router.put('/:id/status', protect, updateOfferStatus);

module.exports = router;
