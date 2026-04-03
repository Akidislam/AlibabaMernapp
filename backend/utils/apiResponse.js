// ============================================
// 📨 API RESPONSE HELPER
// ============================================
// This utility standardizes ALL API responses.
// Every response from our server will have the same structure,
// making it easy for the frontend to handle responses consistently.

/**
 * Send a successful response
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code (200, 201, etc.)
 * @param {string} message - Success message
 * @param {Object} data - Data to send back (optional)
 */
const sendSuccess = (res, statusCode, message, data = null) => {
    const response = {
        success: true,
        message,
    };

    // Only include data if it exists
    if (data !== null) {
        response.data = data;
    }

    return res.status(statusCode).json(response);
};

/**
 * Send an error response
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code (400, 401, 404, 500, etc.)
 * @param {string} message - Error message
 * @param {Array} errors - Validation errors (optional)
 */
const sendError = (res, statusCode, message, errors = null) => {
    const response = {
        success: false,
        message,
    };

    // Include validation errors if they exist
    if (errors !== null) {
        response.errors = errors;
    }

    return res.status(statusCode).json(response);
};

module.exports = { sendSuccess, sendError };
