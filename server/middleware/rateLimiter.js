const rateLimit = require('express-rate-limit');

const createRateLimiter = (windowMs = 15 * 60 * 1000, max = 100, message = 'Too many requests, please try again later.') => {
  return rateLimit({
    windowMs,
    max,
    message: {
      success: false,
      message,
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

const authLimiter = createRateLimiter(
  15 * 60 * 1000,
  5,
  'Too many login attempts, please try again after 15 minutes.'
);

const apiLimiter = createRateLimiter(
  15 * 60 * 1000,
  100,
  'Too many API requests, please try again later.'
);

const orderLimiter = createRateLimiter(
  60 * 60 * 1000,
  50,
  'Too many orders created, please try again later.'
);

module.exports = { createRateLimiter, authLimiter, apiLimiter, orderLimiter };
