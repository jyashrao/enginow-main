const mongoose = require('mongoose');

const NotifySignupSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  courseId: {
    type: String,
    required: true,
    trim: true,
  },
  notified: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

NotifySignupSchema.index({ email: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('NotifySignup', NotifySignupSchema);
