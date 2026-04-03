// ============================================
// 🚀 ALIBABA E-COMMERCE - MAIN SERVER FILE
// ============================================
// This is the ENTRY POINT of our application.
// Think of it as the "front door" of our backend.
// Everything starts here!
//
// What this file does:
// 1. Loads environment variables
// 2. Sets up Express with all middleware
// 3. Connects to MongoDB
// 4. Registers all API routes
// 5. Sets up error handling
// 6. Starts the server

// Load environment variables FIRST (before anything else uses them)
const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const http = require('http');

// Import our custom modules
const connectDB = require('./config/db');
const globalErrorHandler = require('./middleware/errorHandler');
const AppError = require('./utils/AppError');

// Import routes
const healthRoute = require('./routes/healthRoute');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const sellerRoutes = require('./routes/sellerRoutes');
const adminRoutes = require('./routes/adminRoutes');

// ============================================
// 🔧 CREATE EXPRESS APP
// ============================================
const app = express();

// Create HTTP server (needed for Socket.io later)
const server = http.createServer(app);

// ============================================
// 🛡️ SECURITY MIDDLEWARE
// ============================================

// Helmet: Sets various HTTP headers to secure the app
// Think of it as wearing a helmet to protect your head!
app.use(helmet());

// CORS: Controls which websites can access our API
// We allow our frontend (CLIENT_URL) to make requests
app.use(
    cors({
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        credentials: true, // Allow cookies to be sent
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    })
);

// Rate Limiting: Prevents abuse by limiting requests per IP
// Max 100 requests per 15 minutes per IP address
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: {
        success: false,
        message: 'Too many requests, please try again after 15 minutes.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api', limiter);

// ============================================
// 📦 BODY PARSING MIDDLEWARE
// ============================================

// Parse JSON request bodies (for API calls)
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded request bodies (for form submissions)
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Parse cookies from incoming requests
app.use(cookieParser());

// ============================================
// 📝 LOGGING MIDDLEWARE
// ============================================

// Morgan: Logs HTTP requests in development mode
// Example output: GET /api/health 200 2.345 ms
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// ============================================
// 🛣️ API ROUTES
// ============================================

// Health check route - to verify the server is running
app.use('/api/health', healthRoute);

// Future routes will be added here in upcoming steps:
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/seller', sellerRoutes);
app.use('/api/admin', adminRoutes);
// app.use('/api/reviews', reviewRoutes);
// app.use('/api/admin', adminRoutes);

// ============================================
// 🏠 ROOT ROUTE
// ============================================
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: '🛒 Welcome to Alibaba E-Commerce API!',
        version: '1.0.0',
        documentation: '/api/health',
    });
});

// ============================================
// ❌ HANDLE UNKNOWN ROUTES (404)
// ============================================
// If someone tries to access a route that doesn't exist
// Note: Express 5 removed app.all('*'), so we use a middleware instead
app.use((req, res, next) => {
    next(new AppError(`Cannot find ${req.originalUrl} on this server!`, 404));
});

// ============================================
// 🚨 GLOBAL ERROR HANDLER
// ============================================
// Must be the LAST middleware - catches all errors
app.use(globalErrorHandler);

// ============================================
// 🚀 START SERVER
// ============================================
const PORT = process.env.PORT || 5000;

/**
 * Start the server:
 * 1. Connect to MongoDB
 * 2. Start listening for requests
 */
const startServer = async () => {
    try {
        // Try to connect to MongoDB (non-blocking)
        connectDB().catch((err) => {
            console.warn(`⚠️  MongoDB not connected: ${err.message}`);
            console.warn('⚠️  Server running without database. Some features may not work.');
        });

        // Start the server
        server.listen(PORT, () => {
            console.log('');
            console.log('============================================');
            console.log(`🚀 Server running on port ${PORT}`);
            console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
            console.log(`📡 API URL: http://localhost:${PORT}/api`);
            console.log(`🏥 Health: http://localhost:${PORT}/api/health`);
            console.log('============================================');
            console.log('');
        });
    } catch (error) {
        console.error(`❌ Failed to start server: ${error.message}`);
        process.exit(1);
    }
};

// Handle unhandled promise rejections (safety net)
process.on('unhandledRejection', (err) => {
    console.error('💥 UNHANDLED REJECTION! Shutting down...');
    console.error(err.name, err.message);
    server.close(() => {
        process.exit(1);
    });
});

// Handle uncaught exceptions (another safety net)
process.on('uncaughtException', (err) => {
    console.error('💥 UNCAUGHT EXCEPTION! Shutting down...');
    console.error(err.name, err.message);
    process.exit(1);
});

// Start the server!
startServer();

module.exports = { app, server };
