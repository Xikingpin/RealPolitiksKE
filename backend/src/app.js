import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';
import { query } from './config/database.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', async (req, res, next) => {
    try {
      const result = await query('SELECT NOW() AS server_time;');
      res.json({
        success: true,
        data: {
          status: 'OK',
          database: 'connected',
          timestamp: new Date().toISOString(),
          database_time: result.rows[0].server_time,
          environment: process.env.NODE_ENV || 'development',
        },
      });
    } catch (error) {
      next(error);
    }
  });

  app.use('/api', routes);

  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: 'Route not found.',
        path: req.originalUrl,
      },
    });
  });

  app.use((error, req, res, next) => {
    console.error(error);
    const status = Number.isInteger(error.status) ? error.status : 500;
    const isProduction = process.env.NODE_ENV === 'production';

    res.status(status).json({
      success: false,
      error: {
        code: error.code || 'INTERNAL_SERVER_ERROR',
        message: status === 500 && isProduction
          ? 'Internal server error.'
          : error.message || 'Internal server error.',
        ...(status === 500 && !isProduction ? { details: error.detail } : {}),
      },
    });
  });
  return app;
}
