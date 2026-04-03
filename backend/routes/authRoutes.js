// ============================================
// 🛤️ AUTHENTICATION ROUTES
// ============================================
// This file maps HTTP requests to the specific controller functions.
// It also applies validation rules and authentication middleware where needed.

const express = require('express');
const router = express.Router();

// Import the auth controller
const {
    register,
    login,
    logout,
    refreshToken,
    getMe
} = require('../controllers/authController');

// Import middleware
const { protect } = require('../middleware/auth');
const { validate, registerRules, loginRules } = require('../middleware/validator');

// ============================================
// PUBLIC ROUTES (No login required)
// ============================================

// POST /api/auth/register
// 1. Validates input data (registerRules)
// 2. Checks validation results (validate)
// 3. Executes controller logic (register)
router.post('/register', registerRules, validate, register);

// POST /api/auth/login
// 1. Validates input data (loginRules)
// 2. Checks validation results (validate)
// 3. Executes controller logic (login)
router.post('/login', loginRules, validate, login);

// POST /api/auth/refresh
// Generates a new access token using the refresh token cookie
router.post('/refresh', refreshToken);

// ============================================
// PRIVATE ROUTES (Login required)
// ============================================
// We apply the 'protect' middleware to all routes below this point
// If the user doesn't have a valid token, the request stops here

// POST /api/auth/logout
// Clears cookies and removes refresh token from DB
router.post('/logout', protect, logout);

// GET /api/auth/me
// Returns current logged-in user's profile
router.get('/me', protect, getMe);

module.exports = router;
