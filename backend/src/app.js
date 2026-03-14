import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';

import { circuitBreaker } from './middleware/circuitBreaker.middleware.js';
import { generalRateLimiter } from './middleware/rateLimiter.middleware.js';
import { errorHandler, notFound } from './middleware/errorHandler.middleware.js';
import { ipRateLimiter } from './middleware/ipRateLimiter.middleware.js';

// Route imports
import authRoutes from './routes/auth.routes.js';
import tripRoutes from './routes/trip.routes.js';
import currencyRoutes from './routes/currency.routes.js';
import systemRoutes from './routes/system.routes.js';
import fileRoutes from './routes/file.routes.js';
import gatewayRoutes from './routes/gateway.routes.js';

/**
 * Express Application Factory
 *
 * Function 3.1: Middleware stack setup — helmet, cors, morgan, body parsing,
 *               cookie parsing, mongo sanitize, query params support, HTTP status codes
 */
const createApp = () => {
  const app = express();

  // ----- Security Middleware -----
  app.use(helmet()); // Set secure HTTP headers

  app.use(
    cors({
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true, // Allow cookies to be sent cross-origin
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // ----- Request Processing -----
  app.use(express.json({ limit: '10kb' }));         // Body parser - JSON
  app.use(express.urlencoded({ extended: true }));  // Body parser - URL-encoded (Query Params)
  app.use(cookieParser());                           // Parse HTTP-only cookies
  app.use(mongoSanitize());                          // Sanitize MongoDB operator injection
  app.use(xss());                                     // Sanitize XSS in request body/params

  // ----- Logging -----
  if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
  } else {
    app.use(morgan('combined'));
  }

  // ----- Rate Limiting & Circuit Breaker -----
  app.use('/api', generalRateLimiter); // Function 3.1: Rate limit general API
  app.use('/api', ipRateLimiter);      // Function 3.3: Custom IP rate limiter (ipTracker)
  app.use('/api', circuitBreaker);     // Function 3.3: Per-IP circuit breaker

  // ----- Routes -----
  app.use('/api/auth', authRoutes);
  app.use('/api/trips', tripRoutes);
  app.use('/api/currency', currencyRoutes);
  app.use('/api/system', systemRoutes);
  app.use('/api/files', fileRoutes);     // Function 3.4: File Vault Streamer
  app.use('/api/gateway', gatewayRoutes); // Function 3.5: API Gateway / Reverse Proxy

  // ----- 404 & Error Handling -----
  app.use(notFound);       // Must be after all routes
  app.use(errorHandler);   // Must be last middleware (Function 3.1)

  return app;
};

export default createApp;
