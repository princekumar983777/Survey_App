import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import connectDB from './config/db.js';

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await connectDB();
  } catch (error) {
    console.error('Database connection failed during startup:', error.message);
  }

  if (process.env.VERCEL !== '1' && process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
      console.log(`Survey Platform API listening on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
    });
  }
};

start();

process.on('unhandledRejection', (err) => {
  console.error('Unhandled promise rejection:', err);
});
