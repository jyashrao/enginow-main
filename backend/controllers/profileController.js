const User = require('../models/User');

/**
 * @desc    Update current user profile
 * @route   PUT /api/user/profile
 * @access  Private
 */
const updateMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (user) {
      user.name = req.body.name || user.name;
      
      // Email uniqueness check if changing email
      if (req.body.email && req.body.email !== user.email) {
        const emailExists = await User.findOne({ email: req.body.email });
        if (emailExists) {
          return res.status(400).json({ message: 'Email already in use' });
        }
        user.email = req.body.email;
      }

      // Password update (will be hashed by pre-save hook in User model)
      if (req.body.password) {
        user.password = req.body.password;
      }

      // Picture update/removal
      if (req.body.picture !== undefined) {
        user.picture = req.body.picture;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        picture: updatedUser.picture,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  updateMyProfile,
};
