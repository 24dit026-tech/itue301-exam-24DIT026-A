/**
 * Global error handler registered last in Express.
 * Maps Mongoose ValidationError, duplicate key (11000), and CastError cleanly
 * without exposing stack traces.
 */
function errorHandler(err, req, res, next) {
  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  // MongoDB duplicate key error (e.g., duplicate email or trackingId)
  if (err.code === 11000) {
    const field = err.keyPattern ? Object.keys(err.keyPattern)[0] : 'Field';
    return res.status(409).json({
      success: false,
      message: `${field} already exists`,
    });
  }

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${err.value}`,
    });
  }

  const statusCode = err.statusCode || 500;
  const message = err.statusCode ? err.message : 'Internal server error';

  return res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
