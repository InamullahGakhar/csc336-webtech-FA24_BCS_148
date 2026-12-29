// Create a local lab configuration once. Never replace an existing .env.
const fs = require("fs");
const crypto = require("crypto");

if (fs.existsSync(".env")) {
  console.log("Keeping your existing .env file.");
} else {
  const example = fs.readFileSync(".env.example", "utf8");
  const secret = crypto.randomBytes(32).toString("hex");
  const settings = example.replace("replace-with-your-own-long-random-value", secret);
  fs.writeFileSync(".env", settings, { flag: "wx", mode: 0o600 });
  console.log("Created .env for local MongoDB. Check MONGO_URI before seeding.");
}
