import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import mongoose from 'mongoose';

const app = express();
const PORT = process.env.PORT || 3000;

// MongoDB Connection
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/testDB';
    
    console.log('Attempting to connect to MongoDB...');
    await mongoose.connect(mongoUri);
    
    console.log('✅ MongoDB Connected Successfully!');
    console.log(`   Host: ${mongoose.connection.host}`);
    console.log(`   Database: ${mongoose.connection.name}`);
    
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

// Simple Test Schema
const TestSchema = new mongoose.Schema({
  name: String,
  createdAt: { type: Date, default: Date.now }
});

const TestModel = mongoose.model('Test', TestSchema);

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'MongoDB Test API', status: 'running' });
});

app.get('/test-connection', async (req, res) => {
  try {
    const testDoc = await TestModel.create({ name: 'Connection Test' });
    res.json({ 
      success: true, 
      message: 'Database write successful',
      data: testDoc 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Database write failed',
      error: error.message 
    });
  }
});

app.get('/test-read', async (req, res) => {
  try {
    const docs = await TestModel.find().limit(5);
    res.json({ 
      success: true, 
      count: docs.length,
      data: docs 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Database read failed',
      error: error.message 
    });
  }
});

// Start Server
const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`\nTest endpoints:`);
    console.log(`   GET  /           - Check API status`);
    console.log(`   GET  /test-connection - Test DB write`);
    console.log(`   GET  /test-read  - Test DB read\n`);
  });
};

start();
