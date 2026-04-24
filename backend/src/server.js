/**
 * Server Entry Point
 * Starts the Express server and connects to database
 */

import dotenv from 'dotenv';
import app from './app.js';
import { connectDatabase, disconnectDatabase, isDatabaseConnected } from './config/database.js';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

/**
 * Start the server
 */
const startServer = async () => {
  try {
    // Attempt to connect to database
    const dbConnected = await connectDatabase();
    
    if (dbConnected) {
      console.log('💾 Using MongoDB for data persistence');
    } else {
      console.log('📦 Using in-memory mock data');
      console.log('💡 To use MongoDB, set MONGODB_URI in your .env file');
    }

    // Start Express server
    const server = app.listen(PORT, () => {
      console.log('');
      console.log('╔═══════════════════════════════════════════════════╗');
      console.log('║                                                   ║');
      console.log('║             🚀 Xplore API Server                 ║');
      console.log('║                                                   ║');
      console.log('╚═══════════════════════════════════════════════════╝');
      console.log('');
      console.log(`📍 Environment: ${NODE_ENV}`);
      console.log(`🌐 Server running on: http://localhost:${PORT}`);
      console.log(`🔧 API Base URL: http://localhost:${PORT}/api`);
      console.log(`💚 Health Check: http://localhost:${PORT}/api/health`);
      console.log('');
      console.log('📚 Available Routes:');
      console.log('   GET    /api/health');
      console.log('   PUT    /api/account/:id');
      console.log('   DELETE /api/account/:id');
      console.log('   GET    /api/account/:id/story');
      console.log('   GET    /api/account/:id/story/:story-id');
      console.log('   GET    /api/account/:id/story/:story-id/panel');
      console.log('   GET    /api/account/:id/story/:story-id/panel/:panel-id');
      console.log('   POST   /api/account/:id/story/:story-id/riddle');
      console.log('   PUT    /api/account/:id/story/:story-id/riddle/:riddle-id');
      console.log('   POST   /api/account/:id/story/:story-id/riddle/:riddle-id/answer');
      console.log('   GET    /api/account/:id/story/:story-id/riddle/:riddle-id/hint/:hint-id');
      console.log('   GET    /api/account/:id/riddle');
      console.log('   GET    /api/account/:id/answer');
      console.log('   GET    /api/account/:id/answer/:answer-id');
      console.log('   POST   /api/account/:id/invitation');
      console.log('   PUT    /api/account/:id/invitation/:invitation-id');
      console.log('   PUT    /api/answer/:answer-id');
      console.log('');
      console.log('✨ Server is ready to accept requests!');
      console.log('');
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal) => {
      console.log(`\n⚠️  ${signal} received, shutting down gracefully...`);
      
      server.close(async () => {
        console.log('✅ HTTP server closed');
        
        if (isDatabaseConnected()) {
          await disconnectDatabase();
        }
        
        console.log('👋 Server shutdown complete');
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        console.error('⚠️  Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      console.error('❌ Uncaught Exception:', error);
      gracefulShutdown('UNCAUGHT_EXCEPTION');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
      gracefulShutdown('UNHANDLED_REJECTION');
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();
