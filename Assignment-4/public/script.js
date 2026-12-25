// Lecture 11: external script, const/let, functions and template literals.
const CART_KEY = "levelup-cart";
const TOKEN_KEY = "levelup-token";

function authToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

function currentUser() {
  try {
    return JSON.parse(sessionStorage.getItem("levelup-user") || "null");
  } catch (error) {
    return null;
  }
}

function logout() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem("levelup-user");
  location.href = "index.html";
}

function updateAccountLink() {
  const link = document.querySelector("#account-link");
  if (authToken()) {
    link.textContent = "Logout";
    link.href = "#";
    link.addEventListener("click", event => {
      if (!authToken()) return;
      event.preventDefault();
      logout();
    });
  }
}

// Escape strings before inserting database content into HTML templates.
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
}

async function requestJSON(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error || "Request failed.");
    error.status = response.status;
    throw error;
  }
  return data;
}

let products = [];
let placingOrder = false;
let cart = loadCart(); // The cart is an array of { id, quantity } objects.

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter(item =>
      item && Number.isInteger(item.id) &&
      Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99
    ) : [];
  } catch (error) {
    return [];
  }
}

function saveCart() {
  // Storage keeps the in-memory cart available across the separate pages.
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function price(amount) {
  return "Rs. " + amount.toLocaleString("en-PK");
}

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelector("#cart-count").textContent = count;
}

function showMessage(text) {
  const message = document.querySelector("#message");
  message.textContent = text;
  message.className = text ? "alert alert-info" : "";
}

// Lecture 12: find, map, filter and reduce.
function addToCart(id, quantity = 1) {
  const product = products.find(p => p.id === id);
  if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) return;
  const existing = cart.find(item => item.id === id);
  if (existing && existing.quantity + quantity > 99) {
    showMessage("Maximum quantity is 99 per product.");
    return;
  }
  if (existing) {
    cart = cart.map(item => item.id === id
      ? { ...item, quantity: item.quantity + quantity }
      : item);
  } else {
    cart.push({ id, quantity });
  }
  saveCart();
  showMessage(quantity + " × " + product.name + " added to your cart.");
}

function renderProducts() {
  const grid = document.querySelector("#products");
  // The markup is built only from the database catalog, with escaped text.
  grid.innerHTML = products.map(product => `
    <div class="col-6 col-md-4 col-lg-3">
      <article class="card h-100">
        <a href="product.html?id=${product.id}">
          <img class="card-img-top product-image" src="${escapeHTML(product.image)}"
               alt="${escapeHTML(product.alt)}">
        </a>
        <div class="card-body d-flex flex-column">
          <h2 class="h6">${escapeHTML(product.name)}</h2>
          <p class="fw-bold">${price(product.price)}</p>
          <button class="btn btn-outline-success mt-auto" type="button"
                  data-id="${product.id}">Add to Cart</button>
        </div>
      </article>
    </div>
  `).join("");

  // Lecture 13: event delegation for dynamically created buttons.
  grid.addEventListener("click", event => {
    const button = event.target.closest("button[data-id]");
    if (button) addToCart(Number(button.dataset.id));
  });
}

function renderProductDetail(product) {
  const detail = document.querySelector("#product-detail");
  const id = product.id;
  if (!product) {
    detail.textContent = "Product not found.";
    return;
  }
  document.title = product.name + " | LevelUp Gaming";
  detail.innerHTML = `
    <div class="col-12 col-md-6">
      <img class="img-fluid rounded product-detail-image"
           src="${escapeHTML(product.image)}" alt="${escapeHTML(product.alt)}">
    </div>
    <div class="col-12 col-md-6">
      <h1>${escapeHTML(product.name)}</h1>
      <p class="fs-4 fw-bold">${price(product.price)}</p>
      <p>${escapeHTML(product.description)}</p>
      <form id="quantity-form" class="d-flex flex-wrap align-items-center gap-3">
        <label for="quantity" class="form-label mb-0">Quantity</label>
        <input id="quantity" class="form-control quantity-input"
               type="number" value="1" min="1" max="99" step="1" required>
        <button class="btn btn-success" type="submit">Add to Cart</button>
      </form>
    </div>`;
  document.querySelector("#quantity-form").addEventListener("submit", event => {
    event.preventDefault();
    addToCart(id, Number(document.querySelector("#quantity").value));
  });
}

function renderCart() {
  const list = document.querySelector("#cart-items");
  // Join cart quantities to the product catalog, then remove missing products.
  const items = cart.map(item => ({
    product: products.find(p => p.id === item.id),
    quantity: item.quantity
  })).filter(item => item.product);

  list.innerHTML = items.length === 0 ? '<p>Your cart is empty.</p>' :
    items.map(({ product, quantity }) => `
      <article class="cart-item card p-3 mb-3">
        <div class="d-flex gap-3 align-items-start">
          <a href="product.html?id=${product.id}">
            <img class="cart-image rounded" src="${escapeHTML(product.image)}" alt="${escapeHTML(product.alt)}">
          </a>
          <div class="flex-grow-1">
            <h2 class="h6">${escapeHTML(product.name)}</h2>
            <p class="mb-2">${price(product.price)} each</p>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <button class="btn btn-outline-secondary btn-sm" type="button"
                      data-id="${product.id}" data-action="minus"
                      aria-label="Decrease quantity" ${quantity === 1 ? "disabled" : ""}>−</button>
              <span>Qty: ${quantity}</span>
              <button class="btn btn-outline-secondary btn-sm" type="button"
                      data-id="${product.id}" data-action="plus"
                      aria-label="Increase quantity" ${quantity === 99 ? "disabled" : ""}>+</button>
              <button class="btn btn-outline-danger btn-sm" type="button"
                      data-id="${product.id}" data-action="remove">Remove</button>
            </div>
            <p class="fw-bold mt-2 mb-0">${price(product.price * quantity)}</p>
          </div>
        </div>
      </article>
    `).join("");

  const total = items.reduce((sum, item) =>
    sum + item.product.price * item.quantity, 0);
  document.querySelector("#cart-total").textContent = price(total);
  document.querySelector("#place-order").disabled = placingOrder || items.length === 0;
}

