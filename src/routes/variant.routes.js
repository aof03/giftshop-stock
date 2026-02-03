const express = require('express');
const router = express.Router();
const controller = require('../controllers/variant.controller');

exports.createVariant = async (req, res) => {
  try {
    const { product_id, variant_name, sku } = req.body;

    const result = await pool.query(
      `INSERT INTO product_variants
       (product_id, variant_name, sku, stock)
       VALUES ($1, $2, $3, 0)
       RETURNING *`,
      [product_id, variant_name, sku]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
router.post('/', controller.createVariant);

module.exports = router;
