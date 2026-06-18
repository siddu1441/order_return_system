const express = require('express');
const { authenticate } = require('../middleware/auth');
const { getOrders, getOrderById } = require('../controllers/orderController');

const router = express.Router();

// All order routes require authentication
router.use(authenticate);

router.get('/', getOrders);
router.get('/:id', getOrderById);

module.exports = router;
