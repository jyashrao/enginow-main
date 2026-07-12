const SuccessStory = require('../models/SuccessStory');

/**
 * @desc    Get all success stories
 * @route   GET /api/success-stories
 * @access  Public
 */
const getSuccessStories = async (req, res) => {
  try {
    const stories = await SuccessStory.find({}).sort({ createdAt: -1 });
    res.json(stories);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching success stories', error: error.message });
  }
};

/**
 * @desc    Create a new success story
 * @route   POST /api/success-stories
 * @access  Private/Admin
 */
const createSuccessStory = async (req, res) => {
  const { studentName, company, role, package: packageVal, story, studentImage, rating } = req.body;

  if (!studentName || !company || !role || !packageVal || !story) {
    return res.status(400).json({ message: 'Please fill in all required fields' });
  }

  try {
    const newStory = await SuccessStory.create({
      studentName,
      company,
      role,
      package: packageVal,
      story,
      studentImage: studentImage || '',
      rating: rating ? parseInt(rating) : 5,
    });

    res.status(201).json(newStory);
  } catch (error) {
    res.status(500).json({ message: 'Error creating success story', error: error.message });
  }
};

/**
 * @desc    Delete a success story
 * @route   DELETE /api/success-stories/:id
 * @access  Private/Admin
 */
const deleteSuccessStory = async (req, res) => {
  try {
    const story = await SuccessStory.findById(req.params.id);

    if (!story) {
      return res.status(404).json({ message: 'Success story not found' });
    }

    await story.deleteOne();
    res.json({ message: 'Success story removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error removing success story', error: error.message });
  }
};

module.exports = {
  getSuccessStories,
  createSuccessStory,
  deleteSuccessStory,
};
