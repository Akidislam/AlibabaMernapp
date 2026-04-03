// ============================================
// ✅ VALIDATION MIDDLEWARE
// ============================================
// This middleware uses express-validator to validate
// incoming request data BEFORE it reaches our controllers.
// Think of it as a "bouncer" that checks if data is valid.

const { body, validationResult } = require('express-validator');
const { sendError } = require('../utils/apiResponse');

/**
 * Check for validation errors
 * This runs AFTER the validation rules and checks if there are any errors.
 * If errors exist, it sends back a 400 response with the error details.
 */
const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        // Format errors into a cleaner array
        const formattedErrors = errors.array().map((err) => ({
            field: err.path,
            message: err.msg,
        }));

        return sendError(res, 400, 'Validation failed', formattedErrors);
    }

    // No errors, continue to the controller
    next();
};

// ============================================
// 📋 VALIDATION RULES
// ============================================
// Each set of rules is an array of checks for a specific API endpoint.

/**
 * Rules for user registration
 */
const registerRules = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Name is required')
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be between 2 and 50 characters'),

    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email is required')
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail(),

    body('password')
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long')
        .matches(/\d/)
        .withMessage('Password must contain at least one number'),

    body('phone')
        .optional()
        .trim()
        .isMobilePhone()
        .withMessage('Please provide a valid phone number'),
];

/**
 * Rules for user login
 */
const loginRules = [
    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email is required')
        .isEmail()
        .withMessage('Please provide a valid email address'),

    body('password')
        .notEmpty()
        .withMessage('Password is required'),
];

/**
 * Rules for updating user profile
 */
const updateProfileRules = [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be between 2 and 50 characters'),

    body('phone')
        .optional()
        .trim()
        .isMobilePhone()
        .withMessage('Please provide a valid phone number'),

    body('address.street')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Street address cannot be empty'),

    body('address.city')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('City cannot be empty'),

    body('address.state')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('State cannot be empty'),

    body('address.zipCode')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Zip code cannot be empty'),

    body('address.country')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Country cannot be empty'),
];

/**
 * Rules for creating/updating products
 */
const productRules = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Product name is required')
        .isLength({ min: 2, max: 200 })
        .withMessage('Product name must be between 2 and 200 characters'),

    body('description')
        .trim()
        .notEmpty()
        .withMessage('Product description is required')
        .isLength({ min: 10 })
        .withMessage('Description must be at least 10 characters long'),

    body('price')
        .notEmpty()
        .withMessage('Price is required')
        .isFloat({ min: 0 })
        .withMessage('Price must be a positive number'),

    body('category')
        .trim()
        .notEmpty()
        .withMessage('Category is required'),

    body('stock')
        .notEmpty()
        .withMessage('Stock quantity is required')
        .isInt({ min: 0 })
        .withMessage('Stock must be a non-negative integer'),
];

/**
 * Rules for OTP verification
 */
const otpRules = [
    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email is required')
        .isEmail()
        .withMessage('Please provide a valid email address'),

    body('otp')
        .trim()
        .notEmpty()
        .withMessage('OTP is required')
        .isLength({ min: 6, max: 6 })
        .withMessage('OTP must be 6 digits'),
];

module.exports = {
    validate,
    registerRules,
    loginRules,
    updateProfileRules,
    productRules,
    otpRules,
};
