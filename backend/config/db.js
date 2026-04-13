const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/eventra');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    if (error.message.includes('ECONNREFUSED')) {
      console.error('👉 TIP: Ensure your current IP address is whitelisted in your MongoDB Atlas Dashboard.');
    }
    // Maintain zero-config fallback for demo resilience
    console.warn('⚠️ Server will continue running in Offline Mode (Mock Data only).');
  }
};

module.exports = connectDB;
