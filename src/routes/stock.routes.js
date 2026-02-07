const express = require("express");
const router = express.Router();

const stockController = require("../controllers/stock.controller");

const authenticateToken = require("../middlewares/auth.middleware");
const authorizeRole = require("../middlewares/authorizeRole");

/* ============================
   STOCK ROUTES
============================ */

/* 👁️ ดู Stock (staff + admin) */
router.get(
  "/",
  authenticateToken,
  authorizeRole("admin", "staff"),
  stockController.getStock
);

/* 📥 Stock In (admin เท่านั้น) */
router.post(
  "/in",
  authenticateToken,
  authorizeRole("admin"),
  stockController.stockIn
);

/* 📤 Stock Out (admin เท่านั้น) */
router.post(
  "/out",
  authenticateToken,
  authorizeRole("admin"),
  stockController.stockOut
);

module.exports = router;
