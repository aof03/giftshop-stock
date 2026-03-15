const pool = require("../db/pool");

/* ===========================
   GET ALL PRODUCTS
=========================== */
exports.getProducts = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM products ORDER BY id DESC`
    );

    res.json(result.rows);
  } catch (err) {
    console.error("GET PRODUCTS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* ===========================
   GET PRODUCT BY ID
=========================== */
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT * FROM products WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("GET PRODUCT ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* ===========================
   CREATE PRODUCT
=========================== */
exports.createProduct = async (req, res) => {
  try {
    const { name, description, category_id, cost_price, sell_price, barcode, } = req.body;

    // ✅ Validation
    if (!name || !cost_price || !sell_price) {
      return res.status(400).json({
        message: "Name, cost_price, sell_price are required",
      });
    }

    const result = await pool.query(
      `INSERT INTO products
        (name, description, category_id, cost_price, sell_price, barcode)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, description || "", category_id || null, cost_price, sell_price, barcode || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("CREATE PRODUCT ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* ===========================
   UPDATE PRODUCT
=========================== */
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, category_id, cost_price, sell_price } = req.body;

    const result = await pool.query(
      `UPDATE products
       SET name=$1,
           description=$2,
           category_id=$3,
           cost_price=$4,
           sell_price=$5
       WHERE id=$6
       RETURNING *`,
      [name, description, category_id, cost_price, sell_price, barcode, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("UPDATE PRODUCT ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* ===========================
   DELETE PRODUCT
=========================== */
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM products WHERE id=$1 RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error("DELETE PRODUCT ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* ===========================
   STOCK IN
=========================== */
exports.stockIn = async (req, res) => {
  try {
    const { id } = req.params;
    const qty = parseInt(req.body.qty);

    if (!qty || qty <= 0) {
      return res.status(400).json({
        message: "qty must be a positive number",
      });
    }

    // ✅ 1) เพิ่ม stock
    const result = await pool.query(
      `UPDATE products
       SET stock = stock + $1
       WHERE id=$2
       RETURNING *`,
      [qty, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    // ✅ 2) Insert log ให้ตรงกับ column จริง
    await pool.query(
      `INSERT INTO stock_logs
        (product_id, type, quantity, note, performed_by)
       VALUES ($1, 'IN', $2, $3, $4)`,
      [
        id,                 // product_id
        qty,                // quantity
        "Stock In Manual",  // note
        req.user.id         // performed_by
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("STOCK IN ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};


/* ===========================
   STOCK OUT
=========================== */
exports.stockOut = async (req, res) => {
  try {
    const { id } = req.params;
    const qty = parseInt(req.body.qty);

    if (!qty || qty <= 0) {
      return res.status(400).json({
        message: "qty must be a positive number",
      });
    }

    // ✅ ลด stock
    const result = await pool.query(
      `UPDATE products
       SET stock = stock - $1
       WHERE id=$2 AND stock >= $1
       RETURNING *`,
      [qty, id]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({
        message: "Not enough stock or product not found",
      });
    }

    // ✅ Insert log ให้ตรง schema จริง
    await pool.query(
      `INSERT INTO stock_logs
        (product_id, type, quantity, note, performed_by)
       VALUES ($1, 'OUT', $2, $3, $4)`,
      [
        id,
        qty,
        "Stock Out Manual",
        req.user.id
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("STOCK OUT ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.searchProducts = async (req, res) => {
  const { q } = req.query;

  const result = await pool.query(
    `SELECT * FROM products
     WHERE name ILIKE $1
     ORDER BY id DESC`,
    [`%${q}%`]
  );

  res.json(result.rows);
};

exports.getByBarcode = async (req, res) => {
  try {

    const code = req.params.code.trim();

    const result = await pool.query(
      `SELECT * FROM products WHERE barcode = $1`,
      [code]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json(result.rows[0]);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
/* ===========================
   EXPORT CONTROLLERS
=========================== */