const mongoose = require('mongoose');

const SuccessStorySchema = new mongoose.Schema({
  studentName: {
    type: String,
    required: [true, 'Please add student name'],
  },
  company: {
    type: String,
    required: [true, 'Please add company name'],
  },
  role: {
    type: String,
    required: [true, 'Please add role'],
  },
  package: {
    type: String, // e.g. "12 LPA", "PPO"
    required: [true, 'Please add package details'],
  },
  story: {
    type: String,
    required: [true, 'Please add the success story text'],
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    default: 5,
  },
  studentImage: {
    type: String,
    default: '', // Optional image URL
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('SuccessStory', SuccessStorySchema);
