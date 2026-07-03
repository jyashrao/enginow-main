const mongoose = require('mongoose');

/**
 * Offer Model
 * For managing internship/job offers sent to students
 */
const OfferSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  company: {
    type: String,
    required: [true, 'Please add a company name'],
  },
  role: {
    type: String,
    required: [true, 'Please add a role/position'],
  },
  stipend: {
    type: String,
    required: [true, 'Please add stipend details'],
  },
  duration: {
    type: String,
    default: '6 Months',
  },
  status: {
    type: String,
    enum: ['Sent', 'Accepted', 'Rejected', 'Expired'],
    default: 'Sent',
  },
  offerLetterUrl: {
    type: String,
    default: '', // In a real app, this would be a link to a S3/Cloudinary PDF
  },
  expiryDate: {
    type: Date,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Offer', OfferSchema);
