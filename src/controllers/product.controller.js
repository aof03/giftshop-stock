const pool = require('../db/pool');

exports.createProduct = async (req, res) => {
  const { name, description, category_id, cost_price, sell_price } = req.body;

  const result = await pool.query(
    `INSERT INTO products
     (name, description, category_id, cost_price, sell_price)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [name, description, category_id, cost_price, sell_price]
  );

  res.json(result.rows[0]);
};
