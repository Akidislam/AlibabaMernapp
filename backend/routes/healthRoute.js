// ============================================
// 🏥 HEALTH CHECK ROUTE
// ============================================
// A simple route to check if the server is running.
// Useful for monitoring and deployment health checks.

const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

/**
 * GET /api/health
 * Returns server status and database connection state
 */
router.get('/', (req, res) => {
    const healthCheck = {
        success: true,
        message: '🚀 Alibaba E-Commerce API is running!',
        timestamp: new Date().toISOString(),
        uptime: `${Math.floor(process.uptime())} seconds`,
        environment: process.env.NODE_ENV,
        database:
            mongoose.connection.readyState === 1 ? 'Connected ✅' : 'Disconnected ❌',
    };

    res.status(200).json(healthCheck);
});

module.exports = router;
