// ============================================
// 🛍️ PRODUCT CONTROLLER
// ============================================

const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/apiResponse');

// ============================================
// 🌍 PUBLIC ACTIONS
// ============================================

/**
 * Get all products (with Search, Filter, Pagination)
 * Method: GET /api/products
 * Access: Public
 */
const getAllProducts = async (req, res, next) => {
    try {
        // 1. Build the query obj
        const queryObj = { ...req.query };

        // Remove fields that are for pagination/sorting, NOT database filtering
        const excludedFields = ['page', 'sort', 'limit', 'fields', 'keyword'];
        excludedFields.forEach((el) => delete queryObj[el]);

        // 2. Advanced Filtering (gt, gte, lt, lte)
        // Example: ?price[lte]=1000 converts to { price: { $lte: 1000 } }
        let queryStr = JSON.stringify(queryObj);
        queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);
        let dbQuery = JSON.parse(queryStr);

        // 3. Search Bar Keyword (Text Search)
        if (req.query.keyword) {
            dbQuery = {
                ...dbQuery,
                $text: { $search: req.query.keyword }
            };
        }

        let finalQuery = Product.find(dbQuery);

        // 4. Sorting (e.g., ?sort=price,-ratingsAverage)
        if (req.query.sort) {
            const sortBy = req.query.sort.split(',').join(' ');
            finalQuery = finalQuery.sort(sortBy);
        } else {
            finalQuery = finalQuery.sort('-createdAt'); // Default sort: newest
        }

        // 5. Pagination
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const skip = (page - 1) * limit;

        finalQuery = finalQuery.skip(skip).limit(limit);

        // Also attach the seller's name to the output using `populate`
        finalQuery = finalQuery.populate('seller', 'name shopName');

        // Execute the final crafted query
        const products = await finalQuery;
        const total = await Product.countDocuments(dbQuery);

        sendSuccess(res, 200, 'Products retrieved successfully', {
            count: products.length,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            products
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get a single product by ID
 * Method: GET /api/products/:id
 * Access: Public
 */
const getProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id).populate('seller', 'name shopName avatar');

        if (!product) {
            return next(new AppError('No product found with that ID', 404));
        }

        sendSuccess(res, 200, 'Product found', { product });
    } catch (error) {
        next(error);
    }
};

// ============================================
// 🏬 SELLER / ADMIN ACTIONS
// ============================================

/**
 * Create a new product
 * Method: POST /api/products
 * Access: Private (Seller, Admin)
 */
const createProduct = async (req, res, next) => {
    try {
        // 1. Force the seller ID to be the currently logged-in user
        // This prevents a seller from maliciously setting seller="someone_else_id"
        req.body.seller = req.user._id;

        // TODO: We will add Image Upload functionality later.
        // For now, we'll use a dummy placeholder if no image is provided.
        if (!req.body.images || req.body.images.length === 0) {
            req.body.images = [{
                public_id: 'dummy_id',
                url: 'https://res.cloudinary.com/demo/image/upload/v1/sample_box.png'
            }];
        }

        const newProduct = await Product.create(req.body);

        sendSuccess(res, 201, 'Product created successfully', { product: newProduct });
    } catch (error) {
        next(error);
    }
};

/**
 * Update an existing product
 * Method: PATCH /api/products/:id
 * Access: Private (Seller to their own, Admin)
 */
const updateProduct = async (req, res, next) => {
    try {
        let product = await Product.findById(req.params.id);

        if (!product) {
            return next(new AppError('No product found with that ID', 404));
        }

        // SECURITY CHECK:
        // Ensure the person trying to update the product is EITHER:
        // 1. The seller who owns this product   OR   2. An Admin
        if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return next(new AppError('You are not authorized to update this product', 403));
        }

        // Do not allow people to just send "seller: some_other_id" in the update body
        if (req.body.seller) delete req.body.seller;

        product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true, // Return new document
            runValidators: true // Enforce schema rules
        });

        sendSuccess(res, 200, 'Product updated successfully', { product });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a product
 * Method: DELETE /api/products/:id
 * Access: Private (Seller to their own, Admin)
 */
const deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return next(new AppError('No product found with that ID', 404));
        }

        // SECURITY CHECK 
        if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return next(new AppError('You are not authorized to delete this product', 403));
        }

        // TODO: Delete product images from Cloudinary here as well to save space!

        await product.deleteOne();

        sendSuccess(res, 200, 'Product deleted successfully', null);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct
};
