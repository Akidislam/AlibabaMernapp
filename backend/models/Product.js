// ============================================
// 📦 PRODUCT MODEL
// ============================================
// This defines how a Product document looks in MongoDB.

const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true,
            maxlength: [200, 'Product name cannot exceed 200 characters'],
        },

        description: {
            type: String,
            required: [true, 'Product description is required'],
            minlength: [10, 'Description must be at least 10 characters'],
        },

        price: {
            type: Number,
            required: [true, 'Product price is required'],
            min: [0, 'Price cannot be negative'],
        },

        discountPrice: {
            type: Number,
            validate: {
                // Custom validator: Discount price must be LOWER than regular price
                validator: function (val) {
                    return val < this.price;
                },
                message: 'Discount price ({VALUE}) must be lower than regular price',
            },
        },

        category: {
            type: String,
            required: [true, 'Category is required'],
            enum: {
                values: ['Electronics', 'Clothing', 'Home', 'Beauty', 'Sports', 'Toys', 'Other'],
                message: 'Please select a valid category',
            },
        },

        stock: {
            type: Number,
            required: [true, 'Stock quantity is required'],
            min: [0, 'Stock cannot be negative'],
            default: 1, // Minimum 1 item to sell by default
        },

        // We store images as an array of objects (Cloudinary ID + URL)
        images: [
            {
                public_id: {
                    type: String,
                    required: true,
                },
                url: {
                    type: String,
                    required: true,
                },
            },
        ],

        // Links to the User who created this product (the Seller)
        seller: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: [true, 'Product must belong to a seller'],
        },

        // Average rating calculated from reviews
        ratingsAverage: {
            type: Number,
            default: 0,
            min: [0, 'Rating must be above 0'],
            max: [5, 'Rating must be below 5.0'],
            set: (val) => Math.round(val * 10) / 10, // Round to 1 decimal place (e.g. 4.666 -> 4.7)
        },

        // Total number of reviews
        ratingsQuantity: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

// ============================================
// 🔍 DATABASE INDEXES
// ============================================
// Indexes make searching the database MUCH faster.
// Without indexes, MongoDB has to scan every single document (slow).

// Index for searching by price or ratings
productSchema.index({ price: 1, ratingsAverage: -1 });

// Text index for the search bar (allows searching across name and description)
productSchema.index({ name: 'text', description: 'text' });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
