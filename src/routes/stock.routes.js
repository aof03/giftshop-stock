const express = require('express');
const router = express.Router();
const stockController = require('../controllers/stock.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');
const { adminOnly } = require('../middlewares/admin.middleware');
const { staffOrAdmin } = require('../middlewares/staff.middleware');

router.get('/', stockController.getStock);
router.post('/in', stockController.stockIn);
router.post('/out', stockController.stockOut);
router.get('/', authenticateToken, stockController.getStock);

// 👁️ ดู stock (staff + admin)
router.get(
  '/',
  authenticateToken,
  staffOrAdmin,
  stockController.getStock
);
// 🔐 รับสินค้าเข้า (admin เท่านั้น)
router.post(
  '/in',
  authenticateToken,
  adminOnly,
  stockController.stockIn
);

// 🔐 ตัด stock (admin เท่านั้น)
router.post(
  '/out',
  authenticateToken,
  adminOnly,
  stockController.stockOut
);

module.exports = router;
