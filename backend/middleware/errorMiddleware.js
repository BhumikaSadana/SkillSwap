const logger = require('../utils/logger');
const notFound = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Server error';

  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)[0].message;
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid id';
  } else if (err.code === 11000) {
    status = 400;
    message = 'Duplicate value, already exists';
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Invalid or expired token';
  } else if (err.name === 'MulterError') {
    status = 400;
  }

  if (status === 500) {
  logger.error(err.message, {
    stack: err.stack,
    path: req.originalUrl
  });
}
  res.status(status).json({ message });
};

module.exports = { notFound, errorHandler };