const mongoose = require('mongoose');

const SearchLogSchema = new mongoose.Schema({
  query: {
    type: String,
    required: true,
  },
  resultCount: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// TTL index to auto-delete logs after 30 days
SearchLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

module.exports = mongoose.model('SearchLog', SearchLogSchema);
