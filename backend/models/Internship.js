const mongoose = require('mongoose');

/**
 * Internship Model
 * For verified internship opportunities
 */
const InternshipSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
  },
  company: {
    type: String,
    required: [true, 'Please add a company name'],
  },
  location: {
    type: String,
    default: 'Remote',
  },
  stipend: {
    type: String,
    required: [true, 'Please add stipend details'],
  },
  type: {
    type: String,
    enum: ['Pre-Placement Offer', '2 Months', '3 Months', '6 Months', 'Full-time', 'Training'],
    default: '3 Months',
  },
  description: String,
  requirements: [String],
  category: {
    type: String,
    enum: ['Web Development', 'Data Science', 'AI', 'DSA', 'Core Engineering'],
    default: 'Web Development',
  },
  isOpen: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Internship', InternshipSchema);