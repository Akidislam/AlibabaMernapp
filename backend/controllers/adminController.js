// ============================================
// 👑 ADMIN CONTROLLER
// ============================================

const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * Get Master Admin Dashboard Statistics
 * Method: GET /api/admin/stats
 * Access: Private (Admin only)
 */
const getAdminStats = async (req, res, next) => {
    try {
        // 1. Gather all system counts in parallel for performance
        const [
            totalUsers,
            totalSellers,
            pendingSellers,
            totalProducts,
            totalOrders,
            orders
        ] = await Promise.all([
            User.countDocuments({ role: 'user' }),
            User.countDocuments({ role: 'seller', isSellerApproved: true }),
            User.countDocuments({ role: 'seller', isSellerApproved: false }),
            Product.countDocuments(),
            Order.countDocuments(),
            // We only fetch 'Paid' orders to calculate true system revenue
            Order.find({ isPaid: true }).select('totalPrice')
        ]);

        // 2. Calculate Master Total Revenue
        const totalPlatformRevenue = orders.reduce((acc, order) => acc + order.totalPrice, 0);

        sendSuccess(res, 200, 'Admin statistics retrieved', {
            systemStats: {
                totalUsers,
                totalSellers,
                pendingSellers,
                totalProducts,
                totalOrders,
                totalPlatformRevenue
            }
        });

    } catch (error) {
        next(error);
    }
};

/**
 * Get all unapproved seller applications
 * Method: GET /api/admin/sellers/pending
 * Access: Private (Admin only)
 */
const getPendingSellers = async (req, res, next) => {
    try {
        const pendingSellers = await User.find({
            role: 'seller',
            isSellerApproved: false
        }).select('name email shopName shopDescription createdAt');

        sendSuccess(res, 200, 'Pending sellers retrieved', { count: pendingSellers.length, pendingSellers });
    } catch (error) {
        next(error);
    }
};

/**
 * Approve or Reject a Seller
 * Method: PATCH /api/admin/sellers/:id/approve
 * Access: Private (Admin only)
 */
const approveSeller = async (req, res, next) => {
    try {
        const { isApproved } = req.body; // true to approve, false to reject

        if (typeof isApproved !== 'boolean') {
            return next(new AppError('Please provide a boolean (true/false) for isApproved', 400));
        }

        const seller = await User.findById(req.params.id);

        if (!seller || seller.role !== 'seller') {
            return next(new AppError('No seller found with this ID', 404));
        }

        if (isApproved === true) {
            // Approve them
            seller.isSellerApproved = true;
            await seller.save({ validateBeforeSave: false });
            return sendSuccess(res, 200, 'Seller account approved.', { seller });
        } else {
            // Reject them: Change their role back to normal "user" and clear their shop info
            seller.role = 'user';
            seller.isSellerApproved = false;
            seller.shopName = undefined;
            seller.shopDescription = undefined;
            await seller.save({ validateBeforeSave: false });
            return sendSuccess(res, 200, 'Seller application rejected. Account reverted to standard user.', { seller });
        }

    } catch (error) {
        next(error);
    }
};

/**
 * Get all system orders (Master view)
 * Method: GET /api/admin/orders
 * Access: Private (Admin only)
 */
const getAllSystemOrders = async (req, res, next) => {
    try {
        const orders = await Order.find()
            .populate('user', 'name email')
            .sort('-createdAt');

        sendSuccess(res, 200, 'All system orders retrieved', { count: orders.length, orders });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAdminStats,
    getPendingSellers,
    approveSeller,
    getAllSystemOrders
};
