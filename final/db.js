const mongoose = require("mongoose");

async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error("Missing MONGO_URI. Check your .env file.");
  }
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log("Connected to MongoDB");
  } catch (error) {
    throw new Error("MongoDB connection failed. Check MONGO_URI and the database service.");
  }
}

module.exports = connectDB;
