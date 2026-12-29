require("dotenv").config();
const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");
const cartRoutes = require("./routes/cart");
const path = require("path");
const connectDB = require("./config/db");
const productRoutes = require("./routes/products");

const requestLogger = require("./middleware/requestLogger");
const cartLocals = require("./middleware/cartLocals");

const app = express();
const port = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(requestLogger);
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false }));

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.startsWith("replace-")) {
  console.error("Set a private SESSION_SECRET in .env before starting the shop.");
  process.exit(1);
}

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 1000 }
}));
app.use(flash());

app.use(cartLocals);

app.locals.money = amount => amount.toLocaleString("en-PK", {
  minimumFractionDigits: 2, maximumFractionDigits: 2
});

app.use("/", productRoutes);
app.use("/cart", cartRoutes);

app.use((req, res) => {
  res.status(404).render("404", { title: "Page not found" });
});

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  res.status(500).render("500", { title: "Something went wrong" });
});

async function start() {
  try {
    await connectDB();
    app.listen(port, () => {
      console.log("LevelUp Gaming: http://localhost:" + port);
    });
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

start();
