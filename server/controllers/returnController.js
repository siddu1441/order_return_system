const db = require('../db');

/**
 * POST /api/returns
 * Submit a new return request.
 * Business rules:
 *  1. Order must exist and belong to the customer.
 *  2. Order must be within the 30-day return window.
 *  3. No active (pending or approved) return may already exist for the order.
 */
const createReturn = async (req, res, next) => {
  try {
    const { order_id, reason, condition } = req.body;

    if (!order_id) {
      return res.status(400).json({ error: 'order_id is required.', field: 'order_id' });
    }

    const parsedOrderId = parseInt(order_id, 10);
    if (isNaN(parsedOrderId)) {
      return res.status(400).json({ error: 'order_id must be a valid integer.', field: 'order_id' });
    }

    // 1. Fetch the order and verify ownership, plus DB-authoritative eligibility
    const { rows: orderRows } = await db.query(
      "SELECT id, user_id, order_date, NOW() - order_date <= INTERVAL '30 days' AS is_return_eligible FROM orders WHERE id = $1",
      [parsedOrderId]
    );

    if (orderRows.length === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const order = orderRows[0];

    if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
      return res.status(403).json({ error: 'You do not have access to this order.' });
    }

    // 2. Check 30-day return window using DB's authoritative response
    if (!order.is_return_eligible) {
      return res.status(400).json({
        error: 'Return window has expired. Orders can only be returned within 30 days of the order date.',
      });
    }

    // 3. Check for existing active return (pending or approved)
    const { rows: activeReturns } = await db.query(
      `SELECT id FROM return_requests
       WHERE order_id = $1 AND status IN ('pending', 'approved')`,
      [parsedOrderId]
    );

    if (activeReturns.length > 0) {
      return res.status(409).json({
        error: 'An active return request already exists for this order.',
      });
    }

    // Insert the return request (always attributed to the order's user_id, even if admin creates it)
    const { rows: inserted } = await db.query(
      `INSERT INTO return_requests (order_id, user_id, reason, condition, status)
       VALUES ($1, $2, $3, $4, 'pending')
       RETURNING *`,
      [parsedOrderId, order.user_id, reason, condition]
    );

    res.status(201).json(inserted[0]);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/returns
 * List return requests.
 * Customers see only their own; admins see all.
 * Joins order and user info for richer responses.
 */
const getReturns = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';

    const text = `
      SELECT
        rr.id,
        rr.order_id,
        rr.user_id,
        rr.reason,
        rr.condition,
        rr.status,
        rr.admin_notes,
        rr.created_at,
        rr.updated_at,
        o.product_name,
        o.product_image_url,
        o.amount        AS order_amount,
        o.order_date,
        u.name          AS user_name,
        u.email         AS user_email
      FROM return_requests rr
      JOIN orders o ON o.id = rr.order_id
      JOIN users  u ON u.id = rr.user_id
      ${isAdmin ? '' : 'WHERE rr.user_id = $1'}
      ORDER BY rr.created_at DESC
    `;

    const params = isAdmin ? [] : [req.user.id];
    const { rows } = await db.query(text, params);

    res.json(rows);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/returns/:id
 * Get a single return request with order + user details.
 * Customers may only view their own return requests.
 */
const getReturnById = async (req, res, next) => {
  try {
    const returnId = parseInt(req.params.id, 10);
    if (isNaN(returnId)) {
      return res.status(400).json({ error: 'Invalid return ID.' });
    }

    const { rows } = await db.query(
      `
      SELECT
        rr.id,
        rr.order_id,
        rr.user_id,
        rr.reason,
        rr.condition,
        rr.status,
        rr.admin_notes,
        rr.created_at,
        rr.updated_at,
        o.product_name,
        o.product_image_url,
        o.amount        AS order_amount,
        o.order_date,
        u.name          AS user_name,
        u.email         AS user_email
      FROM return_requests rr
      JOIN orders o ON o.id = rr.order_id
      JOIN users  u ON u.id = rr.user_id
      WHERE rr.id = $1
      `,
      [returnId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Return request not found.' });
    }

    const returnRequest = rows[0];

    // Ownership check for customers
    if (req.user.role !== 'admin' && returnRequest.user_id !== req.user.id) {
      return res.status(403).json({ error: 'You do not have access to this return request.' });
    }

    res.json(returnRequest);
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/returns/:id/status
 * Admin-only. Update the status of a return request to 'approved' or 'rejected'.
 * Optionally accepts admin_notes.
 */
const updateReturnStatus = async (req, res, next) => {
  try {
    const returnId = parseInt(req.params.id, 10);
    if (isNaN(returnId)) {
      return res.status(400).json({ error: 'Invalid return ID.' });
    }

    const { status, admin_notes } = req.body;

    // Verify the return request exists
    const { rows: existing } = await db.query(
      'SELECT id, status FROM return_requests WHERE id = $1',
      [returnId]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Return request not found.' });
    }

    // Prevent updating already resolved requests
    if (existing[0].status !== 'pending') {
      return res.status(400).json({
        error: `Return request has already been ${existing[0].status}. Only pending requests can be updated.`,
      });
    }

    await db.query(
      `UPDATE return_requests
       SET status = $1, admin_notes = $2, updated_at = NOW()
       WHERE id = $3`,
      [status, admin_notes || null, returnId]
    );

    // Re-query with JOINs so the response matches the shape of GET /returns
    const { rows: enriched } = await db.query(
      `SELECT
         rr.id,
         rr.order_id,
         rr.user_id,
         rr.reason,
         rr.condition,
         rr.status,
         rr.admin_notes,
         rr.created_at,
         rr.updated_at,
         o.product_name,
         o.product_image_url,
         o.amount        AS order_amount,
         o.order_date,
         u.name          AS user_name,
         u.email         AS user_email
       FROM return_requests rr
       JOIN orders o ON o.id = rr.order_id
       JOIN users  u ON u.id = rr.user_id
       WHERE rr.id = $1`,
      [returnId]
    );

    res.json(enriched[0]);
  } catch (err) {
    next(err);
  }
};

module.exports = { createReturn, getReturns, getReturnById, updateReturnStatus };
