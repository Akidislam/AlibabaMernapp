// ============================================
// ☁️ CLOUDINARY CONFIGURATION
// ============================================
// Cloudinary is a cloud service for storing and managing images.
// Instead of storing images on our server, we upload them to Cloudinary
// which gives us a URL we can use to display the image.

const cloudinary = require('cloudinary').v2;

/**
 * Configure Cloudinary with credentials from .env
 * You need to create a free account at cloudinary.com
 * to get these credentials.
 */
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

module.exports = cloudinary;
