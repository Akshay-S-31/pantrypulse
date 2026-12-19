import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import mongoSanitize from 'express-mongo-sanitize';
import helmet from 'helmet';
import morgan from 'morgan';
import { isDBConnected } from './config/db.js';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import authRoutes from './routes/auth.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import pantryRoutes from './routes/pantry.routes.js';
import shoppingRoutes from './routes/shopping.routes.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());
app.use(mongoSanitize());
if (env.NODE_ENV === 'development') app.use(morgan('dev'));

app.get('/api/v1/health', (req, res) => {
  const connected = isDBConnected();
  res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'error',
    db: connected ? 'connected' : 'disconnected',
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/pantry', pantryRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/shopping', shoppingRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
