const pool = require('../db/pool');

(async () => {
  try {
    const res = await pool.query(
      "SELECT column_name, data_type, ordinal_position FROM information_schema.columns WHERE table_name='stock_logs' ORDER BY ordinal_position"
    );
    console.log(JSON.stringify(res.rows, null, 2));
  } catch (err) {
    console.error('ERROR_QUERYING_SCHEMA:', err.message || err);
    console.error(err);
  } finally {
    try { await pool.end(); } catch (e) {}
    process.exit(0);
  }
})();
