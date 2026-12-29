# LevelUp Gaming | CSC336 lab final

**Inamullah Gakhar · FA24-BCS-148 · Section A**  
**N = 48 · P = 11 products · Q = 6 units per product · T = Rs. 4,800**

The last two digits give 48. The remainder of 48 divided by 5 is 3, so P is 3 + 8, Q is 3 + 3 and T is 48 × 100. The calculations live in `config/limits.js`.

## Run locally

Use Node.js with npm and a running MongoDB server. MongoDB Compass is a client and needs a server to connect to. Open a terminal inside `final/`.

```sh
npm install
npm run setup
npm run seed
npm start
```

Open [the shop](http://localhost:3000). On later runs, just use `npm start`. After a change to server code or environment variables, stop Node with Ctrl+C and restart it.

- `npm run setup` copies the settings from `.env.example` into a new `.env` with a randomly generated session secret. It leaves an existing `.env` alone. Alternatively copy the example yourself and supply a private secret.
- `MONGO_URI` is required. The example uses `mongodb://127.0.0.1:27017/levelup_final_148`. For another MongoDB server, select a dedicated lab database in the URI before seeding.
- `SESSION_SECRET` is required to sign the session ID cookie. Keep this secret and the database URI in the ignored `.env` file.
- `PORT` defaults to 3000. If it changes, use the port printed by the server.
- **Seeding deletes and replaces every document in the selected products collection.** Run it only in the lab database. It creates new IDs, so any previous cart entries will be removed when the cart is opened.
- Cart data lives in the default server-side session memory store for this local lab. Restarting Node clears sessions. MongoDB products persist. The session cookie lasts one hour and uses HttpOnly and SameSite=Lax.

## Routes

| Method and path | Behaviour |
| --- | --- |
| `GET /` | Reads all products and renders the grid or the empty catalogue message. |
| `GET /search?q=mouse` | Matches all or part of a product name or category, ignoring case. A blank search returns home. No matches give a styled 404. |
| `GET /products/:id` | Shows a product or returns a styled product-specific 404. |
| `POST /cart/add/:id` | Validates the requested increase, saves the ID and quantity, then redirects back. |
| `GET /cart` | Loads all cart products with one $in query and calculates the order summary. |
| `POST /cart/update/:id` | Sets the new quantity or removes the item when it is zero or negative. |
| `POST /cart/remove/:id` | Removes the matching item and redirects to the cart. |
| `POST /cart/clear` | Empties the current cart and redirects to it. |
| Any unmatched URL | Returns the shared 404 view. The final error handler logs unexpected errors and renders a generic 500. |

## Live checks

1. In Compass open `levelup_final_148.products`. Change the numeric price of Pulse Core from 4500 to 4700, save, then refresh the shop. Restore 4500 before checking shipping.
2. One Pulse Core costs Rs. 4,500 plus Rs. 200 shipping. Two Pulse Lite mice cost exactly Rs. 4,800 and ship free.
3. Try adding five Pulse Core mice when two are already in the cart. The whole increase is rejected. The Striker 87 Mechanical Keyboard has a lower stock limit of three. The graphics card starts out of stock.
4. Visit `/products/abc`, `/products/ffffffffffffffffffffffff` and `/unknown-address`. Each returns 404. Check the terminal for the method, URL, status and elapsed time.
5. Remove a cart product in the lab database, then visit the cart. A single notice explains its removal. Reseed to restore the original catalogue.

## Search demonstration

Search for `mouse` in the header. Three cards match. Add a mouse from the results and the same search stays open. Search for `xyz123` to show the styled **Product not found** page and a 404 in the terminal. Browse products restores the full catalogue.

The shared form sends a GET request to `/search`. The router reads `req.query.q`, trims the text and compares lowercase strings with `includes`. For this small eleven-product catalogue it reads the products once and filters in JavaScript. EJS escapes the query when displaying it.

## Files changed inside final/

| Files | Change |
| --- | --- |
| `index.html`, `product.html` | Replaced by `views/index.ejs` and `views/product.ejs`. |
| `styles.css` | Moved to `public/styles.css` and extended for cart images and small screens. |
| `public/bootstrap.min.css` | Local copy of the same Bootstrap 5.3.3 stylesheet used in Assignment 2. |
| `public/images/mouse.jpg`, `public/images/keyboard.jpg`, `public/images/headset.jpg`, `public/images/wireless-mouse.jpg` | Local copies of the original product images. |
| `public/images/pc.jpg`, `public/images/gpu.jpg`, `public/images/controller.jpg`, `public/images/monitor.jpg` | Remaining original images. Three additional product variants reuse matching photographs. |
| `package.json`, `package-lock.json` | npm scripts, dependencies and locked versions. |
| `.gitignore`, `.env.example`, `setup.js` | Local configuration and exclusions. The generated `.env` is private. |
| `app.js` | Express, EJS, middleware, routes, error handling and startup. |
| `config/db.js`, `config/limits.js` | Connection and roll-number rules. |
| `models/Product.js`, `seed.js` | Product validation and repeatable lab data. |
| `routes/products.js`, `routes/cart.js` | Catalogue and cart requests. |
| `views/partials/header.ejs`, `views/partials/footer.ejs` | Shared navigation, messages, cart badge and contact details. |
| `views/cart.ejs`, `views/404.ejs`, `views/500.ejs` | Styled cart, missing pages and server errors. |
| `middleware/cartLocals.js`, `middleware/requestLogger.js` | Per-request view data and response timing. |
| `FA24-BCS-148-final.pdf` | Browser and MongoDB evidence followed by task-by-task source code. |

## AI disclosure

I used ChatGPT (OpenAI Codex) for implementation, explanations, testing, documentation and preparation of the submission PDF.
