// ============================================
// 🔐 AUTHENTICATION CONTROLLER
// ============================================
// Controllers contain the actual business logic for our APIs.
// This controller handles all user authentication operations:
// Registration, Login, Logout, and Token Refresh.

const User = require('../models/User');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/apiResponse');
const {
    generateAccessToken,
    generateRefreshToken,
    setRefreshTokenCookie,
    clearRefreshTokenCookie,
    verifyRefreshToken
} = require('../utils/jwt');

/**
 * Register a new user
 * Method: POST /api/auth/register
 * Access: Public
 */
const register = async (req, res, next) => {
    try {
        const { name, email, password, phone } = req.body;

        // 1. Check if user already exists
        // The email must be unique in DB, but checking here gives a cleaner error
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return next(new AppError('Email is already in use.', 400));
        }

        // 2. Create the user
        // Note: We don't save role here. By default, it's 'user'.
        // If we let people send { role: 'admin' }, anyone could become an admin!
        const user = await User.create({
            name,
            email,
            password, // Will be hashed automatically by the pre-save hook in the User model
            phone,
        });

        // 3. Generate tokens
        const accessToken = generateAccessToken(user._id, user.role);
        const refreshToken = generateRefreshToken(user._id);

        // 4. Save refresh token in DB (for tracking and invalidation)
        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false }); // Skip validation since we're just updating the token

        // 5. Send refresh token in HTTP-only cookie
        setRefreshTokenCookie(res, refreshToken);

        // 6. Send access token and user info in response body
        // Note: The toJSON method in the User model automatically removes the password from this object!
        sendSuccess(res, 201, 'Registration successful', {
            user,
            accessToken,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Login a user
 * Method: POST /api/auth/login
 * Access: Public
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // 1. Check if email and password were provided
        // (This is also handled by express-validator, but good to double check)
        if (!email || !password) {
            return next(new AppError('Please provide email and password', 400));
        }

        // 2. Find the user by email
        // We need to explicitly select the password because we set `select: false` in the model
        // We also select refreshToken in case we need to update it
        const user = await User.findOne({ email }).select('+password +refreshToken');

        // 3. Check if user exists and password is correct
        // If user doesn't exist OR password doesn't match, send same generic error message
        // (Don't let attackers know WHICH part was wrong)
        if (!user || !(await user.comparePassword(password))) {
            return next(new AppError('Incorrect email or password', 401));
        }

        // 4. Check if account is active (not banned)
        if (!user.isActive) {
            return next(new AppError('Your account has been deactivated. Please contact support.', 403));
        }

        // 5. Generate new tokens
        const accessToken = generateAccessToken(user._id, user.role);
        const refreshToken = generateRefreshToken(user._id);

        // 6. Save new refresh token in DB
        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });

        // 7. Send refresh token cookie
        setRefreshTokenCookie(res, refreshToken);

        // 8. Convert to standard object to remove password/sensitive data before sending response
        const userObj = user.toJSON();

        // 9. Send success response
        sendSuccess(res, 200, 'Login successful', {
            user: userObj,
            accessToken,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Logout a user
 * Method: POST /api/auth/logout
 * Access: Private (Requires login)
 */
const logout = async (req, res, next) => {
    try {
        // 1. Get user from request (attached by protect middleware)
        const user = req.user;

        // 2. Remove refresh token from database
        await User.findByIdAndUpdate(user._id, { refreshToken: null });

        // 3. Clear the cookie from the browser
        clearRefreshTokenCookie(res);

        // 4. Send success response
        sendSuccess(res, 200, 'Logged out successfully');
    } catch (error) {
        next(error);
    }
};

/**
 * Refresh Access Token
 * Method: POST /api/auth/refresh
 * Access: Public (but requires valid refresh token cookie)
 * 
 * Flow: Client's access token expires -> Client calls this route automatically
 * -> Server checks refresh token cookie -> Server issues new access token
 */
const refreshToken = async (req, res, next) => {
    try {
        // 1. Get refresh token from cookies
        const currentRefreshToken = req.cookies.refreshToken;

        if (!currentRefreshToken) {
            return next(new AppError('No refresh token provided. Please log in again.', 401));
        }

        try {
            // 2. Verify the token signature and expiration
            const decoded = verifyRefreshToken(currentRefreshToken);

            // 3. Find user in database AND verify this token matches the one in DB
            // This protects against token theft. If a token is stolen, we can clear it from DB,
            // and the stolen token becomes useless immediately.
            const user = await User.findOne({
                _id: decoded.id,
                refreshToken: currentRefreshToken
            });

            if (!user) {
                // Token is valid but not in DB. This means user logged out OR token was revoked.
                clearRefreshTokenCookie(res);
                return next(new AppError('Session expired or revoked. Please log in again.', 401));
            }

            // Check if user is still active
            if (!user.isActive) {
                clearRefreshTokenCookie(res);
                return next(new AppError('Account deactivated.', 403));
            }

            // 4. Generate new Access Token
            const newAccessToken = generateAccessToken(user._id, user.role);

            // (Optional security upgrade: Generate new Refresh Token (Token Rotation) here too)

            // 5. Send new access token
            sendSuccess(res, 200, 'Token refreshed successfully', {
                accessToken: newAccessToken
            });

        } catch (err) {
            // Refresh token is invalid or expired
            clearRefreshTokenCookie(res);
            return next(new AppError('Invalid or expired refresh session. Please log in again.', 401));
        }
    } catch (error) {
        next(error);
    }
};

/**
 * Get current user profile
 * Method: GET /api/auth/me
 * Access: Private (Requires login)
 */
const getMe = async (req, res, next) => {
    try {
        // req.user is supplied by the 'protect' middleware
        // Let's get fresh data from DB just to be safe
        const user = await User.findById(req.user._id);

        sendSuccess(res, 200, 'User profile retrieved', {
            user
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    logout,
    refreshToken,
    getMe
};
