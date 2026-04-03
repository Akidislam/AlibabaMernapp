// ============================================
// 👑 ADMIN ROUTES
// ============================================

const express = require('express');
const router = express.Router();
const {
    getAdminStats,
    getPendingSellers,
    approveSeller,
    getAllSystemOrders
} = require('../controllers/adminController');

const { protect, restrictTo } = require('../middleware/auth');

// Protect ALL routes below to force Login and Admin role!
router.use(protect);
router.use(restrictTo('admin'));

// Master analytics
router.get('/stats', getAdminStats);

// Master order view
router.get('/orders', getAllSystemOrders);

// Seller approval management
router.get('/sellers/pending', getPendingSellers);
router.patch('/sellers/:id/approve', approveSeller);

// Note: Admin routes for managing normal users (banning, viewing) 
// are already located in /api/users to keep things RESTful.

module.exports = router;
