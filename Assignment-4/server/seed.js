const mongoose = require("mongoose");
const connectDB = require("./db");
const { Product } = require("./models");
const products = require("./seed-products.json");

async function seed() {
  try {
    await connectDB();
    await Product.init();
    // Insert only missing products. Running twice will not create duplicates.
    for (const product of products) {
      await Product.updateOne(
        { id: product.id },
        { $setOnInsert: product },
        { upsert: true, runValidators: true }
      );
    }
    console.log("Catalog ready: " + await Product.countDocuments() + " products.");
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
