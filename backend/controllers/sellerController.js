// ============================================
// 🏪 SELLER CONTROLLER
// ============================================

const Product = require('../models/Product');
const Order = require('../models/Order');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * Get Seller Dashboard Statistics
 * Method: GET /api/seller/stats
 * Access: Private (Seller only)
 */
const getSellerStats = async (req, res, next) => {
    try {
        const sellerId = req.user._id;

        // 1. Get total products created by this seller
        const totalProducts = await Product.countDocuments({ seller: sellerId });

        // 2. Get all orders that contain at least one item from this seller
        const orders = await Order.find({ 'orderItems.seller': sellerId });

        // 3. Calculate total earnings and total items sold
        let totalEarnings = 0;
        let totalItemsSold = 0;
        let pendingOrders = 0;
        let deliveredOrders = 0;

        orders.forEach(order => {
            // Filter out ONLY the items that belong to THIS seller
            const myItems = order.orderItems.filter(
                item => item.seller.toString() === sellerId.toString()
            );

            // If the order has items from this seller, calculate financials
            if (myItems.length > 0) {
                // Only count earnings for orders that are paid
                if (order.isPaid) {
                    myItems.forEach(item => {
                        totalEarnings += (item.price * item.quantity);
                        totalItemsSold += item.quantity;
                    });
                }

                // Tally order status overall (using the order's master status)
                if (order.orderStatus === 'Pending' || order.orderStatus === 'Processing') {
                    pendingOrders++;
                } else if (order.orderStatus === 'Delivered') {
                    deliveredOrders++;
                }
            }
        });

        sendSuccess(res, 200, 'Seller statistics retrieved', {
            totalProducts,
            totalOrders: orders.length,
            totalEarnings,
            totalItemsSold,
            pendingOrders,
            deliveredOrders
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all orders containing this seller's products
 * Method: GET /api/seller/orders
 * Access: Private (Seller only)
 */
const getSellerOrders = async (req, res, next) => {
    try {
        const sellerId = req.user._id;

        // Advanced search: find orders where the "orderItems" array contains an object with seller=sellerId
        const orders = await Order.find({ 'orderItems.seller': sellerId })
            .populate('user', 'name email avatar')
            .sort('-createdAt'); // Newest first

        // We need to format the orders so the seller only sees THEIR items inside the order,
        // not other sellers' items if the customer bought from multiple shops at once!
        const formattedOrders = orders.map(order => {
            const myItems = order.orderItems.filter(
                item => item.seller.toString() === sellerId.toString()
            );

            // Calculate total value of MY items in this order
            const myTotal = myItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

            return {
                _id: order._id,
                user: order.user,
                items: myItems,
                myTotal,
                paymentStatus: order.paymentInfo.status,
                orderStatus: order.orderStatus,
                shippingAddress: order.shippingAddress,
                createdAt: order.createdAt
            };
        });

        sendSuccess(res, 200, 'Orders retrieved', { orders: formattedOrders });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all products belonging to this seller
 * Method: GET /api/seller/products
 * Access: Private (Seller only)
 */
const getSellerProducts = async (req, res, next) => {
    try {
        const sellerId = req.user._id;
        const products = await Product.find({ seller: sellerId }).sort('-createdAt');

        sendSuccess(res, 200, 'Products retrieved', { count: products.length, products });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getSellerStats,
    getSellerOrders,
    getSellerProducts
};
