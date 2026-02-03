const pool = require('../db/pool');

exports.createSale = async (req, res) => {
  const { items, payment_type } = req.body;
  const userId = req.user.id;

  // 🔍 validation เบื้องต้น
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Items are required' });
  }

  for (const item of items) {
    if (!item.variant_id || !Number.isInteger(item.quantity) || item.quantity <= 0) {
      return res.status(400).json({ error: 'Invalid item data' });
    }
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    let totalPrice = 0;

    // 1️⃣ ตรวจ stock + ดึงราคา "จาก DB เท่านั้น"
    const variantMap = new Map();

    for (const item of items) {
      const { variant_id, quantity } = item;

      const result = await client.query(
        `SELECT price, stock
         FROM product_variants
         WHERE id = $1
         FOR UPDATE`,
        [variant_id]
      );

      if (result.rows.length === 0) {
        throw new Error(`Variant ${variant_id} not found`);
      }

      const { price, stock } = result.rows[0];

      if (stock < quantity) {
        throw new Error(`Insufficient stock for variant ${variant_id}`);
      }

      variantMap.set(variant_id, { price, quantity });
    }

    // 2️⃣ create sale (ยังไม่รู้ total)
    const saleRes = await client.query(
      `INSERT INTO sales (payment_type, created_by)
       VALUES ($1, $2)
       RETURNING id`,
      [payment_type || null, userId]
    );

    const saleId = saleRes.rows[0].id;

    // 3️⃣ insert sale_items + cut stock + log
    for (const [variant_id, data] of variantMap.entries()) {
      const { price, quantity } = data;

      const itemTotal = price * quantity;
      totalPrice += itemTotal;

      await client.query(
        `INSERT INTO sale_items (sale_id, variant_id, price, quantity)
         VALUES ($1, $2, $3, $4)`,
        [saleId, variant_id, price, quantity]
      );

      await client.query(
        `UPDATE product_variants
         SET stock = stock - $1
         WHERE id = $2`,
        [quantity, variant_id]
      );

      await client.query(
        `INSERT INTO stock_logs (variant_id, type, quantity, note)
         VALUES ($1, 'OUT', $2, 'sale')`,
        [variant_id, quantity]
      );
    }

    // 4️⃣ update total_price (server-side only)
    await client.query(
      `UPDATE sales
       SET total_price = $1
       WHERE id = $2`,
      [totalPrice, saleId]
    );

    await client.query('COMMIT');

    res.json({
      message: 'Sale completed',
      sale_id: saleId,
      total_price: totalPrice
    });

  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
};

exports.getSales = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         s.id,
         s.total_price,
         s.payment_type,
         s.created_at,
         u.name AS staff_name
       FROM sales s
       LEFT JOIN users u ON u.id = s.created_by
       ORDER BY s.created_at DESC`
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
