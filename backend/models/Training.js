const mongoose = require('mongoose');

/**
 * Training Model
 * Stores details for professional/vocational training programs.
 */
const TrainingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
  },
  duration: {
    type: String,
    required: [true, 'Please add duration (e.g. 8 Weeks)'],
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please add an instructor reference'],
  },
  category: {
    type: String,
    enum: ['Web Development', 'Data Science', 'AI', 'DSA', 'Core Engineering'],
    default: 'Web Development',
  },
  requirements: [String],
  isOpen: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Training', TrainingSchema);
