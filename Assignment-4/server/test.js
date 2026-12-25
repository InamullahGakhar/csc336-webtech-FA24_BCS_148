// Integration tests. Run against a seeded development database and server.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const connectDB = require("./db");
const { User, Order } = require("./models");
const base = process.env.TEST_BASE || "http://localhost:3000";

async function call(path, method = "GET", body, token) {
  const response = await fetch(base + path, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { "Authorization": "Bearer " + token } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  return { status: response.status, data: await response.json() };
}

test("Catalog, registration, authentication and stored orders", async () => {
  const catalog = await call("/api/products");
  assert.equal(catalog.status, 200);
  assert.equal(catalog.data.length, 8);
  console.log("GET products: 200; 8 products");
  const detail = await call("/api/products/1");
  assert.equal(detail.status, 200);
  assert.equal(detail.data.price, 4500);
  assert.equal((await call("/api/products/999")).status, 404);
  assert.equal((await call("/api/products/abc")).status, 400);
  console.log("GET detail: 200; missing 404; invalid ID 400");

  const email = "test-" + Date.now() + "@example.com";
  const credentials = { name: "Test Customer", email, password: "TestPassword123!" };
  const orderBody = {
    name: credentials.name, email, phone: "0300-1234567",
    address: "Test address, Lahore",
    items: [{ id: 1, quantity: 2 }, { id: 2, quantity: 1 }],
    total: 1 // Deliberately false client total must be ignored.
  };
  let userId;
  await connectDB();
  try {
    assert.equal((await call("/api/auth/register", "POST", {
      name: "A", email: "invalid", password: "123"
    })).status, 400);
    const registration = await call("/api/auth/register", "POST", credentials);
    assert.equal(registration.status, 201);
    userId = registration.data.user.id;
    assert.equal(registration.data.user.passwordHash, undefined);
    assert.equal((await call("/api/auth/register", "POST", credentials)).status, 409);
    const user = await User.findById(userId).select("+passwordHash");
    assert.ok(user.passwordHash.startsWith("$2"));
    assert.notEqual(user.passwordHash, credentials.password);
    console.log("Registration: 201; invalid 400; duplicate 409; bcrypt hash verified");

    assert.equal((await call("/api/auth/login", "POST", {
      email, password: "wrongPassword"
    })).status, 401);
    const login = await call("/api/auth/login", "POST", { email, password: credentials.password });
    assert.equal(login.status, 200);
    assert.ok(login.data.token);
    console.log("Login: 200; wrong password 401; JWT issued");

    assert.equal((await call("/api/orders", "POST", orderBody)).status, 401);
    assert.equal((await call("/api/orders", "POST", orderBody, "invalid")).status, 401);
    assert.equal((await call("/api/orders", "POST", {
      ...orderBody, items: [{ id: 1, quantity: 0 }]
    }, login.data.token)).status, 400);
    assert.equal((await call("/api/orders", "POST", {
      ...orderBody, items: [{ id: 999, quantity: 1 }]
    }, login.data.token)).status, 404);

    const order = await call("/api/orders", "POST", orderBody, login.data.token);
    assert.equal(order.status, 201);
    assert.equal(order.data.total, 21900);
    const saved = await Order.findById(order.data.orderId);
    assert.equal(String(saved.user), userId);
    assert.equal(saved.total, 21900);
    assert.equal(saved.items.length, 2);
    console.log("Orders: unauthorized 401; invalid 400; missing product 404; created 201");
    console.log("MongoDB order verified; authenticated user and database prices used.");
  } finally {
    // Clean up the test account and associated test orders.
    if (userId) {
      await Order.deleteMany({ user: userId });
      await User.deleteOne({ _id: userId });
    }
    await mongoose.disconnect();
  }
});
