const express = require('express');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  adjustStock,
  getStockLogs,
  getStats,
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Read access + stock adjustments: any authenticated user (admin or staff).
router.get('/stats/summary', protect, getStats);
router.get('/logs/all', protect, getStockLogs);
router.get('/', protect, getProducts);
router.get('/:id', protect, getProduct);
router.patch('/:id/stock', protect, adjustStock);
router.get('/:id/logs', protect, getStockLogs);

// Catalog changes: admin only.
router.post('/', protect, adminOnly, createProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
