const VALID_CONDITIONS = ['unopened', 'like_new', 'damaged', 'defective'];

/**
 * Validates the body of a return request submission.
 * Checks:
 *  - reason: required, must be a string of at least 20 characters
 *  - condition: required, must be one of the allowed enum values
 */
const validateReturnRequest = (req, res, next) => {
  const { reason, condition } = req.body;

  // --- reason ---
  if (!reason || typeof reason !== 'string' || reason.trim().length === 0) {
    return res.status(400).json({
      error: 'Reason is required.',
      field: 'reason',
    });
  }

  if (reason.trim().length < 20) {
    return res.status(400).json({
      error: 'Reason must be at least 20 characters long.',
      field: 'reason',
    });
  }

  // --- condition ---
  if (!condition || typeof condition !== 'string' || condition.trim().length === 0) {
    return res.status(400).json({
      error: 'Condition is required.',
      field: 'condition',
    });
  }

  if (!VALID_CONDITIONS.includes(condition.trim().toLowerCase())) {
    return res.status(400).json({
      error: `Condition must be one of: ${VALID_CONDITIONS.join(', ')}.`,
      field: 'condition',
    });
  }

  // Normalize trimmed values back onto body for downstream use
  req.body.reason = reason.trim();
  req.body.condition = condition.trim().toLowerCase();

  next();
};

/**
 * Validates the body of a return status update (admin action).
 * Checks:
 *  - status: required, must be 'approved' or 'rejected'
 */
const validateStatusUpdate = (req, res, next) => {
  const { status } = req.body;
  const VALID_STATUSES = ['approved', 'rejected'];

  if (!status || typeof status !== 'string' || status.trim().length === 0) {
    return res.status(400).json({
      error: 'Status is required.',
      field: 'status',
    });
  }

  if (!VALID_STATUSES.includes(status.trim().toLowerCase())) {
    return res.status(400).json({
      error: `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
      field: 'status',
    });
  }

  req.body.status = status.trim().toLowerCase();
  if (req.body.admin_notes && typeof req.body.admin_notes === 'string') {
    req.body.admin_notes = req.body.admin_notes.trim();
  }

  next();
};

module.exports = { validateReturnRequest, validateStatusUpdate };
