const pool = require('../db/pool');

exports.createVariant = async (req, res) => {
  try {
    let { product_id, variant_name, sku, price, stock } = req.body;

    // 1️⃣ Basic validation
    if (!product_id) {
      return res.status(400).json({ message: 'product_id is required' });
    }

    if (!variant_name?.trim()) {
      return res.status(400).json({ message: 'variant_name is required' });
    }

    if (!sku?.trim()) {
      return res.status(400).json({ message: 'sku is required' });
    }

    if (price == null || isNaN(price) || Number(price) <= 0) {
      return res.status(400).json({ message: 'price must be a positive number' });
    }

    if (stock == null || isNaN(stock) || Number(stock) < 0) {
      return res.status(400).json({ message: 'stock must be 0 or more' });
    }

    price = Number(price);
    stock = Number(stock);

    // 2️⃣ Check product exists
    const product = await pool.query(
      'SELECT id FROM products WHERE id = $1',
      [product_id]
    );

    if (product.rowCount === 0) {
      return res.status(400).json({ message: 'Product not found' });
    }

    // 3️⃣ Check SKU duplicate
    const skuCheck = await pool.query(
      'SELECT id FROM product_variants WHERE sku = $1',
      [sku]
    );

    if (skuCheck.rowCount > 0) {
      return res.status(400).json({ message: 'SKU already exists' });
    }

    // 4️⃣ Insert variant
    const result = await pool.query(
      `INSERT INTO product_variants
       (product_id, variant_name, sku, price, stock)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [product_id, variant_name.trim(), sku.trim(), price, stock]
    );

    res.status(201).json(result.rows[0]);

  } catch (err) {
    console.error('createVariant error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};
