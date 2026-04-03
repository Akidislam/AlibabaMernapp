// ============================================
// 📦 DATABASE CONFIGURATION
// ============================================
// This file handles connecting to MongoDB using Mongoose.
// Mongoose is an ODM (Object Data Modeling) library for MongoDB.
// Think of it as a translator between your Node.js code and MongoDB.

const mongoose = require('mongoose');

/**
 * Connects to MongoDB database
 * - Uses the connection string from .env file
 * - Logs success or failure messages
 * - Exits the process if connection fails (can't run without DB!)
 */
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        console.log(`📦 Database Name: ${conn.connection.name}`);
    } catch (error) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        // Exit process with failure code (1 = failure, 0 = success)
        process.exit(1);
    }
};

// Listen for connection events (helpful for debugging)
mongoose.connection.on('disconnected', () => {
    console.log('⚠️  MongoDB Disconnected');
});

mongoose.connection.on('error', (err) => {
    console.error(`❌ MongoDB Error: ${err.message}`);
});

module.exports = connectDB;
