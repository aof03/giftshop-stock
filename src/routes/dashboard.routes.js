const express = require("express");
const dashboardController = require("../controllers/dashboard.controller");
const authenticateToken = require("../middlewares/auth.middleware");
const authorizeRole = require("../middlewares/authorizeRole");

// filepath: c:\Users\AA MobileWacht\giftshop-stock\src\routes\dashboard.routes.js
const router = express.Router();



/* GET dashboard summary - admin only */
router.get(
  "/summary",
  authenticateToken,
  authorizeRole("admin"),
  dashboardController.getDashboardSummary
);

/* GET sales last 7 days */
router.get(
  "/sales-7days",
  authenticateToken,
  authorizeRole("admin", "staff"),
  dashboardController.getSalesLast7Days
);

/* GET top revenue products */
router.get(
  "/top-revenue",
  authenticateToken,
  authorizeRole("admin", "staff"),
  dashboardController.getTopRevenueProducts
);

module.exports = router;
