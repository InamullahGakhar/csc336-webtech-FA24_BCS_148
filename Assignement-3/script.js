// Lecture 11: external script, const/let, functions and template literals.
const CART_KEY = "levelup-cart";
let products = [];
let cart = loadCart(); // The cart is an array of { id, quantity } objects.

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter(item =>
      item && Number.isInteger(item.id) &&
      Number.isInteger(item.quantity) && item.quantity > 0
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
  if (!product || !Number.isInteger(quantity) || quantity < 1) return;
  const existing = cart.find(item => item.id === id);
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
  // The markup is built only from our own trusted products.json file.
  grid.innerHTML = products.map(product => `
    <div class="col-6 col-md-4 col-lg-3">
      <article class="card h-100">
        <a href="product.html?id=${product.id}">
          <img class="card-img-top product-image" src="${product.image}"
               alt="${product.alt}">
        </a>
        <div class="card-body d-flex flex-column">
          <h2 class="h6">${product.name}</h2>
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

function renderProductDetail() {
  const detail = document.querySelector("#product-detail");
  const id = Number(new URLSearchParams(location.search).get("id") || 1);
  const product = products.find(p => p.id === id);
  if (!product) {
    detail.textContent = "Product not found.";
    return;
  }
  document.title = product.name + " | LevelUp Gaming";
  detail.innerHTML = `
    <div class="col-12 col-md-6">
      <img class="img-fluid rounded product-detail-image"
           src="${product.image}" alt="${product.alt}">
    </div>
    <div class="col-12 col-md-6">
      <h1>${product.name}</h1>
      <p class="fs-4 fw-bold">${price(product.price)}</p>
      <p>${product.description}</p>
      <form id="quantity-form" class="d-flex flex-wrap align-items-center gap-3">
        <label for="quantity" class="form-label mb-0">Quantity</label>
        <input id="quantity" class="form-control quantity-input"
               type="number" value="1" min="1" step="1" required>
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
            <img class="cart-image rounded" src="${product.image}" alt="${product.alt}">
          </a>
          <div class="flex-grow-1">
            <h2 class="h6">${product.name}</h2>
            <p class="mb-2">${price(product.price)} each</p>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <button class="btn btn-outline-secondary btn-sm" type="button"
                      data-id="${product.id}" data-action="minus"
                      aria-label="Decrease quantity" ${quantity === 1 ? "disabled" : ""}>−</button>
              <span>Qty: ${quantity}</span>
              <button class="btn btn-outline-secondary btn-sm" type="button"
                      data-id="${product.id}" data-action="plus"
                      aria-label="Increase quantity">+</button>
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
  document.querySelector("#place-order").disabled = items.length === 0;
}

function setupCart() {
  document.querySelector("#cart-items").addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const id = Number(button.dataset.id);
    if (button.dataset.action === "remove") {
      cart = cart.filter(item => item.id !== id);
    } else {
      const change = button.dataset.action === "plus" ? 1 : -1;
      cart = cart.map(item => item.id === id
        ? { ...item, quantity: Math.max(1, item.quantity + change) }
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
  const form = document.querySelector("#checkout-form");
  const fields = Array.from(form.querySelectorAll("input, textarea"));
  fields.forEach(field => {
    field.addEventListener("input", () => validateField(field));
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const valid = fields.map(validateField).every(result => result);
    if (!valid || cart.length === 0) return;

    // This assignment is client-side only; no order is sent to a server.
    cart = [];
    saveCart();
    renderCart();
    form.reset();
    fields.forEach(field => {
      field.classList.remove("is-invalid");
      field.removeAttribute("aria-invalid");
    });
    const message = document.querySelector("#order-message");
    message.className = "alert alert-success mt-3 mb-0";
    message.textContent = "Checkout successful! Demo order completed.";
  });
}

// Lecture 15: async/await, Fetch API, checking response.ok and try/catch.
async function init() {
  updateCartCount();
  try {
    const response = await fetch("products.json");
    if (!response.ok) throw new Error("HTTP " + response.status);
    products = await response.json();
    cart = cart.filter(item => products.some(p => p.id === item.id));
    saveCart();

    if (document.querySelector("#products")) renderProducts();
    if (document.querySelector("#product-detail")) renderProductDetail();
    if (document.querySelector("#cart-items")) setupCart();

    console.log("Loaded " + products.length + " products successfully.");
  } catch (error) {
    showMessage("Unable to load products. Open the site using a local server.");
    console.error("Product loading failed:", error.message);
  }
}

init();
