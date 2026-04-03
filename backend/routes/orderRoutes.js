// ============================================
// 📦 ORDER ROUTES
// ============================================

const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getOrderById, updateOrderStatus } = require('../controllers/orderController');
const { protect, restrictTo } = require('../middleware/auth');

// All order operations require login
router.use(protect);

// Customer endpoints
router.post('/', createOrder);
router.get('/myorders', getMyOrders);
router.get('/:id', getOrderById);

// Admin / Seller endpoints
router.patch('/:id/deliver', restrictTo('admin', 'seller'), updateOrderStatus);

module.exports = router;
