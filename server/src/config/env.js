import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  env: process.env.NODE_ENV || 'development',
  db: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'medicore_erp',
    port: parseInt(process.env.DB_PORT || '3306', 10),
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'supersecretkey_medicore_2026',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },
};
