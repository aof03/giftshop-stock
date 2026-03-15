const express = require("express");
const router = express.Router();

const productController = require("../controllers/product.controller");

const authenticateToken = require("../middlewares/auth.middleware");
const authorizeRole = require("../middlewares/authorizeRole");

/* ===========================
   PRODUCT ROUTES
=========================== */

/* GET all products */
router.get("/", authenticateToken, productController.getProducts);

/* GET products by search (specific routes first) */
router.get("/search", authenticateToken, productController.searchProducts);
router.get("/barcode/:code", authenticateToken, productController.getByBarcode);

/* GET product by id */
router.get("/:id", authenticateToken, productController.getProductById);

/* CREATE product (admin only) */
router.post(
  "/",
  authenticateToken,
  authorizeRole("admin"),
  productController.createProduct
);

/* UPDATE product (admin only) */
router.put(
  "/:id",
  authenticateToken,
  authorizeRole("admin"),
  productController.updateProduct
);

/* DELETE product (admin only) */
router.delete(
  "/:id",
  authenticateToken,
  authorizeRole("admin"),
  productController.deleteProduct
);

/* STOCK IN (admin + staff) */
router.post(
  "/:id/stock-in",
  authenticateToken,
  authorizeRole("admin", "staff"),
  productController.stockIn
);

/* STOCK OUT (admin + staff) */
router.post(
  "/:id/stock-out",
  authenticateToken,
  authorizeRole("admin", "staff"),
  productController.stockOut
);

module.exports = router;
