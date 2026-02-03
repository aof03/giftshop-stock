const express = require('express');
const router = express.Router();
const saleController = require('../controllers/sale.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');
const { staffOrAdmin } = require('../middlewares/staff.middleware');

router.post(
  '/',
  authenticateToken,
  staffOrAdmin,
  saleController.createSale
);
router.get(
  '/',
  authenticateToken,
  staffOrAdmin,
  saleController.getSales
)

module.exports = router;
