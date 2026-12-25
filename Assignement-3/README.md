# Assignment 3 - LevelUp Gaming

Same reference site as Assignment 2.

This is the interactive extension of the static LevelUp Gaming store. Its design and eight products are carried forward from Assignment 2. All interaction uses plain JavaScript (ES6+).

## Run

Open the assignment-3 folder in VS Code and use the Live Server extension on index.html, or open a terminal in this folder and run:

```sh
python -m http.server 8000
```

Open http://localhost:8000/ in your browser. Do not double-click the HTML file: Fetch needs the files to be served over HTTP. The Bootstrap stylesheet and Assignment 2 product photos are included locally for reliable rendering.

## Features

- Products are loaded from products.json using fetch and async/await.
- Product cards and details render dynamically. Each detail page has a product ID in its URL.
- The cart is an in-memory array, backed by localStorage to keep it between pages and reloads. The header counts individual units.
- The cart page allows adding/subtracting quantities, removing items, and viewing the calculated total.
- Checkout validates name, email, Pakistani mobile phone number and address. Invalid values block submission. A successful checkout is only a demo; no payment or backend request is made.

## Course concepts

- Lecture 11: const/let, functions, template literals, spread syntax, defer.
- Lecture 12: map for rendering/updating, filter for removal, reduce for totals, find for lookups.
- Lecture 13: selectors, DOM updates, addEventListener, event delegation, preventDefault.
- Lecture 14: regular expressions, JSON.parse and JSON.stringify.
- Lecture 15: fetch, async/await, response.ok, try/catch.

## Files

- index.html: homepage and catalog
- product.html: dynamic detail page
- cart.html: cart and checkout
- styles.css: custom stylesheet
- script.js: cart, validation and data loading
- products.json: catalog data
- assets/: Bootstrap 5.3.3 CSS and the same Unsplash photos used in Assignment 2
- Completion PDF: task requirements, running screenshots and source code.
