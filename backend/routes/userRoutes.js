const express = require('express');
const {
  getProfile,
  updateProfile,
  changePassword,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const {
  updateProfileValidator,
  changePasswordValidator,
} = require('../validators/userValidator');

const router = express.Router();

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfileValidator, validateRequest, updateProfile);
router.put('/change-password', changePasswordValidator, validateRequest, changePassword);

module.exports = router;
