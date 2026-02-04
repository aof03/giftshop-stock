const pool = require('../db/pool');

exports.createRefund = async (req, res) => {
  const { sale_id, reason, items } = req.body;
  const userId = req.user.id;

  if (!sale_id || !items || items.length === 0) {
    return res.status(400).json({ error: 'Invalid refund data' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1️⃣ check sale exists
    const saleRes = await client.query(
      'SELECT id FROM sales WHERE id = $1',
      [sale_id]
    );

    if (saleRes.rows.length === 0) {
      throw new Error('Sale not found');
    }

    let totalRefund = 0;

    // 2️⃣ create refund
    const refundRes = await client.query(
      `INSERT INTO refunds (sale_id, total_refund, reason, created_by)
       VALUES ($1, 0, $2, $3)
       RETURNING id`,
      [sale_id, reason || null, userId]
    );

    const refundId = refundRes.rows[0].id;

    // 3️⃣ process each refund item
    for (const item of items) {
      const { sale_item_id, variant_id, quantity } = item;

      if (!sale_item_id || !variant_id || quantity <= 0) {
        throw new Error('Invalid refund item');
      }

      // 3.1 check sale_item
      const saleItemRes = await client.query(
        `SELECT price, quantity
         FROM sale_items
         WHERE id = $1 AND variant_id = $2`,
        [sale_item_id, variant_id]
      );

      if (saleItemRes.rows.length === 0) {
        throw new Error('Sale item not found');
      }

      const soldQty = saleItemRes.rows[0].quantity;
      const price = saleItemRes.rows[0].price;

      // 3.2 check refunded quantity
      const refundedRes = await client.query(
        `SELECT COALESCE(SUM(quantity), 0) AS refunded
         FROM refund_items
         WHERE sale_item_id = $1`,
        [sale_item_id]
      );

      const alreadyRefunded = Number(refundedRes.rows[0].refunded);

      if (alreadyRefunded + quantity > soldQty) {
        throw new Error('Refund quantity exceeds sold quantity');
      }

      // 3.3 insert refund_items
      await client.query(
        `INSERT INTO refund_items
         (refund_id, sale_item_id, variant_id, quantity, price)
         VALUES ($1, $2, $3, $4, $5)`,
        [refundId, sale_item_id, variant_id, quantity, price]
      );

      // 3.4 return stock
      await client.query(
        `UPDATE product_variants
         SET stock = stock + $1
         WHERE id = $2`,
        [quantity, variant_id]
      );

      // 3.5 stock log
      await client.query(
        `INSERT INTO stock_logs (variant_id, type, quantity, note)
         VALUES ($1, 'IN', $2, 'refund')`,
        [variant_id, quantity]
      );

      totalRefund += price * quantity;
    }

    // 4️⃣ update refund total
    await client.query(
      `UPDATE refunds
       SET total_refund = $1
       WHERE id = $2`,
      [totalRefund, refundId]
    );

    await client.query('COMMIT');

    res.json({
      message: 'Refund completed',
      refund_id: refundId,
      total_refund: totalRefund
    });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[Refund]', err);
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
};

exports.getRefunds = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*, u.name AS staff_name
      FROM refunds r
      LEFT JOIN users u ON u.id = r.created_by
      ORDER BY r.created_at DESC
    `);

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
