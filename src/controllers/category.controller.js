const pool = require('../db/pool');

exports.createCategory = async (req, res) => {
  const { name } = req.body;

  const result = await pool.query(
    `INSERT INTO categories (name)
     VALUES ($1)
     RETURNING *`,
    [name]
  );

  res.json(result.rows[0]);
};
