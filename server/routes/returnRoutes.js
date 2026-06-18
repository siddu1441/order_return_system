const express = require('express');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { validateReturnRequest, validateStatusUpdate } = require('../middleware/validate');
const {
  createReturn,
  getReturns,
  getReturnById,
  updateReturnStatus,
} = require('../controllers/returnController');

const router = express.Router();

// All return routes require authentication
router.use(authenticate);

router.get('/', getReturns);
router.get('/:id', getReturnById);
router.post('/', validateReturnRequest, createReturn);
router.patch('/:id', requireAdmin, validateStatusUpdate, updateReturnStatus);

module.exports = router;
