const mongoose = require('mongoose');

/**
 * Certificate Model
 * For tracking issued course completion certificates
 */
const CertificateSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
  },
  certificateId: {
    type: String,
    required: true,
    unique: true,
  },
  issueDate: {
    type: Date,
    default: Date.now,
  },
  grade: {
    type: String,
    enum: ['A+', 'A', 'B', 'C'],
    default: 'A',
  },
  certificateUrl: {
    type: String,
    default: '',
  },
});

// Generate unique Certificate ID before saving
CertificateSchema.pre('save', async function () {
  if (!this.certificateId) {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(100 + Math.random() * 900);
    this.certificateId = `CERT-EN-${timestamp}-${random}`;
  }
});

module.exports = mongoose.model('Certificate', CertificateSchema);
