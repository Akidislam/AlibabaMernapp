// ============================================
// 🛒 CART ROUTES
// ============================================

const express = require('express');
const router = express.Router();
const { getCart, addToCart, removeFromCart, clearCart } = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

// All cart operations require the user to be logged in
router.use(protect);

router
    .route('/')
    .get(getCart)
    .post(addToCart)
    .delete(clearCart);

router.delete('/:itemId', removeFromCart);

module.exports = router;
