const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let memoryServer;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce';

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err) {
    if (!process.env.MONGO_URI && err.message && err.message.includes('ECONNREFUSED')) {
      console.warn('Local MongoDB not available; falling back to in-memory database.');
      memoryServer = await MongoMemoryServer.create({ instance: { dbName: 'ecommerce' } });
      const memoryUri = memoryServer.getUri();
      await mongoose.connect(memoryUri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log('MongoDB in-memory server started.');
      return;
    }

    console.error('MongoDB connection error:', err.message);
    console.error('Make sure MongoDB is running and MONGO_URI in .env is correct.');
    process.exit(1);
  }
};

module.exports = connectDB;
