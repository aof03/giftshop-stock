const pool = require('../db/pool');

exports.getDashboardSummary = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM dashboard_summary_vw'
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error('[Dashboard Summary]', err);
    res.status(500).json({ error: 'Failed to load dashboard summary' });
  }
};


exports.getLowStock = async (req, res) => {
  try {
    const threshold = Number(req.query.threshold) || 5;

    const result = await pool.query(`
      SELECT
        p.name AS product_name,
        pv.variant_name,
        pv.stock
      FROM product_variants pv
      JOIN products p ON pv.product_id = p.id
      WHERE pv.stock <= $1
      ORDER BY pv.stock ASC
    `, [threshold]);

    res.json(result.rows);
  } catch (err) {
    console.error('[Low Stock]', err);
    res.status(500).json({ error: 'Failed to load low stock' });
  }
};



exports.getSalesLast7Days = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        DATE(created_at) AS date,
        COALESCE(SUM(total_price), 0) AS total_sales
      FROM sales
      WHERE created_at >= CURRENT_DATE - INTERVAL '6 days'
      GROUP BY DATE(created_at)
      ORDER BY date
    `);

    res.json(result.rows);
  } catch (err) {
    console.error('[Sales 7 Days]', err);
    res.status(500).json({ error: 'Failed to load sales chart' });
  }
};

exports.getLowStockAlert = async (req, res) => {
  try {
    const threshold = Number(req.query.threshold) || 5;

    const result = await pool.query(`
      SELECT
        pv.id AS variant_id,
        p.name AS product_name,
        pv.variant_name,
        pv.stock
      FROM product_variants pv
      JOIN products p ON pv.product_id = p.id
      WHERE pv.stock <= $1
      ORDER BY pv.stock ASC
    `, [threshold]);

    res.json({
      threshold,
      count: result.rows.length,
      items: result.rows
    });
  } catch (err) {
    console.error('[Low Stock Alert]', err);
    res.status(500).json({ error: 'Failed to load stock alert' });
  }
};

exports.getDashboardSummary = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        -- sales today
        (SELECT COALESCE(SUM(total_price), 0)
         FROM sales
         WHERE created_at >= CURRENT_DATE
           AND created_at < CURRENT_DATE + INTERVAL '1 day'
        ) AS sales_today,

        -- sales this month
        (SELECT COALESCE(SUM(total_price), 0)
         FROM sales
         WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)
        ) AS sales_this_month,

        -- stock in today
        (SELECT COALESCE(SUM(quantity), 0)
         FROM stock_logs
         WHERE type = 'IN'
           AND created_at >= CURRENT_DATE
           AND created_at < CURRENT_DATE + INTERVAL '1 day'
        ) AS stock_in_today,

        -- stock out today
        (SELECT COALESCE(SUM(quantity), 0)
         FROM stock_logs
         WHERE type = 'OUT'
           AND created_at >= CURRENT_DATE
           AND created_at < CURRENT_DATE + INTERVAL '1 day'
        ) AS stock_out_today,

        -- low stock count
        (SELECT COUNT(*)
         FROM product_variants
         WHERE stock <= 5
        ) AS low_stock_count
    `);

    res.json(result.rows[0]);
  } catch (err) {
    console.error('[Dashboard Summary]', err);
    res.status(500).json({ error: 'Failed to load dashboard summary' });
  }
};

exports.getSalesLast7Days = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        DATE(created_at) AS date,
        COALESCE(SUM(total_price), 0) AS total_sales
      FROM sales
      WHERE created_at >= CURRENT_DATE - INTERVAL '6 days'
      GROUP BY DATE(created_at)
      ORDER BY date
    `);

    res.json(result.rows);
  } catch (err) {
    console.error('[Sales 7 Days]', err);
    res.status(500).json({ error: 'Failed to load sales chart' });
  }
};

exports.getTopRevenueProducts = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.name AS product_name,
        pv.variant_name,
        SUM(si.quantity * si.price) AS revenue
      FROM sale_items si
      JOIN product_variants pv ON si.variant_id = pv.id
      JOIN products p ON pv.product_id = p.id
      GROUP BY p.name, pv.variant_name
      ORDER BY revenue DESC
      LIMIT 5
    `);

    res.json(result.rows);
  } catch (err) {
    console.error('[Top Revenue]', err);
    res.status(500).json({ error: 'Failed to load top revenue products' });
  }
};


