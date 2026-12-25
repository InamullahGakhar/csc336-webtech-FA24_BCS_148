const express = require("express");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const connectDB = require("./db");
const { Product, User, Order } = require("./models");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const SECRET = process.env.JWT_SECRET;
const emailPattern = /^[\w.+-]+@[\w-]+(\.[\w-]+)*\.[a-zA-Z]{2,}$/;
const phonePattern = /^(?:03\d{2}-?\d{7}|\+923\d{9})$/;
const productFields = "id name price image alt description -_id";

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validPassword(password) {
  return typeof password === "string" && password.length >= 8 &&
    Buffer.byteLength(password, "utf8") <= 72;
}

// Lecture 21: custom application-level middleware.
function logger(req, res, next) {
  const start = Date.now();
  res.on("finish", () => {
    console.log(req.method, req.path, res.statusCode, Date.now() - start + "ms");
  });
  next();
}

app.use(logger);
app.use(express.json({ limit: "100kb" }));

// Lecture 25: issue and verify a signed, time-limited JWT.
function issueToken(user) {
  return jwt.sign({ sub: user._id.toString() }, SECRET,
    { expiresIn: "1h", issuer: "levelup-gaming", algorithm: "HS256" });
}

async function requireAuth(req, res, next) {
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Please log in first." });
  }
  let decoded;
  try {
    decoded = jwt.verify(auth.slice(7), SECRET,
      { issuer: "levelup-gaming", algorithms: ["HS256"] });
  } catch (error) {
    return res.status(401).json({ error: "Invalid or expired token. Log in again." });
  }
  req.user = await User.findById(decoded.sub);
  if (!req.user) return res.status(401).json({ error: "Account not found." });
  next();
}

// Lecture 22: actual database queries (not reading the seed JSON).
app.get("/api/products", async (req, res) => {
  const products = await Product.find().select(productFields).sort({ id: 1 });
  res.status(200).json(products);
});

app.get("/api/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: "Invalid product ID." });
  }
  const product = await Product.findOne({ id }).select(productFields);
  if (!product) return res.status(404).json({ error: "Product not found." });
  res.status(200).json(product);
});

app.post("/api/auth/register", async (req, res) => {
  const name = clean(req.body?.name);
  const email = clean(req.body?.email).toLowerCase();
  const password = req.body?.password;
  if (name.length < 2 || name.length > 100 ||
      !emailPattern.test(email) || email.length > 254 || !validPassword(password)) {
    return res.status(400).json({
      error: "Enter a name, valid email and password (at least 8 characters, max 72 bytes)."
    });
  }

  if (await User.findOne({ email })) {
    return res.status(409).json({ error: "This email is already registered." });
  }
  // Hash the password with bcrypt before inserting the account.
  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const user = await User.create({ name, email, passwordHash });
    res.status(201).json({
      message: "Account created. You can now log in.",
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "This email is already registered." });
    }
    throw error;
  }
});

app.post("/api/auth/login", async (req, res) => {
  const email = clean(req.body?.email).toLowerCase();
  const password = req.body?.password;
  if (!emailPattern.test(email) || typeof password !== "string") {
    return res.status(400).json({ error: "Enter a valid email and password." });
  }
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !await bcrypt.compare(password, user.passwordHash)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }
  res.status(200).json({
    token: issueToken(user),
    user: { id: user._id, name: user.name, email: user.email }
  });
});

// Protected order route: the account comes from the verified token.
app.post("/api/orders", requireAuth, async (req, res) => {
  const name = clean(req.body?.name);
  const email = clean(req.body?.email).toLowerCase();
  const phone = clean(req.body?.phone);
  const address = clean(req.body?.address);
  const items = req.body?.items;

  if (name.length < 2 || name.length > 100 || !emailPattern.test(email) ||
      email.length > 254 || !phonePattern.test(phone) ||
      !address || address.length > 500 || !Array.isArray(items) ||
      items.length === 0 || items.length > 100) {
    return res.status(400).json({ error: "Enter valid delivery details and cart items." });
  }
  // Accept only product IDs and quantities, never a client-provided price.
  if (items.some(item => !item || !Number.isSafeInteger(item.id) ||
      item.id < 1 || !Number.isInteger(item.quantity) ||
      item.quantity < 1 || item.quantity > 99)) {
    return res.status(400).json({ error: "Each quantity must be between 1 and 99." });
  }
  const ids = items.map(item => item.id);
  if (new Set(ids).size !== ids.length) {
    return res.status(400).json({ error: "Duplicate product IDs are not allowed." });
  }
  const catalog = await Product.find({ id: { $in: ids } });
  if (catalog.length !== ids.length) {
    return res.status(404).json({ error: "A product in your cart was not found." });
  }

  const orderItems = items.map(item => {
    const product = catalog.find(p => p.id === item.id);
    return {
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      subtotal: product.price * item.quantity
    };
  });
  const total = orderItems.reduce((sum, item) => sum + item.subtotal, 0);
  const order = await Order.create({
    user: req.user._id, name, email, phone, address, items: orderItems, total
  });
  res.status(201).json({
    message: "Order placed successfully.",
    orderId: order._id,
    total
  });
});

// Serve the Assignment 3 frontend from the same origin as the API.
app.use("/api", (req, res) => {
  res.status(404).json({ error: "API route not found." });
});
app.use(express.static(path.join(__dirname, "../public")));
app.use((req, res) => {
  res.status(404).send("Page not found.");
});

app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON request." });
  }
  if (error.status === 413) {
    return res.status(413).json({ error: "Request is too large." });
  }
  console.error(error.message);
  res.status(500).json({ error: "Server error. Please try again." });
});

async function start() {
  if (!SECRET || SECRET.length < 32 || SECRET.startsWith("REPLACE_")) {
    throw new Error("Set a random JWT_SECRET of at least 32 characters in .env.");
  }
  await connectDB();
  await Promise.all([Product.init(), User.init(), Order.init()]);
  app.listen(PORT, () => console.log("LevelUp Gaming: http://localhost:" + PORT));
}
start().catch(error => {
  console.error("Startup failed:", error.message);
  process.exit(1);
});
