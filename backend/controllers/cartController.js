// ============================================
// 🛒 CART CONTROLLER
// ============================================

const Cart = require('../models/Cart');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * Get user's cart
 * Method: GET /api/cart
 * Access: Private (Any logged in user)
 */
const getCart = async (req, res, next) => {
    try {
        let cart = await Cart.findOne({ user: req.user._id }).populate({
            path: 'items.product',
            select: 'name images price stock'
        });

        // If user has no cart yet, create an empty one!
        if (!cart) {
            cart = await Cart.create({ user: req.user._id, items: [] });
        }

        sendSuccess(res, 200, 'Cart retrieved successfully', { cart });
    } catch (error) {
        next(error);
    }
};

/**
 * Add or update an item in the cart
 * Method: POST /api/cart
 * Access: Private
 */
const addToCart = async (req, res, next) => {
    try {
        const { productId, quantity } = req.body;

        // 1. Verify the product exists and has enough stock
        const product = await Product.findById(productId);
        if (!product) return next(new AppError('Product not found', 404));

        if (product.stock < quantity) {
            return next(new AppError(`Only ${product.stock} items left in stock`, 400));
        }

        // 2. Find or create the user's cart
        let cart = await Cart.findOne({ user: req.user._id });
        if (!cart) {
            cart = new Cart({ user: req.user._id, items: [] });
        }

        // 3. Check if the product is already in the cart
        const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);

        if (itemIndex > -1) {
            // It's already in the cart! Just update the quantity
            let newQuantity = cart.items[itemIndex].quantity + quantity;

            // Make sure we don't exceed stock!
            if (newQuantity > product.stock) {
                newQuantity = product.stock;
            }

            cart.items[itemIndex].quantity = newQuantity;
        } else {
            // New item! Push it to the array
            cart.items.push({
                product: productId,
                seller: product.seller, // Save seller info
                quantity: quantity,
                price: product.price // Snapshot price at this moment
            });
        }

        // 4. Save (The pre-save hook will calculate totals implicitly!)
        await cart.save();

        // Re-populate product details before sending response
        await cart.populate({ path: 'items.product', select: 'name images price' });

        sendSuccess(res, 200, 'Item added to cart', { cart });
    } catch (error) {
        next(error);
    }
};

/**
 * Remove item from cart
 * Method: DELETE /api/cart/:itemId
 * Access: Private
 */
const removeFromCart = async (req, res, next) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id });
        if (!cart) return next(new AppError('Cart not found', 404));

        // Filter out the item to be removed
        cart.items = cart.items.filter(item => item.product.toString() !== req.params.itemId);

        await cart.save();

        await cart.populate({ path: 'items.product', select: 'name images price' });
        sendSuccess(res, 200, 'Item removed from cart', { cart });
    } catch (error) {
        next(error);
    }
};

/**
 * Clear the entire cart
 * Method: DELETE /api/cart
 * Access: Private
 */
const clearCart = async (req, res, next) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id });
        if (cart) {
            cart.items = [];
            await cart.save();
        }

        sendSuccess(res, 200, 'Cart cleared', { cart });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCart,
    addToCart,
    removeFromCart,
    clearCart
};
