const mongoose = require('mongoose');

const QuizAttemptSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
  },
  topic: {
    type: String,
    default: 'general',
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium',
  },
  correct: {
    type: Boolean,
    required: true,
  },
  question: {
    type: String,
  },
  source: {
    type: String,
    enum: ['ai', 'mock'],
    default: 'mock',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('QuizAttempt', QuizAttemptSchema);
