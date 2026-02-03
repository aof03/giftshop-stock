const express = require('express');
const router = express.Router();

const dashboardController = require('../controllers/dashboard.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');
const { adminOnly } = require('../middlewares/admin.middleware');

/**
 * 📊 Summary รวมทุกอย่าง
 * GET /api/dashboard/summary
 */
router.get(
  '/summary',
  authenticateToken,
  adminOnly,
  dashboardController.getDashboardSummary
);

/**
 * 📈 กราฟยอดขาย 7 วันย้อนหลัง
 * GET /api/dashboard/sales-7-days
 */
router.get(
  '/sales-7-days',
  authenticateToken,
  adminOnly,
  dashboardController.getSalesLast7Days
);

router.get(
  '/top-products',
  authenticateToken,
  adminOnly,
  dashboardController.getTopRevenueProducts
)

/**
 * 🚨 Low stock alert
 * GET /api/dashboard/low-stock
 */
router.get(
  '/low-stock',
  authenticateToken,
  adminOnly,
  dashboardController.getLowStockAlert
);

module.exports = router;
