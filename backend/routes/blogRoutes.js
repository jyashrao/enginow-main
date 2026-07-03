const express = require('express');
const router = express.Router();
const { createBlog, getApprovedBlogs } = require('../controllers/blogController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getApprovedBlogs);
router.post('/', protect, createBlog);

module.exports = router;
