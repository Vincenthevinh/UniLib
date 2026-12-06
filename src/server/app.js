import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import env from './config/env.js';
import { parseCorsOrigins, validateProductionConfig } from './config/security.js';
import { requireJsonBody, requireObjectBody } from './src/middlewares/requestBody.js';
import {
  requestId,
  errorHandler,
  notFound,
} from './src/middlewares/index.js';

import { checkDatabaseHealth } from './src/config/dbHealth.js';

// Module routes (PA2 V1 Skeleton modules)
import authRoutes from './src/modules/auth/auth.routes.js';
import usersRoutes from './src/modules/users/users.routes.js';
import booksRoutes from './src/modules/books/books.routes.js';
import copiesRoutes from './src/modules/copies/copies.routes.js';
import loansRoutes from './src/modules/loans/loans.routes.js';
import reservationsRoutes from './src/modules/reservations/reservations.routes.js';
import dashboardRoutes from './src/modules/dashboard/dashboard.routes.js';

// Integrated service routers (F02/F03/F06 feature contracts)
import { booksRouter } from './routes/books.js';
import { copiesRouter } from './routes/copies.js';
import { reservationsRouter } from './routes/reservations.js';

validateProductionConfig(env);
const allowedOrigins = parseCorsOrigins(env.CORS_ORIGIN);
export const app = express();

// Security middlewares
app.disable('x-powered-by');
app.use(helmet());
app.use(requestId);

app.use(
  cors({
    origin: allowedOrigins,
    exposedHeaders: ['X-Request-Id'],
    credentials: true,
    optionsSuccessStatus: 204,
  })
);

// Request parsing
app.use(requireJsonBody);
app.use(express.json({ limit: '50kb' }));
app.use(requireObjectBody);

// HTTP Logging (suppressed in test environment)
if (env.NODE_ENV !== 'test') {
  app.use(
    morgan(
      ':method :url :status :res[content-length] - :response-time ms [req-id: :res[x-request-id]]'
    )
  );
}

// Health check endpoint
app.get('/api/health', async (req, res, next) => {
  try {
    const dbStatus = await checkDatabaseHealth();

    res.status(200).json({
      status: 'ok',
      db: dbStatus,
    });
  } catch (err) {
    next(err);
  }
});

import { authenticate, authorize } from './src/middlewares/auth.js';
import { dashboardController } from './src/modules/dashboard/dashboard.controller.js';

// Primary feature API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/books', booksRouter);
app.use('/api/copies', copiesRouter);
app.use('/api/loans', loansRoutes);
app.use('/api/reservations', reservationsRouter);
app.get('/api/me/dashboard', authenticate, authorize('Reader'), dashboardController.getReader);
app.get('/api/librarian/overdue', authenticate, authorize('Librarian'), dashboardController.getOverdue);
app.use('/api/dashboard', dashboardRoutes);

// Versioned modular API routes (Skeleton & Extended)
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', usersRoutes);
app.use('/api/v1/books', booksRoutes);
app.use('/api/v1/copies', copiesRoutes);
app.use('/api/v1/loans', loansRoutes);
app.use('/api/v1/reservations', reservationsRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);

// Handle unknown endpoints
app.use(notFound);

// Centralized error handling
app.use(errorHandler);

export default app;
