const express = require('express');
const router = express.Router();

const refundController = require('../controllers/refund.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');
const { staffOrAdmin } = require('../middlewares/staff.middleware');

router.post(
  '/',
  authenticateToken,
  staffOrAdmin,
  refundController.createRefund
);

router.get(
  '/',
  authenticateToken,
  staffOrAdmin,
  refundController.getRefunds
);

module.exports = router;
