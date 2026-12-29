const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { Q, T } = require("../config/limits");
const router = express.Router();

function readQuantity(value) {
  if (typeof value !== "string" || !/^-?\d+$/.test(value)) return NaN;
  const qty = Number(value);
  return Number.isSafeInteger(qty) ? qty : NaN;
}

function getProduct(id) {
  if (!mongoose.isObjectIdOrHexString(id)) return null;
  return Product.findById(id);
}

function limitError(product, quantity) {
  if (!product) return "Product not found.";
  if (product.stock <= 0) return product.name + " is out of stock.";
  const limit = Math.min(Q, product.stock);
  if (quantity > limit) return "Limit for " + product.name + ": " + limit + " per cart.";
  return null;
}

router.post("/add/:id", async (req, res) => {
  const id = req.params.id;
  const back = req.body?.from === "product" && mongoose.isObjectIdOrHexString(id)
    ? "/products/" + id : searchReturn(req.body?.q);
  const qty = readQuantity(req.body?.qty ?? "1");
  if (!Number.isSafeInteger(qty) || qty < 1) {
    req.flash("error", "Enter a positive whole number.");
    return res.redirect(back);
  }

  const product = await getProduct(id);
  const cart = req.session.cart || [];
  const item = cart.find(row => row.productId === id.toLowerCase());
  const proposed = (item ? item.qty : 0) + qty;
  const error = limitError(product, proposed);
  if (error) {
    req.flash("error", error);
    return res.redirect(back);
  }

  if (item) item.qty = proposed;
  else cart.push({ productId: product.id, qty });
  req.session.cart = cart;
  req.flash("success", product.name + " added to cart");
  res.redirect(back);
});

router.get("/", async (req, res) => {
  const cart = req.session.cart || [];
  const ids = cart.map(item => item.productId);
  const products = await Product.find({ _id: { $in: ids } });

  const items = cart.map(item => {
    const product = products.find(p => p.id === item.productId);
    if (!product) return null;
    const lineTotal = Math.round(product.price * 100) * item.qty / 100;
    return { product, qty: item.qty, lineTotal };
  }).filter(item => item !== null);

  if (items.length !== cart.length) {
    req.session.cart = items.map(item => ({ productId: item.product.id, qty: item.qty }));
    res.locals.cartCount = items.reduce((total, item) => total + item.qty, 0);
    req.flash("error", "A product was deleted from the shop and removed from your cart.");
    // This request renders immediately, so read the new notice here.
    res.locals.flash.error.push(...req.flash("error"));
  }

  const subtotal = items.reduce((sum, item) => sum + Math.round(item.lineTotal * 100), 0) / 100;
  const shipping = items.length === 0 || subtotal >= T ? 0 : 200;
  const grandTotal = subtotal + shipping;
  const remaining = Math.max(0, T - subtotal);

  res.render("cart", {
    title: "Your cart | LevelUp Gaming", items, subtotal, shipping, grandTotal, remaining
  });
});

function removeItem(req, id) {
  const cart = req.session.cart || [];
  req.session.cart = cart.filter(item => item.productId !== id);
}

router.post("/update/:id", async (req, res) => {
  const id = req.params.id.toLowerCase();
  const qty = readQuantity(req.body?.qty);
  const item = (req.session.cart || []).find(row => row.productId === id);

  if (!item) {
    req.flash("error", "This item is not in your cart.");
  } else if (!Number.isSafeInteger(qty)) {
    req.flash("error", "Enter a whole number.");
  } else if (qty <= 0) {
    removeItem(req, id);
    req.flash("success", "Item removed from cart.");
  } else {
    const product = await getProduct(id);
    const error = limitError(product, qty);
    if (error) {
      req.flash("error", error);
    } else {
      item.qty = qty;
      req.flash("success", "Quantity updated.");
    }
  }
  res.redirect("/cart");
});

router.post("/remove/:id", (req, res) => {
  removeItem(req, req.params.id.toLowerCase());
  req.flash("success", "Item removed from cart.");
  res.redirect("/cart");
});

router.post("/clear", (req, res) => {
  req.session.cart = [];
  req.flash("success", "Cart cleared.");
  res.redirect("/cart");
});

function searchReturn(q) {
  if (typeof q !== "string" || !q.trim()) return "/";
  return "/search?q=" + encodeURIComponent(q.trim().slice(0, 80));
}

module.exports = router;
