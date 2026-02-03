const app = require('./app');
const pool = require('./db/pool');

pool.query('SELECT NOW()')
  .then(res => console.log('✅ DB connected at:', res.rows[0].now))
  .catch(err => console.error('❌ DB error:', err));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

