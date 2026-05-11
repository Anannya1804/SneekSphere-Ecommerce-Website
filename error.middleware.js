import env from '../config/env.js';

export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Log full error in development
  if (env.NODE_ENV !== 'production') {
    console.error(err.stack);
  }

  // Handle common PostgreSQL errors with user-friendly messages
  if (err.code === '23503') {
    // Foreign key violation
    return res.status(400).json({ success: false, message: 'Referenced resource does not exist' });
  }
  if (err.code === '22P02') {
    // Invalid UUID format
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }
  if (err.code === '23505') {
    // Unique violation
    return res.status(409).json({ success: false, message: 'Duplicate entry. Resource already exists.' });
  }

  // Don't leak internal error messages in production
  if (env.NODE_ENV === 'production' && statusCode === 500) {
    message = 'Internal Server Error';
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};
