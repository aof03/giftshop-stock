require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const variantRoutes = require('./routes/variant.routes'); 
const stockRoutes = require('./routes/stock.routes');
const categoryRoutes = require('./routes/category.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const refundRoutes = require('./routes/refund.routes');


const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/stock', stockRoutes);
app.use('/api/categories', categoryRoutes);
app.use("/api/products", productRoutes);
app.use('/api/variants', variantRoutes); 
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/sales', require('./routes/sales.routes'));
app.use('/api/auth', authRoutes);
app.use('/api/refunds', refundRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

module.exports = app;
