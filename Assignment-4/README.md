# Assignment 4 - LevelUp Gaming

Same reference site as Assignment 2.

This continues Assignment 3 with a real Node.js / Express API and MongoDB
database accessed through Mongoose. The Bootstrap design and eight original
products are retained. No React is used.

## Installation (Windows, macOS or Linux)

1. Install Node.js (18 or newer) and MongoDB Community Server. Start MongoDB
   on your computer, or use your own MongoDB Atlas connection URI.
2. Open the assignment-4 folder in VS Code, then open a terminal:

   ```sh
   cd server
   npm install
   ```

3. Copy .env.example to .env in server/. Edit MONGO_URI if necessary.
   Generate a random secret using this command:

   ```sh
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   Paste the generated value after JWT_SECRET= in .env. Do not commit .env.
4. Insert the eight original catalog products into MongoDB:

   ```sh
   npm run seed
   ```

5. Start the backend:

   ```sh
   npm start
   ```

6. Open http://localhost:3000/ in your browser. Do not use Live Server for this
   assignment: Express serves both the frontend and API on the same origin.

## REST API

| Method | Endpoint | Result |
|---|---|---|
| GET | /api/products | 200: all products from MongoDB |
| GET | /api/products/:id | 200: one product; 400/404 on error |
| POST | /api/auth/register | 201: new account; 400/409 on error |
| POST | /api/auth/login | 200: signed JWT; 400/401 on error |
| POST | /api/orders | 201: stored order; requires Bearer JWT |

Registration expects name, email and password. Login expects email and password.
Orders accept name, email, phone, address, and items (an array of id and
quantity). The server computes totals using MongoDB product prices and uses
the verified token to identify the account.

## Database

The default MongoDB database is levelup_gaming and has products, users
and orders collections. The product seed is used once to populate the database
and is not served to the frontend. Passwords are bcrypt hashes (bcryptjs).
JWT access tokens expire after one hour and are stored in sessionStorage
for this local coursework. Logging out removes the browser token.
Production deployments would require HTTPS and stronger session controls,
including token revocation and rate limiting.

## Test

With MongoDB seeded and npm start running, open another terminal in server/
and run npm test. This executes real API requests, verifies the hashed password,
checks authentication and looks up the created order in MongoDB. It then removes
its own test account and order.

## Course concepts

- Lectures 16-19: Express HTTP routes, request bodies, status codes.
- Lecture 21: custom request logger and authentication middleware.
- Lectures 22-23: database connection, queries and Mongoose schemas.
- Lecture 25: REST endpoints, bcrypt hashing and JWT-protected orders.

The order is recorded in MongoDB; there is no real payment integration.
