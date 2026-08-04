import { config } from '../config/env.js';

export const errorHandler = (err, req, res, next) => {
  console.error(err);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  if (err.code === 'ECONNREFUSED' || (err.message && err.message.includes('ECONNREFUSED'))) {
    statusCode = 503;
    message = 'Database unavailable. Start MySQL or check DB configuration.';
  }

  res.status(statusCode).json({
    error: message,
    stack: config.env === 'development' ? err.stack : undefined,
  });
};
