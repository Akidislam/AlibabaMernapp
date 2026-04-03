// ============================================
// ❌ CUSTOM ERROR CLASS
// ============================================
// This class extends the built-in Error class.
// It adds a 'statusCode' property so we know what HTTP status
// to send back when an error occurs.
//
// Example usage:
//   throw new AppError('User not found', 404);
//   throw new AppError('Invalid password', 401);

class AppError extends Error {
    /**
     * Create a new AppError
     * @param {string} message - The error message
     * @param {number} statusCode - HTTP status code
     */
    constructor(message, statusCode) {
        // Call the parent Error constructor with the message
        super(message);

        this.statusCode = statusCode;
        // Determine if this is a client error (4xx) or server error (5xx)
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        // Only operational errors (ones we create) are "trusted"
        this.isOperational = true;

        // Capture stack trace (helps with debugging)
        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;
