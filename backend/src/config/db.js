import mongoose from 'mongoose';

const defaultLocalMongoUri = 'mongodb+srv://princekumar9837771886_db_user:QmCcS1LiuI2TSnV5@surveydb.h3imts9.mongodb.net/?appName=SurveyDB';
const fallbackLocalUri = 'mongodb://localhost:27017/SurveyDB';

const mongoOptions = {
  serverSelectionTimeoutMS: 50000,
  socketTimeoutMS: 45000,
  maxPoolSize: 10,
  dbName: process.env.MONGO_DB_NAME || 'SurveyDB',
  retryWrites: true,
  retryReads: true,
};

const maskMongoUri = (uri) => {
  if (!uri) return '[not set]';
  try {
    return uri.replace(/:\/\/([^:]+):([^@]+)@/, '://$1:***@');
  } catch {
    return '[could not mask]';
  }
};

export const buildMongoConnectionCandidates = (primaryUri) => {
  const candidates = [];
  if (primaryUri) candidates.push(primaryUri);
  if (process.env.MONGO_URI_FALLBACK) candidates.push(process.env.MONGO_URI_FALLBACK);
  if (process.env.USE_LOCAL_MONGO === 'true') {
    candidates.push(fallbackLocalUri);
  }
  if (!primaryUri && process.env.NODE_ENV !== 'production') {
    candidates.push(defaultLocalMongoUri);
  }
  return [...new Set(candidates)];
};

export const connectDB = async () => {
  const primaryUri = process.env.MONGO_URI;
  const candidates = buildMongoConnectionCandidates(primaryUri);

  if (!candidates.length) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  mongoose.set('strictQuery', true);

  let lastError = null;

  for (const uri of candidates) {
    try {
      console.log('Using MONGO_URI:', maskMongoUri(uri));
      const conn = await mongoose.connect(uri, mongoOptions);
      console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
      return conn;
    } catch (error) {
      lastError = error;
      console.error(`MongoDB connection attempt failed for ${maskMongoUri(uri)}: ${error.message}`);

      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
    }
  }

  console.error(`MongoDB connection error: ${lastError?.message || 'unknown error'}`);
  if (lastError?.code === 'ENOTFOUND' || lastError?.code === 'ECONNREFUSED') {
    console.error('Verify your MONGO_URI, DNS/network access, or use a local MongoDB URI for development.');
  }

  throw lastError || new Error('Failed to connect to MongoDB.');
};

export default connectDB;