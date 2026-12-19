const Job = require('../models/Job');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const ALLOWED_FIELDS = [
  'companyName',
  'jobTitle',
  'location',
  'jobType',
  'applicationDate',
  'status',
  'description',
  'jobUrl',
  'recruiterName',
  'recruiterEmail',
  'notes',
];

const pickJobFields = (body) => {
  const payload = {};
  for (const field of ALLOWED_FIELDS) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }
  return payload;
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @desc    Create a new job application
 * @route   POST /api/jobs
 * @access  Private
 */
const createJob = asyncHandler(async (req, res) => {
  const payload = pickJobFields(req.body);
  const job = await Job.create({
    ...payload,
    userId: req.user._id,
  });

  res.status(201).json({
    success: true,
    job,
  });
});

/**
 * @desc    Get all job applications for the authenticated user
 * @route   GET /api/jobs
 * @access  Private
 */
const getJobs = asyncHandler(async (req, res) => {
  const { search, status, sort = 'newest' } = req.query;

  const query = { userId: req.user._id };

  if (status && status !== 'All') {
    query.status = status;
  }

  if (search && search.trim()) {
    const safeRegex = new RegExp(escapeRegex(search.trim()), 'i');
    query.$or = [{ companyName: safeRegex }, { jobTitle: safeRegex }];
  }

  const sortMap = {
    newest: { applicationDate: -1, createdAt: -1 },
    oldest: { applicationDate: 1, createdAt: 1 },
    '-applicationDate': { applicationDate: -1, createdAt: -1 },
    applicationDate: { applicationDate: 1, createdAt: 1 },
  };
  const sortOrder = sortMap[sort] || sortMap.newest;

  const jobs = await Job.find(query).sort(sortOrder);

  res.status(200).json({
    success: true,
    count: jobs.length,
    jobs,
  });
});

/**
 * @desc    Get aggregated job application statistics for dashboard
 * @route   GET /api/jobs/stats
 * @access  Private
 */
const getJobStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [statusCounts, jobTypeCounts, recentJobs] = await Promise.all([
    Job.aggregate([
      { $match: { userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Job.aggregate([
      { $match: { userId } },
      { $group: { _id: '$jobType', count: { $sum: 1 } } },
    ]),
    Job.find({ userId })
      .sort({ applicationDate: -1, createdAt: -1 })
      .limit(5),
  ]);

  const stats = {
    total: 0,
    applied: 0,
    interview: 0,
    selected: 0,
    rejected: 0,
  };

  for (const item of statusCounts) {
    const key = (item._id || '').toLowerCase();
    if (key in stats) {
      stats[key] = item.count;
    }
    stats.total += item.count;
  }

  const byJobType = {
    Remote: 0,
    Hybrid: 0,
    'On-site': 0,
  };

  for (const item of jobTypeCounts) {
    if (item._id in byJobType) {
      byJobType[item._id] = item.count;
    }
  }

  res.status(200).json({
    success: true,
    stats,
    byJobType,
    recentJobs,
  });
});

/**
 * @desc    Get a single job application by ID
 * @route   GET /api/jobs/:id
 * @access  Private
 */
const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job application not found');
  }

  if (job.userId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized to access this job application');
  }

  res.status(200).json({
    success: true,
    job,
  });
});

/**
 * @desc    Update a job application by ID
 * @route   PUT /api/jobs/:id
 * @access  Private
 */
const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job application not found');
  }

  if (job.userId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized to update this job application');
  }

  const updates = pickJobFields(req.body);
  Object.assign(job, updates);
  await job.save();

  res.status(200).json({
    success: true,
    job,
  });
});

/**
 * @desc    Delete a job application by ID
 * @route   DELETE /api/jobs/:id
 * @access  Private
 */
const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job application not found');
  }

  if (job.userId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized to delete this job application');
  }

  await job.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Job application deleted successfully',
  });
});

module.exports = {
  createJob,
  getJobs,
  getJobStats,
  getJobById,
  updateJob,
  deleteJob,
};
