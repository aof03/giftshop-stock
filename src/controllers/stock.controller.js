const pool = require('../db/pool');

/* ======================
   STOCK IN
====================== */
exports.stockIn = async (req, res) => {
  const { variant_id, quantity, note } = req.body;

  if (!variant_id || quantity <= 0) {
    return res.status(400).json({ error: 'Invalid variant_id or quantity' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 🔒 lock row
    const variantRes = await client.query(
      `SELECT stock FROM product_variants WHERE id = $1 FOR UPDATE`,
      [variant_id]
    );

    if (variantRes.rowCount === 0) {
      throw new Error('Variant not found');
    }

    await client.query(
      `UPDATE product_variants
       SET stock = stock + $1
       WHERE id = $2`,
      [quantity, variant_id]
    );

    await client.query(
      `INSERT INTO stock_logs (variant_id, type, quantity, note)
       VALUES ($1, 'IN', $2, $3)`,
      [variant_id, quantity, note || 'Stock in']
    );

    await client.query('COMMIT');
    res.json({ message: 'Stock added successfully' });

  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
};

/* ======================
   STOCK OUT
====================== */
exports.stockOut = async (req, res) => {
  const { variant_id, quantity, note } = req.body;

  if (!variant_id || quantity <= 0) {
    return res.status(400).json({ error: 'Invalid input' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const result = await client.query(
      `SELECT stock FROM product_variants WHERE id = $1 FOR UPDATE`,
      [variant_id]
    );

    if (result.rows.length === 0) {
      throw new Error('Variant not found');
    }

    if (result.rows[0].stock < quantity) {
      throw new Error('Insufficient stock');
    }

    await client.query(
      `UPDATE product_variants
       SET stock = stock - $1
       WHERE id = $2`,
      [quantity, variant_id]
    );

    await client.query(
      `INSERT INTO stock_logs (variant_id, type, quantity, note)
       VALUES ($1, 'OUT', $2, $3)`,
      [variant_id, quantity, note || 'Stock out']
    );

    await client.query('COMMIT');
    res.json({ message: 'Stock deducted successfully' });

  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
};

/* ======================
   GET CURRENT STOCK
====================== */
exports.getStock = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.name AS product_name,
        pv.variant_name,
        pv.sku,
        pv.stock,
        pv.price,
        c.name AS category
      FROM product_variants pv
      JOIN products p ON pv.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      ORDER BY p.name
    `);

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
