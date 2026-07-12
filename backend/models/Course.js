const mongoose = require('mongoose');

/**
 * Course Schema
 * Defined based on the Student Dashboard requirements
 */
const CourseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a course title'],
    unique: true,
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please add an instructor reference'],
  },
  resources: [{
    name: String,
    type: { type: String, enum: ['Link', 'PDF', 'Word', 'Video'] },
    url: String,
    category: { type: String, default: 'Notes' },
    uploadedAt: { type: Date, default: Date.now }
  }],
  announcements: [{
    message: String,
    createdAt: { type: Date, default: Date.now }
  }],
  modules: [{
    title: { type: String, required: true },
    description: String,
    order: { type: Number, default: 0 },
    lectures: [{
      title: { type: String, required: true },
      contentType: { type: String, enum: ['Video', 'Article', 'CodeChallenge'], default: 'Video' },
      videoUrl: String, // e.g. YouTube embed or storage link
      markdownContent: String, // for readings
      duration: String, // e.g. "10 mins"
      order: { type: Number, default: 0 },
      resources: [{
        name: String,
        url: String
      }]
    }]
  }],
  duration: {
    type: String, // e.g. "40 Hrs"
    required: true,
  },
  rating: {
    type: Number,
    default: 4.5,
  },
  enrollments: {
    type: Number,
    default: 0
  },
  tag: {
    type: String, // e.g. "Bestseller", "New"
    default: null,
  },
  category: {
    type: String,
    enum: ['Web Development', 'Data Science', 'AI', 'DSA', 'Core Engineering'],
    default: 'Web Development',
  },
  isComingSoon: {
    type: Boolean,
    default: false,
  },
  youtubeUrl: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Course', CourseSchema);
