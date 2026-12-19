const express = require('express');
const {
  createJob,
  getJobs,
  getJobStats,
  getJobById,
  updateJob,
  deleteJob,
} = require('../controllers/jobController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { createJobValidator, updateJobValidator } = require('../validators/jobValidator');

const router = express.Router();

router.use(protect);

// /stats must be registered before /:id so Express does not treat "stats" as an ID
router.get('/stats', getJobStats);

router
  .route('/')
  .post(createJobValidator, validateRequest, createJob)
  .get(getJobs);

router
  .route('/:id')
  .get(getJobById)
  .put(updateJobValidator, validateRequest, updateJob)
  .delete(deleteJob);

module.exports = router;
