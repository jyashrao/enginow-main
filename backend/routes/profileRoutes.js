const express = require('express');
const router = express.Router();
const { updateMyProfile } = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');

/**
 * USER PROFILE ROUTES
 * For students to manage their own info
 */

router.put('/update', protect, updateMyProfile);

module.exports = router;
