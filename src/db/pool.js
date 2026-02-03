const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'giftshop_stock',
  password: '091986',
  port: 5432,
});

// 🔍 เช็กการเชื่อมต่อ (dev only)
pool.query('SELECT NOW()')
  .then(res => {
    console.log('PostgreSQL connected at:', res.rows[0].now);
  })
  .catch(err => {
    console.error('PostgreSQL connection error:', err);
  });
  
module.exports = pool;

