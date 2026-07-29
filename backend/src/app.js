import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';

import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import surveyRoutes from './routes/surveyRoutes.js';
import responseRoutes from './routes/responseRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(helmet());

let dbPromise = null;
const ensureDBConnected = () => {
  if (!dbPromise) {
    dbPromise = connectDB().catch((err) => {
      console.error('MongoDB initialization failed:', err.message);
      throw err;
    });
  }
  return dbPromise;
};

app.use(async (req, res, next) => {
  try {
    await ensureDBConnected();
    next();
  } catch (error) {
    next(error);
  }
});

const defaultOrigins = ['http://localhost:5173', 'https://surveyfrontend-nu.vercel.app'];
const allowedOrigins = (process.env.CLIENT_ORIGIN || defaultOrigins.join(','))
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)
  .map((origin) => origin.replace(/\/$/, ''));

const isAllowedOrigin = (origin) => {
  if (!origin) return true;

  const normalizedOrigin = origin.replace(/\/$/, '');
  const isExplicitlyAllowed = allowedOrigins.includes(normalizedOrigin);
  const isLocalhost = /^(http:\/\/localhost|http:\/\/127\.0\.0\.1)(:\d+)?$/i.test(normalizedOrigin);
  const isVercelDomain = /^https:\/\/([a-z0-9-]+\.)*vercel\.app$/i.test(normalizedOrigin);

  return isExplicitlyAllowed || isLocalhost || isVercelDomain;
};

const corsOptions = {
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

app.get('/api/health', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    message: isConnected ? 'API is healthy' : 'API is running but MongoDB is not connected',
    mongoState: mongoose.connection.readyState,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/surveys', surveyRoutes);
app.use('/api/responses', responseRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
