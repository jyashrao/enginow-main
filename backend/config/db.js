const mongoose = require('mongoose');

/**
 * Mongoose Connection Wrapper
 * Uses the MONGO_URI from your .env file
 */
const connectDB = async () => {
    try {
        // Fallback to local MongoDB if no URI is provided in .env
        const dbURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/enginow';
        const conn = await mongoose.connect(dbURI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
