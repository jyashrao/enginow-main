const express = require('express');
const router = express.Router();
const { getSetting, updateSetting } = require('../controllers/settingController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/:key', getSetting);
router.put('/:key', protect, authorize('Admin'), updateSetting);

module.exports = router;
