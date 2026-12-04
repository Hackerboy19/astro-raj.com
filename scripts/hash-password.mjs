// Creates a STAFF_ACCOUNTS entry for an admin user. The password itself is never stored.
// Usage: node scripts/hash-password.mjs <username> <manager|staff> "<Display Name>" "<password>"
import { randomBytes, scryptSync } from "node:crypto";

const [username, role, name, password] = process.argv.slice(2);
if (!username || !["manager", "staff"].includes(role) || !name || !password || password.length < 10) {
  console.error('Usage: node scripts/hash-password.mjs <username> <manager|staff> "<Display Name>" "<password of 10+ characters>"');
  process.exit(1);
}
if (/[:;]/.test(username + name)) {
  console.error("Username and name cannot contain ':' or ';'.");
  process.exit(1);
}
const salt = randomBytes(12).toString("base64url");
const hash = scryptSync(password, salt, 32).toString("base64url");
console.log(`${username.toLowerCase()}:${role}:${name}:scrypt$${salt}$${hash}`);
console.log("\nAdd this to STAFF_ACCOUNTS in Vercel. Separate several accounts with ';'.");
