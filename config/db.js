const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb+srv://chanutda:chanutda51147@cluster0.szb7p.mongodb.net/';
    console.log(`Connecting to MongoDB with URI: ${mongoURI}`);
    
    const conn = await mongoose.connect(mongoURI, {
      ssl: true, // Ensure SSL is enabled if required by your MongoDB server
    });
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;