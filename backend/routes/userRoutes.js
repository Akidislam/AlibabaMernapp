// ============================================
// 👥 USER ROUTES
// ============================================
// This file handles route mapping for user management.
// It showcases exactly how role-based authorization works!

const express = require('express');
const router = express.Router();

const {
    updateMe,
    deleteMe,
    getAllUsers,
    getUser,
    updateUserStatus
} = require('../controllers/userController');

const { protect, restrictTo } = require('../middleware/auth');
const { validate, updateProfileRules } = require('../middleware/validator');

// ============================================
// 🔒 PROTECT ALL ROUTES
// ============================================
// By writing `router.use(protect)` here, ALL routes below this line
// automatically require the user to be logged in!
router.use(protect);

// ============================================
// 🧑‍💼 CUSTOMER (USER) ROUTES
// ============================================
// Any logged in user (user, seller, admin) can use these routes

// Update my own profile information
router.patch('/updateMe', updateProfileRules, validate, updateMe);

// Deactivate my own account
router.delete('/deleteMe', deleteMe);


// ============================================
// 👑 ADMIN ONLY ROUTES
// ============================================
// By writing `router.use(restrictTo('admin'))` here, ALL routes below
// this line now require the logged-in user to have the 'admin' role!
router.use(restrictTo('admin'));

// Get list of all users (with pagination)
router.get('/', getAllUsers);

// Get a specific user by their ID
router.get('/:id', getUser);

// Ban or unban a user
router.patch('/:id/status', updateUserStatus);

module.exports = router;
