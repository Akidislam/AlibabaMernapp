// ============================================
// 🛒 CART MODEL
// ============================================
// Handles a user's temporary shopping cart.
// By storing this in the DB, a user can add items on their phone 
// and checkout on their laptop without losing their cart!

const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.ObjectId,
        ref: 'Product',
        required: true
    },
    // We need to keep a reference to the seller so we know who to pay later!
    seller: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: [1, 'Quantity cannot be less than 1'],
        default: 1
    },
    price: {
        type: Number,
        required: true // We snapshot the price at the time they add to cart
    }
});

const cartSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true,
            unique: true // A user ONLY has ONE active cart at a time
        },
        items: [cartItemSchema],

        // Automatically calculated fields
        totalQuantity: {
            type: Number,
            default: 0
        },
        totalPrice: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

// Middleware to automatically calculate totals before saving the cart
cartSchema.pre('save', function (next) {
    this.totalQuantity = this.items.reduce((total, item) => total + item.quantity, 0);
    this.totalPrice = this.items.reduce((total, item) => total + (item.quantity * item.price), 0);
    next();
});

const Cart = mongoose.model('Cart', cartSchema);
module.exports = Cart;