function setupCart() {
  document.querySelector("#cart-items").addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button || placingOrder) return;
    const id = Number(button.dataset.id);
    if (button.dataset.action === "remove") {
      cart = cart.filter(item => item.id !== id);
    } else {
      const change = button.dataset.action === "plus" ? 1 : -1;
      cart = cart.map(item => item.id === id
        ? { ...item, quantity: Math.min(99, Math.max(1, item.quantity + change)) }
        : item);
    }
    saveCart();
    renderCart();
  });
  renderCart();
  setupCheckout();
}

// Lecture 14: regular expressions, JSON.parse and JSON.stringify.
function validateField(field) {
  const value = field.value.trim();
  let error = "";
  if (field.id === "name" && value.length < 2) {
    error = "Please enter your full name.";
  } else if (field.id === "email" &&
      !/^[\w.+-]+@[\w-]+(\.[\w-]+)*\.[a-zA-Z]{2,}$/.test(value)) {
    error = "Enter a valid email, e.g. student@example.com.";
  } else if (field.id === "phone" &&
      !/^(?:03\d{2}-?\d{7}|\+923\d{9})$/.test(value)) {
    error = "Enter a valid Pakistani mobile number, e.g. 0300-1234567.";
  } else if (field.id === "address" && !value) {
    error = "Please enter your delivery address.";
  }

  document.querySelector("#" + field.id + "-error").textContent = error;
  field.classList.toggle("is-invalid", Boolean(error));
  field.setAttribute("aria-invalid", Boolean(error));
  return !error;
}

function setupCheckout() {
  const account = document.querySelector("#checkout-account");
  const user = currentUser();
  if (authToken() && user) {
    account.textContent = "Signed in as " + user.name;
    document.querySelector("#name").value = user.name;
    document.querySelector("#email").value = user.email;
  } else {
    account.innerHTML = '<a href="login.html?next=cart">Log in</a> to place an order.';
  }
  const form = document.querySelector("#checkout-form");
  const fields = Array.from(form.querySelectorAll("input, textarea"));
  fields.forEach(field => {
    field.addEventListener("input", () => validateField(field));
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const message = document.querySelector("#order-message");
    const valid = fields.map(validateField).every(result => result);
    if (!valid || cart.length === 0 || placingOrder) return;
    const token = authToken();
    if (!token) {
      message.className = "alert alert-warning mt-3 mb-0";
      message.textContent = "Log in before placing your order. Your cart is saved.";
      return;
    }
    const button = document.querySelector("#place-order");
    placingOrder = true;
    button.disabled = true;
    message.className = "mt-3 mb-0";
    message.textContent = "Placing order...";
    const details = Object.fromEntries(new FormData(form));
    try {
      const order = await requestJSON("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ ...details, items: cart })
      });
      // Clear the cart only after the server confirms the stored order.
      cart = [];
      placingOrder = false;
      saveCart();
      renderCart();
      form.reset();
      message.className = "alert alert-success mt-3 mb-0";
      message.textContent = "Order placed! ID: " + order.orderId +
        " | Total: " + price(order.total);
    } catch (error) {
      if (error.status === 401) {
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem("levelup-user");
        document.querySelector("#account-link").textContent = "Login";
        document.querySelector("#account-link").href = "login.html";
        account.innerHTML = '<a href="login.html?next=cart">Log in again</a> to continue.';
      }
      message.className = "alert alert-danger mt-3 mb-0";
      message.textContent = error.message;
      placingOrder = false;
      button.disabled = false;
    }
  });
}

function setupAuthForm() {
  const form = document.querySelector("#auth-form");
  const message = document.querySelector("#auth-message");
  const action = form.dataset.action;
  if (new URLSearchParams(location.search).get("registered") === "1") {
    message.className = "alert alert-success";
    message.textContent = "Account created. Log in to continue.";
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    try {
      const details = Object.fromEntries(new FormData(form));
      const result = await requestJSON("/api/auth/" + action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(details)
      });
      if (action === "register") {
        location.href = "login.html?registered=1";
      } else {
        sessionStorage.setItem(TOKEN_KEY, result.token);
        sessionStorage.setItem("levelup-user", JSON.stringify(result.user));
        const next = new URLSearchParams(location.search).get("next");
        location.href = next === "cart" ? "cart.html" : "index.html";
      }
    } catch (error) {
      message.className = "alert alert-danger";
      message.textContent = error.message;
      button.disabled = false;
    }
  });
}

// Lecture 15: fetch the actual REST API, not a public JSON file.
async function init() {
  updateCartCount();
  updateAccountLink();
  if (document.querySelector("#auth-form")) {
    setupAuthForm();
    return;
  }
  try {
    if (document.querySelector("#product-detail")) {
      const id = new URLSearchParams(location.search).get("id") || "1";
      const product = await requestJSON("/api/products/" + encodeURIComponent(id));
      products = [product];
      renderProductDetail(product);
    } else {
      products = await requestJSON("/api/products");
      cart = cart.filter(item => products.some(p => p.id === item.id));
      saveCart();
      if (document.querySelector("#products")) renderProducts();
      if (document.querySelector("#cart-items")) setupCart();
      console.log("Loaded " + products.length + " products from the API.");
    }
  } catch (error) {
    showMessage(error.message + " Make sure the Express server is running.");
  }
}

init();
