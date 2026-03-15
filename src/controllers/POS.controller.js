const pool = require("../db/pool");

exports.createSale = async (req, res) => {
  const { items, payment_type } = req.body;
  const userId = req.user.id;

  // ✅ Validate items
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Items are required" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    let totalPrice = 0;

    // ✅ รวม product ซ้ำ
    const productMap = new Map();

    for (const item of items) {
      const { product_id, quantity } = item;

      if (!product_id || quantity <= 0) {
        throw new Error("Invalid item data");
      }

      if (productMap.has(product_id)) {
        productMap.get(product_id).quantity += quantity;
      } else {
        productMap.set(product_id, { quantity });
      }
    }

    // ✅ ตรวจ stock + price จาก DB
    for (const [product_id, data] of productMap.entries()) {
      const result = await client.query(
        `SELECT sell_price, stock
         FROM products
         WHERE id = $1
         FOR UPDATE`,
        [product_id]
      );

      if (result.rows.length === 0) {
        throw new Error(`Product ${product_id} not found`);
      }

      const { sell_price, stock } = result.rows[0];

      if (stock < data.quantity) {
        throw new Error(`Not enough stock for product ${product_id}`);
      }

      data.price = sell_price;
    }

    // ✅ Create sale
    const saleRes = await client.query(
      `INSERT INTO sales (payment_type, created_by)
       VALUES ($1, $2)
       RETURNING id`,
      [payment_type || null, userId]
    );

    const saleId = saleRes.rows[0].id;

    // ✅ Insert sale_items + cut stock + log
    for (const [product_id, data] of productMap.entries()) {
      const { price, quantity } = data;

      totalPrice += price * quantity;

      // sale_items
      await client.query(
        `INSERT INTO sale_items (sale_id, product_id, price, quantity)
         VALUES ($1, $2, $3, $4)`,
        [saleId, product_id, price, quantity]
      );

      // cut stock
      await client.query(
        `UPDATE products
         SET stock = stock - $1
         WHERE id = $2`,
        [quantity, product_id]
      );

      // stock_logs
      await client.query(
        `INSERT INTO stock_logs (product_id, type, quantity, note, performed_by)
         VALUES ($1, 'OUT', $2, 'sale', $3)`,
        [product_id, quantity, userId]
      );
    }

    // ✅ Update total_price
    await client.query(
      `UPDATE sales
       SET total_price = $1
       WHERE id = $2`,
      [totalPrice, saleId]
    );

    await client.query("COMMIT");

    res.json({
      message: "Sale completed ✅",
      sale_id: saleId,
      total_price: totalPrice,
    });
  } catch (err) {
    await client.query("ROLLBACK");
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
};
