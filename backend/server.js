import 'dotenv/config';
import createApp from './src/app.js';
import connectDB from './src/config/db.js';

const PORT = process.env.PORT || 4000;

/**
 * Function 3.4: I/O & Memory Efficiency
 * - Use async/await for non-blocking DB connection
 * - Handle unhandled promise rejections gracefully
 * - Handle SIGTERM for graceful shutdown in production
 */

const startServer = async () => {
  // Connect to MongoDB first
  await connectDB();

  const app = createApp();

  const server = app.listen(PORT, () => {
    console.log(`\n🚀 FairShare API running on port ${PORT}`);
    console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`);
    console.log(`   Health check: http://localhost:${PORT}/api/system/health\n`);
  });

  // Function 3.4: Graceful shutdown — release resources cleanly
  const gracefulShutdown = (signal) => {
    console.log(`\n[Server] ${signal} received. Shutting down gracefully...`);
    server.close(() => {
      console.log('[Server] HTTP server closed.');
      process.exit(0);
    });
    // Force shutdown after 10 seconds
    setTimeout(() => {
      console.error('[Server] Forced shutdown after timeout.');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  // Function 3.4: Handle unhandled promise rejections
  process.on('unhandledRejection', (err) => {
    console.error('[Server] Unhandled Promise Rejection:', err.name, err.message);
    gracefulShutdown('unhandledRejection');
  });

  // Handle uncaught exceptions
  process.on('uncaughtException', (err) => {
    console.error('[Server] Uncaught Exception:', err.name, err.message);
    process.exit(1);
  });
};

startServer();
