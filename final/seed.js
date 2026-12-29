require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Product = require("./models/Product");
const { P } = require("./config/limits");

const products = [
  {
    name: "Pulse Core Wired Gaming Mouse", price: 4500, category: "Mice",
    image: "/images/mouse.jpg",
    description: "A comfortable wired mouse for everyday gaming. It has responsive controls and a simple design for a gaming setup."
  },
  {
    name: "Striker 87 Mechanical Keyboard", price: 12900, category: "Keyboards",
    image: "/images/keyboard.jpg", stock: 3,
    description: "An 87-key mechanical keyboard that leaves extra room for wide mouse movements."
  },
  {
    name: "Echo Surround Gaming Headset", price: 8750, category: "Headsets",
    image: "/images/headset.jpg", stock: 6,
    description: "Padded ear cups and a clear microphone keep team calls comfortable during long matches."
  },
  {
    name: "Vortex Pro Wireless Mouse", price: 18500, category: "Mice",
    image: "/images/wireless-mouse.jpg", stock: 5,
    description: "A rechargeable wireless mouse with adjustable sensitivity for precise aiming."
  },
  {
    name: "Starter Forge Gaming PC", price: 185000, category: "Computers",
    image: "/images/pc.jpg", stock: 2,
    description: "A desktop for 1080p gaming with 16 GB of memory and a 1 TB solid-state drive."
  },
  {
    name: "GeForce RTX 4070 Super 12GB", price: 219000, category: "Graphics cards",
    image: "/images/gpu.jpg", stock: 0,
    description: "A 12 GB graphics card for high-detail gaming and video editing at 1440p."
  },
  {
    name: "Arc Wireless Game Controller", price: 7200, category: "Controllers",
    image: "/images/controller.jpg", stock: 6,
    description: "A wireless controller with analogue triggers and textured grips for racing games."
  },
  {
    name: "Nova 27-inch QHD 165Hz Monitor", price: 96000, category: "Monitors",
    image: "/images/monitor.jpg", stock: 4,
    description: "A 27-inch QHD display with a 165 Hz refresh rate for smooth action."
  },
  {
    name: "Pulse Lite USB Mouse", price: 2400, category: "Mice",
    image: "/images/mouse.jpg", stock: 6,
    description: "A lightweight USB mouse with a braided lead for a first gaming setup."
  },
  {
    name: "Striker 87 Silent Keyboard", price: 14700, category: "Keyboards",
    image: "/images/keyboard.jpg", stock: 6,
    description: "The compact Striker layout with quieter switches for shared rooms."
  },
  {
    name: "Echo Stereo Headset", price: 3950, category: "Headsets",
    image: "/images/headset.jpg", stock: 6,
    description: "A wired stereo headset with an inline volume wheel and a 3.5 mm plug."
  }
];

async function seed() {
  if (products.length !== P) throw new Error("Expected " + P + " products.");
  await connectDB();
  // Replace only the products in the selected lab database.
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log("Seeded " + P + " products");
}

seed().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
