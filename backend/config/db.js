const mongoose = require('mongoose');

let isDbConnected = false;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/eventra', {
      serverSelectionTimeoutMS: 5000 // Faster timeout for quick fallback
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    isDbConnected = true;
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    isDbConnected = false;
    
    // DISABLE BUFFERING: This stops Mongoose from waiting 10s on every operation!
    // This allows our fallback logic to kick in instantly.
    mongoose.set('bufferCommands', false);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.error('👉 TIP: Ensure your current IP address is whitelisted in your MongoDB Atlas Dashboard.');
    }
    console.warn('⚠️ Server will continue running in [RESILIENCE MODE] (Local JSON Ledger active).');
  }
};

const getDbStatus = () => isDbConnected;

module.exports = { connectDB, getDbStatus };
