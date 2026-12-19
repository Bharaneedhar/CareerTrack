const mongoose = require('mongoose');

const JOB_TYPES = ['Remote', 'Hybrid', 'On-site'];
const JOB_STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];

const jobSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
      index: true,
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [120, 'Job title cannot exceed 120 characters'],
      index: true,
    },
    location: {
      type: String,
      trim: true,
      default: '',
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    jobType: {
      type: String,
      enum: {
        values: JOB_TYPES,
        message: 'Job type must be Remote, Hybrid, or On-site',
      },
      default: 'Remote',
    },
    applicationDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: JOB_STATUSES,
        message: 'Status must be Applied, Interview, Selected, or Rejected',
      },
      default: 'Applied',
      index: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    jobUrl: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Job URL cannot exceed 500 characters'],
    },
    recruiterName: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Recruiter name cannot exceed 100 characters'],
    },
    recruiterEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
      maxlength: [120, 'Recruiter email cannot exceed 120 characters'],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [3000, 'Notes cannot exceed 3000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

jobSchema.index({ userId: 1, applicationDate: -1 });
jobSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model('Job', jobSchema);
module.exports.JOB_TYPES = JOB_TYPES;
module.exports.JOB_STATUSES = JOB_STATUSES;
