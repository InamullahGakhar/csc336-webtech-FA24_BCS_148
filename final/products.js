const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const router = express.Router();

router.get("/", async (req, res) => {
  const products = await Product.find();
  res.render("index", { title: "LevelUp Gaming", products });
});

router.get("/products/:id", async (req, res) => {
  const id = req.params.id;
  const product = mongoose.isObjectIdOrHexString(id)
    ? await Product.findById(id)
    : null;

  if (!product) {
    return res.status(404).render("404", { title: "Product not found" });
  }
  res.render("product", { title: product.name + " | LevelUp Gaming", product });
});

router.get("/search", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 80) : "";
  if (!q) return res.redirect("/");

  const term = q.toLowerCase();
  const catalogue = await Product.find();
  const products = catalogue.filter(product =>
    product.name.toLowerCase().includes(term) ||
    product.category.toLowerCase().includes(term)
  );

  if (products.length === 0) {
    return res.status(404).render("404", { title: "Product not found", q });
  }
  res.render("index", { title: "Search | LevelUp Gaming", products, q });
});

module.exports = router;
