const mongoose = require("mongoose");
const { Schema } = mongoose;

// Lecture 23: schemas, models, validation and references.
const productSchema = new Schema({
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  image: { type: String, required: true },
  alt: { type: String, required: true },
  description: { type: String, required: true }
});

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false }
}, { timestamps: true });

const orderItemSchema = new Schema({
  productId: { type: Number, required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1, max: 99 },
  subtotal: { type: Number, required: true, min: 0 }
}, { _id: false });

const orderSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  items: { type: [orderItemSchema], required: true },
  total: { type: Number, required: true, min: 0 }
}, { timestamps: true });

module.exports = {
  Product: mongoose.model("Product", productSchema),
  User: mongoose.model("User", userSchema),
  Order: mongoose.model("Order", orderSchema)
};
