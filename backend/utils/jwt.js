// ============================================
// 🔑 JWT TOKEN UTILITIES
// ============================================
// JWT (JSON Web Token) is how we keep users "logged in".
//
// How it works:
// 1. User logs in with email + password
// 2. Server creates 2 tokens:
//    - Access Token (short-lived, 15min) → used to access protected routes
//    - Refresh Token (long-lived, 7days) → used to get a new access token
// 3. Access token is sent in response, refresh token is stored in HTTP-only cookie
// 4. When access token expires, client uses refresh token to get a new one
//
// Why two tokens?
// - If someone steals the access token, it expires quickly (15min)
// - The refresh token is in an HTTP-only cookie (JavaScript can't access it)
// - This is called "Token Rotation" — a security best practice!

const jwt = require('jsonwebtoken');

/**
 * Generate an Access Token
 * Contains: user ID + role (so we know WHO is making requests and WHAT they can do)
 * Expires: 15 minutes (from .env JWT_ACCESS_EXPIRY)
 */
const generateAccessToken = (userId, role) => {
    return jwt.sign(
        { id: userId, role: role },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m' }
    );
};

/**
 * Generate a Refresh Token
 * Contains: only user ID (minimal data for security)
 * Expires: 7 days (from .env JWT_REFRESH_EXPIRY)
 */
const generateRefreshToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d' }
    );
};

/**
 * Verify an Access Token
 * Returns the decoded payload (id, role) if valid
 * Throws an error if invalid or expired
 */
const verifyAccessToken = (token) => {
    return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
};

/**
 * Verify a Refresh Token
 * Returns the decoded payload (id) if valid
 * Throws an error if invalid or expired
 */
const verifyRefreshToken = (token) => {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};

/**
 * Set the refresh token as an HTTP-only cookie
 * HTTP-only means JavaScript CANNOT access this cookie
 * This prevents XSS attacks from stealing the token
 *
 * @param {Object} res - Express response object
 * @param {string} token - The refresh token
 */
const setRefreshTokenCookie = (res, token) => {
    res.cookie('refreshToken', token, {
        httpOnly: true,           // Can't be accessed by JavaScript (security!)
        secure: process.env.NODE_ENV === 'production', // HTTPS only in production
        sameSite: 'strict',       // Prevents CSRF attacks
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
        path: '/',
    });
};

/**
 * Clear the refresh token cookie (used during logout)
 */
const clearRefreshTokenCookie = (res) => {
    res.cookie('refreshToken', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        expires: new Date(0), // Expire immediately
        path: '/',
    });
};

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
    verifyRefreshToken,
    setRefreshTokenCookie,
    clearRefreshTokenCookie,
};
