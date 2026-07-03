const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User Model
 * Roles: Student, Admin, Recruiter
 */
const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email',
    ],
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false,
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true,
  },
  picture: {
    type: String,
  },
  role: {
    type: String,
    enum: ['Student', 'Admin', 'Recruiter', 'Educator'],
    default: 'Student',
  },
  contactNumber: {
    type: String,
    default: '',
  },
  address: {
    type: String,
    default: '',
  },
  teacherId: {
    type: String,
    unique: true,
    sparse: true,
  },
  progress: [{
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    },
    lessonsCompleted: [String],
    notes: [{
      lectureId: { type: String, required: true },
      timestamp: { type: String, required: true }, // e.g. "02:45"
      content: { type: String, required: true },
      createdAt: { type: Date, default: Date.now }
    }],
    lecturePositions: {
      type: Map,
      of: Number,
      default: {}
    },
    lastAccessed: {
      type: Date,
      default: Date.now
    },
    percentComplete: {
      type: Number,
      default: 0
    }
  }],
  learningDates: [String],
  currentStreak: {
    type: Number,
    default: 0
  },
  longestStreak: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Encrypt password using bcrypt
UserSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);

