import app from './app.js';
import { connectDB } from './config/db.js';
import { ENV } from './config/env.js';
import { seedInitialData } from './utils/seedData.js';

const startServer = async () => {
  try {
    // Connect to MongoDB Atlas
    await connectDB();

    // Seed initial admin and services
    await seedInitialData();

    // Start Express server
    const server = app.listen(ENV.PORT, () => {
      console.log(`===============================================`);
      console.log(` 💈 SalonBook Server running in ${ENV.NODE_ENV} mode`);
      console.log(` 🌐 Listening on port: http://localhost:${ENV.PORT}`);
      console.log(` 🚀 Health check: http://localhost:${ENV.PORT}/api/health`);
      console.log(`===============================================`);
    });

    // Graceful shutdown handling
    process.on('SIGTERM', () => {
      console.log('SIGTERM received. Shutting down gracefully...');
      server.close(() => {
        console.log('Server process terminated.');
      });
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
