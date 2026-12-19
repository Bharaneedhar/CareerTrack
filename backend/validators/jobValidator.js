const { body } = require('express-validator');
const { JOB_TYPES, JOB_STATUSES } = require('../models/Job');

const sharedJobFields = [
  body('location')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 120 })
    .withMessage('Location cannot exceed 120 characters'),
  body('jobType')
    .optional()
    .isIn(JOB_TYPES)
    .withMessage(`Job type must be one of: ${JOB_TYPES.join(', ')}`),
  body('applicationDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Application date must be a valid date'),
  body('status')
    .optional()
    .isIn(JOB_STATUSES)
    .withMessage(`Status must be one of: ${JOB_STATUSES.join(', ')}`),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Description cannot exceed 5000 characters'),
  body('jobUrl')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ require_protocol: false })
    .withMessage('Job posting URL must be a valid URL'),
  body('recruiterName')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Recruiter name cannot exceed 100 characters'),
  body('recruiterEmail')
    .optional({ values: 'falsy' })
    .trim()
    .isEmail()
    .withMessage('Recruiter email must be a valid email address')
    .normalizeEmail(),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 3000 })
    .withMessage('Notes cannot exceed 3000 characters'),
];

const createJobValidator = [
  body('companyName')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ max: 120 })
    .withMessage('Company name cannot exceed 120 characters'),
  body('jobTitle')
    .trim()
    .notEmpty()
    .withMessage('Job title is required')
    .isLength({ max: 120 })
    .withMessage('Job title cannot exceed 120 characters'),
  ...sharedJobFields,
];

const updateJobValidator = [
  body('companyName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Company name cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Company name cannot exceed 120 characters'),
  body('jobTitle')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Job title cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Job title cannot exceed 120 characters'),
  ...sharedJobFields,
];

module.exports = { createJobValidator, updateJobValidator };
