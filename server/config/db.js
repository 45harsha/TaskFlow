const mongoose = require('mongoose');

/**
 * Connect to MongoDB using the configured MONGO_URI.
 * Supports local MongoDB instances as well as remote URIs.
 */
const connectDB = async (uri = process.env.MONGO_URI) => {
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

module.exports = connectDB;
