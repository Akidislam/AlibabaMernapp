// ============================================
// 🛡️ AUTHENTICATION MIDDLEWARE
// ============================================
// This middleware sits between the request and the controller.
// It checks if the user is logged in (has a valid JWT token).
//
// How it works:
// 1. Client sends request with "Authorization: Bearer <token>" header
// 2. This middleware extracts the token
// 3. Verifies the token is valid and not expired
// 4. Finds the user in the database
// 5. Attaches the user to req.user so controllers can use it
// 6. If anything fails, sends back a 401 (Unauthorized) error

const { verifyAccessToken } = require('../utils/jwt');
const User = require('../models/User');
const AppError = require('../utils/AppError');

/**
 * Protect routes - require authentication
 * Usage in routes: router.get('/profile', protect, getProfile)
 */
const protect = async (req, res, next) => {
    try {
        let token;

        // 1. Check if token exists in the Authorization header
        // Format: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6..."
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer')
        ) {
            // Extract the token (everything after "Bearer ")
            token = req.headers.authorization.split(' ')[1];
        }

        // 2. If no token found, user is not logged in
        if (!token) {
            return next(
                new AppError('You are not logged in. Please log in to access this resource.', 401)
            );
        }

        // 3. Verify the token (will throw if invalid/expired)
        const decoded = verifyAccessToken(token);

        // 4. Check if user still exists (maybe they were deleted after token was issued)
        const currentUser = await User.findById(decoded.id);
        if (!currentUser) {
            return next(
                new AppError('The user associated with this token no longer exists.', 401)
            );
        }

        // 5. Check if user is active (not banned)
        if (!currentUser.isActive) {
            return next(
                new AppError('Your account has been deactivated. Please contact support.', 403)
            );
        }

        // 6. Everything is good! Attach user to the request object
        // Now any controller after this middleware can access req.user
        req.user = currentUser;

        next();
    } catch (error) {
        // Handle specific JWT errors
        if (error.name === 'JsonWebTokenError') {
            return next(new AppError('Invalid token. Please log in again.', 401));
        }
        if (error.name === 'TokenExpiredError') {
            return next(new AppError('Your session has expired. Please log in again.', 401));
        }
        return next(new AppError('Authentication failed.', 401));
    }
};

/**
 * Restrict routes to specific roles
 * Usage: router.delete('/user/:id', protect, restrictTo('admin'), deleteUser)
 *
 * @param  {...string} roles - Allowed roles (e.g., 'admin', 'seller')
 * @returns {Function} Middleware function
 */
const restrictTo = (...roles) => {
    return (req, res, next) => {
        // req.user was set by the protect middleware above
        if (!roles.includes(req.user.role)) {
            return next(
                new AppError(
                    `You don't have permission to perform this action. Required role: ${roles.join(' or ')}`,
                    403
                )
            );
        }
        next();
    };
};

/**
 * Optional authentication - doesn't block, just attaches user if token exists
 * Useful for routes that work for both logged-in and anonymous users
 * (e.g., product listing shows "Add to Wishlist" button only for logged-in users)
 */
const optionalAuth = async (req, res, next) => {
    try {
        let token;

        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer')
        ) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (token) {
            const decoded = verifyAccessToken(token);
            const currentUser = await User.findById(decoded.id);
            if (currentUser && currentUser.isActive) {
                req.user = currentUser;
            }
        }
    } catch (error) {
        // Token is invalid or expired, but we don't block — just continue without user
    }

    next();
};

module.exports = { protect, restrictTo, optionalAuth };
