const pool = require('../db/pool');

exports.getAllStock = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.id AS product_id,
        p.name AS product_name,
        pv.id AS variant_id,
        pv.variant_name,
        pv.sku,
        pv.stock,
        c.name AS category
      FROM product_variants pv
      JOIN products p ON pv.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      ORDER BY p.name, pv.variant_name
    `);

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
