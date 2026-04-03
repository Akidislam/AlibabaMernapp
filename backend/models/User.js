// ============================================
// 👤 USER MODEL
// ============================================
// This defines the "shape" of a User document in MongoDB.
// Think of a Model as a blueprint for creating user records.
//
// Each user has:
// - name, email, password (basics)
// - role (user, seller, admin)
// - phone, avatar, address (profile info)
// - email verification (OTP system)
// - account status (active, banned)
// - refresh token (for JWT token rotation)

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
    {
        // ---- Basic Info ----
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            minlength: [2, 'Name must be at least 2 characters'],
            maxlength: [50, 'Name cannot exceed 50 characters'],
        },

        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true, // No two users can have the same email
            trim: true,
            lowercase: true,
            match: [
                /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                'Please provide a valid email address',
            ],
        },

        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false, // Don't include password in queries by default
        },

        // ---- Role System ----
        // 'user' = regular customer, 'seller' = vendor, 'admin' = administrator
        role: {
            type: String,
            enum: ['user', 'seller', 'admin'],
            default: 'user',
        },

        // ---- Profile Info ----
        phone: {
            type: String,
            trim: true,
        },

        avatar: {
            public_id: String, // Cloudinary image ID (for deletion)
            url: {
                type: String,
                default: 'https://res.cloudinary.com/demo/image/upload/v1/sample_avatar.png',
            },
        },

        address: {
            street: { type: String, trim: true },
            city: { type: String, trim: true },
            state: { type: String, trim: true },
            zipCode: { type: String, trim: true },
            country: { type: String, trim: true },
        },

        // ---- Email Verification ----
        isEmailVerified: {
            type: Boolean,
            default: false,
        },

        emailVerificationOTP: {
            type: String,
            select: false, // Hide OTP from queries
        },

        emailVerificationExpiry: {
            type: Date,
            select: false,
        },

        // ---- Password Reset ----
        passwordResetOTP: {
            type: String,
            select: false,
        },

        passwordResetExpiry: {
            type: Date,
            select: false,
        },

        // ---- Seller-specific fields ----
        shopName: {
            type: String,
            trim: true,
        },

        shopDescription: {
            type: String,
            trim: true,
        },

        isSellerApproved: {
            type: Boolean,
            default: false, // Admin must approve sellers
        },

        // ---- Account Status ----
        isActive: {
            type: Boolean,
            default: true, // false = banned
        },

        // ---- JWT Refresh Token ----
        // Stored in DB so we can invalidate it (for logout, security)
        refreshToken: {
            type: String,
            select: false, // Never send to client in queries
        },

        // ---- Wishlist ----
        wishlist: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product', // References the Product model
            },
        ],
    },
    {
        // Automatically add createdAt and updatedAt fields
        timestamps: true,
    }
);

// ============================================
// 🔒 PASSWORD HASHING (Pre-save Hook)
// ============================================
// Before saving a user, if the password was changed,
// hash it using bcrypt so we never store plain text passwords.
//
// bcrypt adds "salt" (random data) to the password before hashing,
// making it extremely difficult to crack even if the database is compromised.

userSchema.pre('save', async function (next) {
    // Only hash the password if it was modified (or is new)
    if (!this.isModified('password')) return next();

    // Hash the password with a "salt round" of 12
    // Higher salt rounds = more secure but slower
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);

    next();
});

// ============================================
// 🔑 INSTANCE METHODS
// ============================================
// These methods are available on individual user documents.

/**
 * Compare a plain text password with the hashed password in DB
 * @param {string} candidatePassword - The password user typed in
 * @returns {boolean} - true if passwords match
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

/**
 * Remove sensitive fields when converting to JSON
 * This runs automatically when we send user data as a response
 */
userSchema.methods.toJSON = function () {
    const user = this.toObject();
    delete user.password;
    delete user.refreshToken;
    delete user.emailVerificationOTP;
    delete user.emailVerificationExpiry;
    delete user.passwordResetOTP;
    delete user.passwordResetExpiry;
    delete user.__v;
    return user;
};

// Create and export the User model
const User = mongoose.model('User', userSchema);

module.exports = User;
