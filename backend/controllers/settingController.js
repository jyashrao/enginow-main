const Setting = require('../models/Setting');

/**
 * @desc    Get setting value by key
 * @route   GET /api/settings/:key
 * @access  Public
 */
const getSetting = async (req, res) => {
  try {
    const { key } = req.params;
    let setting = await Setting.findOne({ key });

    // Fallback defaults for specific keys
    if (!setting) {
      if (key === 'demo_video_url') {
        // Return a default placeholder video if not set
        return res.json({ key, value: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' });
      }
      return res.status(404).json({ message: 'Setting not found' });
    }

    res.json(setting);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving setting' });
  }
};

/**
 * @desc    Create or update setting value by key
 * @route   PUT /api/settings/:key
 * @access  Private/Admin
 */
const updateSetting = async (req, res) => {
  try {
    const { key } = req.params;
    const { value } = req.body;

    if (!value) {
      return res.status(400).json({ message: 'Value is required' });
    }

    const setting = await Setting.findOneAndUpdate(
      { key },
      { key, value, updatedAt: Date.now() },
      { upsert: true, returnDocument: 'after' }
    );

    res.json(setting);
  } catch (error) {
    res.status(500).json({ message: 'Error saving setting' });
  }
};

module.exports = {
  getSetting,
  updateSetting,
};
