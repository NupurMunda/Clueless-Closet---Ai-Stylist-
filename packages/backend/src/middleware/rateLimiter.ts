import rateLimit from 'express-rate-limit';

// Strict rate limiter for forgot password endpoint
// 3 requests per 15 minutes to prevent abuse
export const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3, // Limit each IP to 3 requests per windowMs
  message: {
    error: 'Too many password reset requests from this IP, please try again later.',
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  // Store in memory (for production, consider using Redis)
  handler: (req, res) => {
    res.status(429).json({
      error: 'Too many password reset requests. Please try again in 15 minutes.',
    });
  },
});

// General auth rate limiter for other authentication endpoints
// 10 requests per 15 minutes
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: 'Too many requests. Please try again in 15 minutes.',
    });
  },
});
