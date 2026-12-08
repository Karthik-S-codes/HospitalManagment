/**
 * Custom HTTP error for clean validation and business-rule responses.
 */
class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

/**
 * Wraps async Express route handlers and forwards errors to errorHandler.
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Global Express error handling middleware.
 * Maps MySQL constraint, trigger, and connection errors to clean HTTP responses.
 */
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message
    });
  }

  // MySQL error mapping
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'A record with this unique value already exists.',
      sqlCode: err.code
    });
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({
      success: false,
      message: 'Referenced parent record does not exist (foreign key constraint).',
      sqlCode: err.code
    });
  }

  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({
      success: false,
      message: 'Cannot delete this record because other records depend on it.',
      sqlCode: err.code
    });
  }

  if (err.sqlState === '45000') {
    return res.status(400).json({
      success: false,
      message: err.sqlMessage || 'Database trigger rejected this operation.',
      sqlState: err.sqlState
    });
  }

  if (err.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
    return res.status(400).json({
      success: false,
      message: 'Value violates a database CHECK constraint.',
      sqlCode: err.code
    });
  }

  if (
    err.code === 'ER_TRUNCATED_WRONG_VALUE' ||
    err.code === 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD'
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid date, time, or field format.',
      sqlCode: err.code
    });
  }

  if (err.code === 'ER_TRUNCATED_WRONG_VALUE' || err.code === 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD') {
    return res.status(400).json({
      success: false,
      message: 'Invalid date, time, or field format supplied.',
      sqlCode: err.code
    });
  }

  if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR') {
    return res.status(503).json({
      success: false,
      message: 'Database connection unavailable. Please verify MySQL credentials in backend/.env.'
    });
  }

  console.error('Unhandled error:', err.message);
  return res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
}

module.exports = { AppError, asyncHandler, errorHandler };
