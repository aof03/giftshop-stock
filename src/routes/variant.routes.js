const express = require("express");
const router = express.Router();
const pool = require("../db/pool");
const controller = require('../controllers/variant.controller');

/* ===============================
   CREATE VARIANT
================================ */
router.post("/", async (req, res) => {
  try {
    const { product_id, variant_name, sku } = req.body;

    // Validation
    if (!product_id || !variant_name || !sku) {
      return res.status(400).json({
        message: "product_id, variant_name, sku are required",
      });
    }

    const result = await pool.query(
      `
      INSERT INTO product_variants
      (product_id, variant_name, sku, stock)
      VALUES ($1, $2, $3, 0)
      RETURNING *
      `,
      [product_id, variant_name, sku]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
