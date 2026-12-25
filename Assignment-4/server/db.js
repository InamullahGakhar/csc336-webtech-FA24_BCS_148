const mongoose = require("mongoose");
require("dotenv").config();

async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error("Set MONGO_URI in server/.env before starting.");
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB.");
}

module.exports = connectDB;
