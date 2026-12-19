const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Collect express-validator errors and forward a 400 ApiError if any exist.
 */
const validateRequest = (req, _res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return next(new ApiError(400, errors[0].message, errors));
  }
  next();
};

module.exports = { validateRequest };
