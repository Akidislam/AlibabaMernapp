// ============================================
// 📦 ORDER CONTROLLER
// ============================================

const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/apiResponse');

// ============================================
// 🧑‍💼 CUSTOMER (USER) ACTIONS
// ============================================

/**
 * Create new order (Convert Cart to Order)
 * Method: POST /api/orders
 * Access: Private
 */
const createOrder = async (req, res, next) => {
    try {
        const { shippingAddress, paymentMethod } = req.body;

        // 1. Get the user's cart
        const cart = await Cart.findOne({ user: req.user._id }).populate({
            path: 'items.product',
            select: 'name price images stock'
        });

        if (!cart || cart.items.length === 0) {
            return next(new AppError('Your cart is empty', 400));
        }

        // 2. Prepare order items from cart
        // We create a "Snapshot" of the product data at the time of purchase
        const orderItems = [];

        for (const item of cart.items) {
            // Very Important! Ensure the product still has enough stock!
            const productObj = await Product.findById(item.product._id);

            if (!productObj || productObj.stock < item.quantity) {
                return next(new AppError(`Sorry, product "${item.product.name}" is OUT OF STOCK. Please remove it from your cart.`, 400));
            }

            orderItems.push({
                product: item.product._id,
                seller: item.seller,
                name: item.product.name,
                quantity: item.quantity,
                price: item.product.price, // Use actual current price from product model for security!
                image: item.product.images[0]?.url || ''
            });

            // DECREASE THE STOCK!
            productObj.stock -= item.quantity;
            await productObj.save({ validateBeforeSave: false });
        }

        // 3. Calculate Financials
        // Security measure: NEVER trust the frontend to calculate the final price! Always calculate it on the server.
        const itemsPrice = orderItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
        const taxPrice = Number((0.10 * itemsPrice).toFixed(2)); // 10% Dummy Tax
        const shippingPrice = itemsPrice > 500 ? 0 : 50; // Free shipping if over $500, else $50
        const totalPrice = itemsPrice + taxPrice + shippingPrice;

        // 4. Create the Order in MongoDB!
        const order = await Order.create({
            user: req.user._id,
            orderItems,
            shippingAddress,
            paymentInfo: { paymentMethod },
            itemsPrice,
            taxPrice,
            shippingPrice,
            totalPrice
        });

        // 5. Clear the Cart! (Because they just bought everything inside it)
        await Cart.findOneAndDelete({ user: req.user._id });

        sendSuccess(res, 201, 'Order placed successfully', { order });
    } catch (error) {
        next(error);
    }
};

/**
 * Get logged in user's orders
 * Method: GET /api/orders/myorders
 * Access: Private
 */
const getMyOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
        sendSuccess(res, 200, 'Orders retrieved', { orders });
    } catch (error) {
        next(error);
    }
};

/**
 * Get order details by ID
 * Method: GET /api/orders/:id
 * Access: Private
 */
const getOrderById = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('user', 'name email')
            .populate('orderItems.seller', 'shopName name');

        if (!order) {
            return next(new AppError('Order not found', 404));
        }

        // Ensure the person asking to see the order is EITHER the person who bought it OR an Admin OR a Seller
        if (order.user._id.toString() !== req.user._id.toString() && req.user.role === 'user') {
            return next(new AppError('You are not authorized to view this order', 403));
        }

        sendSuccess(res, 200, 'Order found', { order });
    } catch (error) {
        next(error);
    }
};

// ============================================
// 👑 ADMIN / SELLER ACTIONS
// ============================================

/**
 * Update order tracking/delivery status
 * Method: PATCH /api/orders/:id/deliver
 * Access: Private (Admin, Seller)
 */
const updateOrderStatus = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return next(new AppError('Order not found', 404));
        }

        // Update status
        order.orderStatus = req.body.status; // 'Shipped', 'Delivered', etc.

        if (req.body.status === 'Delivered') {
            order.isDelivered = true;
            order.deliveredAt = Date.now();
        }

        await order.save();

        sendSuccess(res, 200, `Order marked as ${req.body.status}`, { order });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    getOrderById,
    updateOrderStatus
};
