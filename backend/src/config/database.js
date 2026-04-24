/**
 * Database configuration and connection
 */

import mongoose from 'mongoose';

let isConnected = false;

export const connectDatabase = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || mongoUri.trim() === '') {
    console.log('📦 No MongoDB URI provided - Running in MOCK DATA mode');
    isConnected = false;
    return false;
  }

  try {
    await mongoose.connect(mongoUri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    isConnected = true;
    console.log('✅ MongoDB connected successfully');

    mongoose.connection.on('error', err => {
      console.error('❌ MongoDB error:', err);
      isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB disconnected');
      isConnected = false;
    });

    return true;

  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('📦 Falling back to MOCK DATA mode');
    isConnected = false;
    return false;
  }
};

export const disconnectDatabase = async () => {
  if (isConnected) {
    try {
      await mongoose.disconnect();
      isConnected = false;
    } catch (error) {
      console.error('❌ Error disconnecting:', error.message);
    }
  }
};

export const isDatabaseConnected = () =>
  isConnected && mongoose.connection.readyState === 1;

export const getDatabaseStatus = () => ({
  connected: isConnected,
  readyState: mongoose.connection.readyState,
  host: mongoose.connection.host,
  name: mongoose.connection.name
});

// ⭐ IMPORTANT: default export must exist to allow mutation!
export default {
  connectDatabase,
  disconnectDatabase,
  isDatabaseConnected,
  getDatabaseStatus
};
