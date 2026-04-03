// ============================================
// 🛡️ GLOBAL ERROR HANDLER MIDDLEWARE
// ============================================
// This middleware catches ALL errors in our application.
// Instead of handling errors in each controller,
// we throw errors and this middleware catches them all in one place.
//
// How it works:
// 1. An error occurs somewhere in the app
// 2. Express passes it to this middleware (because it has 4 parameters)
// 3. We format a nice error response and send it back

const AppError = require('../utils/AppError');

/**
 * Handle Mongoose CastError (invalid MongoDB ID format)
 * Example: requesting /api/users/invalid-id
 */
const handleCastErrorDB = (err) => {
    const message = `Invalid ${err.path}: ${err.value}`;
    return new AppError(message, 400);
};

/**
 * Handle Mongoose Duplicate Key Error (code 11000)
 * Example: trying to register with an email that already exists
 */
const handleDuplicateFieldsDB = (err) => {
    // Extract the duplicate field value
    const field = Object.keys(err.keyValue)[0];
    const value = err.keyValue[field];
    const message = `The ${field} "${value}" is already in use. Please use a different value.`;
    return new AppError(message, 400);
};

/**
 * Handle Mongoose Validation Error
 * Example: missing required fields, invalid data format
 */
const handleValidationErrorDB = (err) => {
    const errors = Object.values(err.errors).map((el) => el.message);
    const message = `Validation Error: ${errors.join('. ')}`;
    return new AppError(message, 400);
};

/**
 * Handle JWT Invalid Token Error
 * Example: tampered or malformed token
 */
const handleJWTError = () => {
    return new AppError('Invalid token. Please log in again.', 401);
};

/**
 * Handle JWT Expired Token Error
 * Example: token past its expiration time
 */
const handleJWTExpiredError = () => {
    return new AppError('Your session has expired. Please log in again.', 401);
};

/**
 * Send detailed error in development mode
 * (We want ALL details for debugging)
 */
const sendErrorDev = (err, res) => {
    res.status(err.statusCode).json({
        success: false,
        status: err.status,
        message: err.message,
        error: err,
        stack: err.stack,
    });
};

/**
 * Send clean error in production mode
 * (Only show user-friendly messages, hide internal details)
 */
const sendErrorProd = (err, res) => {
    // Operational errors: errors we created with AppError (trusted)
    if (err.isOperational) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
    } else {
        // Programming/unknown errors: don't leak details to the client
        console.error('💥 UNEXPECTED ERROR:', err);
        res.status(500).json({
            success: false,
            message: 'Something went wrong! Please try again later.',
        });
    }
};

/**
 * Global Error Handler
 * Express knows this is an error handler because it has 4 parameters
 */
const globalErrorHandler = (err, req, res, next) => {
    // Set defaults
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    if (process.env.NODE_ENV === 'development') {
        sendErrorDev(err, res);
    } else {
        // Create a copy of the error
        let error = { ...err };
        error.message = err.message;

        // Handle specific Mongoose/JWT errors
        if (err.name === 'CastError') error = handleCastErrorDB(error);
        if (err.code === 11000) error = handleDuplicateFieldsDB(error);
        if (err.name === 'ValidationError') error = handleValidationErrorDB(error);
        if (err.name === 'JsonWebTokenError') error = handleJWTError();
        if (err.name === 'TokenExpiredError') error = handleJWTExpiredError();

        sendErrorProd(error, res);
    }
};

module.exports = globalErrorHandler;
