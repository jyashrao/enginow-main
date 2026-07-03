const mongoose = require('mongoose');

const CourseViewSchema = new mongoose.Schema({
  courseId: {
    type: String,
    required: true,
  },
  sessionId: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('CourseView', CourseViewSchema);
