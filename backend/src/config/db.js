import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error('MONGO_URI is not defined in environment variables.');
    process.exit(1);
  }

  try {
    mongoose.set('strictQuery', true);
    // Log the MONGO_URI in a masked form to help debug auth issues without revealing the password.
    try {
      const masked = uri.replace(/:\/\/([^:]+):([^@]+)@/, '://$1:***@');
      console.log('Using MONGO_URI:', masked);
    } catch (e) {
      console.log('Using MONGO_URI: [could not mask]');
    }

    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
