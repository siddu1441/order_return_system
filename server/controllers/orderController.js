const db = require('../db');

/**
 * GET /api/orders
 * Customers see their own orders; admins see all.
 * Each order includes the latest return request status (if any).
 */
const getOrders = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';

    const text = `
      SELECT
        o.id,
        o.user_id,
        o.product_name,
        o.product_image_url,
        o.amount,
        o.order_date,
        o.created_at,
        NOW() - o.order_date <= INTERVAL '30 days' AS is_return_eligible,
        u.name          AS user_name,
        u.email         AS user_email,
        rr.id          AS return_id,
        rr.status      AS return_status,
        rr.reason      AS return_reason,
        rr.condition    AS return_condition,
        rr.created_at  AS return_created_at
      FROM orders o
      JOIN users u ON u.id = o.user_id
      LEFT JOIN return_requests rr
        ON rr.order_id = o.id
        AND rr.id = (
          SELECT r2.id FROM return_requests r2
          WHERE r2.order_id = o.id
          ORDER BY r2.created_at DESC
          LIMIT 1
        )
      ${isAdmin ? '' : 'WHERE o.user_id = $1'}
      ORDER BY o.order_date DESC
    `;

    const params = isAdmin ? [] : [req.user.id];
    const { rows } = await db.query(text, params);

    res.json(rows);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/orders/:id
 * Returns a single order with its return request info.
 * Customers may only view their own orders.
 */
const getOrderById = async (req, res, next) => {
  try {
    const orderId = parseInt(req.params.id, 10);
    if (isNaN(orderId)) {
      return res.status(400).json({ error: 'Invalid order ID.' });
    }

    const { rows } = await db.query(
      `
      SELECT
        o.id,
        o.user_id,
        o.product_name,
        o.product_image_url,
        o.amount,
        o.order_date,
        o.created_at,
        NOW() - o.order_date <= INTERVAL '30 days' AS is_return_eligible,
        rr.id          AS return_id,
        rr.status      AS return_status,
        rr.reason      AS return_reason,
        rr.condition    AS return_condition,
        rr.admin_notes AS return_admin_notes,
        rr.created_at  AS return_created_at,
        rr.updated_at  AS return_updated_at
      FROM orders o
      LEFT JOIN return_requests rr
        ON rr.order_id = o.id
        AND rr.id = (
          SELECT r2.id FROM return_requests r2
          WHERE r2.order_id = o.id
          ORDER BY r2.created_at DESC
          LIMIT 1
        )
      WHERE o.id = $1
      `,
      [orderId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const order = rows[0];

    // Ownership check for customers
    if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
      return res.status(403).json({ error: 'You do not have access to this order.' });
    }

    res.json(order);
  } catch (err) {
    next(err);
  }
};

module.exports = { getOrders, getOrderById };
