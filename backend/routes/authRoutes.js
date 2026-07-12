const express = require('express');
const router = express.Router();
const { registerUser, loginUser, googleLogin, getMe, updateMyProfile, getPublicPortfolio, getLeaderboard, getStudentCount, getLiveCounters } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

/**
 * AUTH ROUTES
 * Implemented by Yash (Weekly Task Week 1)
 */

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/google', googleLogin);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateMyProfile);
router.get('/portfolio/:id', getPublicPortfolio);
router.get('/leaderboard', getLeaderboard);
router.get('/student-count', getStudentCount);
router.get('/live-counters', getLiveCounters);

router.get('/test', (req, res) => res.json({ message: 'Auth Route Skeleton Working' }));

module.exports = router;
