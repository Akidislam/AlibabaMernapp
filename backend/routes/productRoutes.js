// ============================================
// 🛤️ PRODUCT ROUTES
// ============================================

const express = require('express');
const router = express.Router();

const {
    getAllProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct
} = require('../controllers/productController');

const { protect, restrictTo } = require('../middleware/auth');
const { validate, productRules } = require('../middleware/validator');

// ============================================
// 🌍 PUBLIC ROUTES
// ============================================
// Anybody can browse and search for products

router.get('/', getAllProducts);
router.get('/:id', getProduct);

// ============================================
// 🏬 RESTRICTED ROUTES (Sellers & Admins)
// ============================================
// Only sellers and admins can manipulate products

// Apply middleware to everything below
router.use(protect);
router.use(restrictTo('seller', 'admin'));

// Create a new product (using productRules to validate input)
router.post('/', productRules, validate, createProduct);

// Note: update and delete routes will still do ownership checks in the controller!
router.patch('/:id', updateProduct);
router.delete('/:id', deleteProduct);

module.exports = router;
