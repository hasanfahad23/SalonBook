import dotenv from 'dotenv';
dotenv.config();

export const ENV = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/salonbook',
  JWT_SECRET: process.env.JWT_SECRET || 'salonbook_jwt_super_secret_key_default_32_chars',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:3000',
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || '',
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || '',
  IMGBB_API_KEY: process.env.IMGBB_API_KEY || '',
  ADMIN_NAME: process.env.ADMIN_NAME || 'Salon Administrator',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@salonbook.com',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'Admin@123'
};
