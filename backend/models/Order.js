// ============================================
// 📦 ORDER MODEL
// ============================================
// When a user checks out, the Cart is cleared and converted into an Order.

const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.ObjectId,
        ref: 'Product',
        required: true
    },
    seller: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    name: String, // We save a snapshot of the name in case the seller deletes the product later
    quantity: {
        type: Number,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    image: String
});

const orderSchema = new mongoose.Schema(
    {
        // The Customer
        user: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true
        },

        // The Items (Snapshot from Cart)
        orderItems: [orderItemSchema],

        // Shipping Info
        shippingAddress: {
            street: { type: String, required: true },
            city: { type: String, required: true },
            state: { type: String, required: true },
            zipCode: { type: String, required: true },
            country: { type: String, required: true },
            phone: { type: String, required: true }
        },

        // Financials
        itemsPrice: { type: Number, required: true, default: 0.0 },
        taxPrice: { type: Number, required: true, default: 0.0 },
        shippingPrice: { type: Number, required: true, default: 0.0 },
        totalPrice: { type: Number, required: true, default: 0.0 },

        // Tracking Payment
        paymentInfo: {
            id: { type: String }, // Stripe ID if paid
            status: { type: String, enum: ['Pending', 'Paid', 'Failed'], default: 'Pending' },
            paymentMethod: { type: String, enum: ['Card', 'Cash On Delivery'], required: true }
        },
        isPaid: { type: Boolean, default: false },
        paidAt: { type: Date },

        // Tracking Delivery
        orderStatus: {
            type: String,
            enum: ['Processing', 'Shipped', 'Out for delivery', 'Delivered', 'Cancelled'],
            default: 'Processing'
        },
        isDelivered: { type: Boolean, default: false },
        deliveredAt: { type: Date }
    },
    {
        timestamps: true
    }
);

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;
