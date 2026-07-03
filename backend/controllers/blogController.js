const Blog = require('../models/Blog');

/**
 * @desc    Create a blog (Private/Student/Educator)
 * @route   POST /api/blogs
 * @access  Private
 */
const createBlog = async (req, res) => {
  try {
    const { title, content, images } = req.body;
    
    // Auto-approve if Educator or Admin
    const isApproved = ['Educator', 'Admin'].includes(req.user.role);

    const blog = await Blog.create({
      title,
      content,
      images: images || [],
      author: req.user.id,
      isApproved,
    });
    res.status(201).json(blog);
  } catch (error) {
    res.status(500).json({ message: 'Error creating blog' });
  }
};

/**
 * @desc    Get all approved blogs (Public)
 * @route   GET /api/blogs
 * @access  Public
 */
const getApprovedBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ isApproved: true })
      .populate('author', 'name email picture')
      .sort({ createdAt: -1 });
    res.json(blogs);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = { createBlog, getApprovedBlogs };
