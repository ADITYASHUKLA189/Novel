import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import User from './models/userModel.js';

dotenv.config();

const app = express();

// Debug middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  console.log('Body:', req.body);
  next();
});

app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.send('NovelNook API is running...');
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ message: 'API is working' });
});

// Initialize database collection
app.get('/api/init-db', async (req, res) => {
  try {
    console.log('Testing native MongoDB connection...');
    
    const db = mongoose.connection.db;
    if (!db) {
      return res.status(500).json({ message: 'Database not initialized' });
    }
    
    // Try to list collections using native driver
    const collections = await db.listCollections().toArray();
    console.log('Collections:', collections.map(c => c.name));
    
    res.json({ 
      message: 'Database test successful',
      collections: collections.map(c => c.name)
    });
  } catch (error) {
    console.error('Init error:', error.message);
    res.status(500).json({ message: error.message });
  }
});

// Database test endpoint - using native driver
app.get('/api/db-test', async (req, res) => {
  try {
    const client = mongoose.connection.getClient();
    const db = client.db('novelbook');
    
    // Try to insert a test document
    const result = await db.collection('test').insertOne({ 
      test: true, 
      timestamp: new Date() 
    });
    
    res.json({ 
      message: 'Database write successful',
      insertedId: result.insertedId
    });
  } catch (error) {
    console.error('DB test error:', error.message);
    res.status(500).json({ message: error.message });
  }
});

// Auth routes
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;

// Connect to DB and start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});