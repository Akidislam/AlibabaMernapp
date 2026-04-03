// ============================================
// 🏪 SELLER ROUTES
// ============================================

const express = require('express');
const router = express.Router();
const { getSellerStats, getSellerOrders, getSellerProducts } = require('../controllers/sellerController');
const { protect, restrictTo } = require('../middleware/auth');

// Protect all routes: User must be logged in AND have the 'seller' role
router.use(protect);
router.use(restrictTo('seller'));

// Dashboard APIs
router.get('/stats', getSellerStats);
router.get('/orders', getSellerOrders);
router.get('/products', getSellerProducts);

module.exports = router;
