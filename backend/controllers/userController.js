// ============================================
// 👥 USER CONTROLLER
// ============================================
// This controller handles all operations related to user accounts
// AFTER they are already logged in or for Admin management.

const User = require('../models/User');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/apiResponse');

// ============================================
// 🧑‍💼 CUSTOMER (USER) ACTIONS
// ============================================

/**
 * Update my own profile
 * Method: PATCH /api/users/updateMe
 * Access: Private
 */
const updateMe = async (req, res, next) => {
    try {
        // 1. Prevent user from trying to update password here
        // Password updates require a different flow for security
        if (req.body.password) {
            return next(new AppError('This route is not for password updates. Please use /updatePassword.', 400));
        }

        // 2. Filter out fields that shouldn't be updated directly via this route
        // Example: A user shouldn't be able to send {"role": "admin"} and make themselves an admin!
        const allowedUpdates = {
            name: req.body.name,
            phone: req.body.phone,
            address: req.body.address
        };

        // Remove any undefined fields so we don't accidentally erase data
        Object.keys(allowedUpdates).forEach((key) => {
            if (allowedUpdates[key] === undefined) {
                delete allowedUpdates[key];
            }
        });

        // 3. Update the user document
        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            allowedUpdates,
            {
                new: true, // Return the updated object instead of the old one
                runValidators: true, // Run Mongoose validation again
            }
        );

        sendSuccess(res, 200, 'Profile updated successfully', { user: updatedUser });
    } catch (error) {
        next(error);
    }
};

/**
 * Deactivate my own account (Soft Delete)
 * Method: DELETE /api/users/deleteMe
 * Access: Private
 */
const deleteMe = async (req, res, next) => {
    try {
        // We don't actually delete the user from the database.
        // Instead, we just set their status to inactive.
        // This way, their past orders and reviews stay intact.
        await User.findByIdAndUpdate(req.user._id, { isActive: false });

        // Send a 204 No Content response
        res.status(204).json({
            success: true,
            data: null
        });
    } catch (error) {
        next(error);
    }
};


// ============================================
// 👑 ADMIN ONLY ACTIONS
// ============================================

/**
 * Get all users with pagination
 * Method: GET /api/users
 * Access: Private (Admin Only)
 */
const getAllUsers = async (req, res, next) => {
    try {
        // Simple pagination: ?page=1&limit=10
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const skip = (page - 1) * limit;

        // Execute query with pagination
        const users = await User.find()
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 }); // Newest first

        // Get total count for pagination math
        const total = await User.countDocuments();

        sendSuccess(res, 200, 'Users retrieved successfully', {
            count: users.length,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            users
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get single user profile by ID
 * Method: GET /api/users/:id
 * Access: Private (Admin Only)
 */
const getUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return next(new AppError('No user found with that ID', 404));
        }

        sendSuccess(res, 200, 'User found', { user });
    } catch (error) {
        next(error);
    }
};

/**
 * Ban or unban a user
 * Method: PATCH /api/users/:id/status
 * Access: Private (Admin Only)
 */
const updateUserStatus = async (req, res, next) => {
    try {
        // Admin passes {"isActive": false} to ban someone
        if (typeof req.body.isActive !== 'boolean') {
            return next(new AppError('Please provide a valid status (true/false)', 400));
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { isActive: req.body.isActive },
            { new: true, runValidators: true }
        );

        if (!user) {
            return next(new AppError('No user found with that ID', 404));
        }

        const statusMessage = user.isActive ? 'User has been unbanned' : 'User has been banned';
        sendSuccess(res, 200, statusMessage, { user });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    updateMe,
    deleteMe,
    getAllUsers,
    getUser,
    updateUserStatus
};
