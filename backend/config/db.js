const mongoose = require('mongoose');

const connectDB = async () => {
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URL;

    if (!mongoUri) {
        console.error('MongoDB config missing: set MONGO_URI or MONGODB_URL in your .env file.');
        process.exit(1);
    }

    try {
        const conn = await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 5000,
        });
        console.log(`MongoDB connected: ${conn.connection.host}`);
    } catch (error) {
        console.error('MongoDB connecting failed:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;