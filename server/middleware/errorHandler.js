/**
 * Global Express error handler.
 * Translates common PostgreSQL error codes to appropriate HTTP statuses
 * and normalises all error responses to { error: message }.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  console.error('Unhandled error:', err);

  // PostgreSQL error codes
  // https://www.postgresql.org/docs/current/errcodes-appendix.html
  if (err.code) {
    switch (err.code) {
      case '23505': // unique_violation
        return res.status(409).json({
          error: err.detail || 'A record with that value already exists.',
        });

      case '23503': // foreign_key_violation
        return res.status(400).json({
          error: err.detail || 'Referenced record does not exist.',
        });

      case '23502': // not_null_violation
        return res.status(400).json({
          error: `Missing required field: ${err.column || 'unknown'}.`,
        });

      case '23514': // check_violation
        return res.status(400).json({
          error: err.detail || 'Value violates a check constraint.',
        });

      default:
        // Other pg errors fall through to the generic handler below
        break;
    }
  }

  // Application-level errors with an explicit status
  const status = err.status || err.statusCode || 500;
  const message =
    status === 500
      ? 'Internal server error.'
      : err.message || 'Something went wrong.';

  res.status(status).json({ error: message });
};

module.exports = errorHandler;
