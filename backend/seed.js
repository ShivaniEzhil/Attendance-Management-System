/**
 * seed.js
 * Run once to create tables and insert default admin + employee accounts.
 * Usage: node seed.js
 */
const pool = require("./db");
const bcrypt = require("bcryptjs");

async function seed() {
  const client = await pool.connect();

  try {
    console.log("📦 Running database seed...\n");

    // ── Create Tables ──────────────────────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'employee'
      );
    `);
    console.log("✅ Table 'users' ready.");

    await client.query(`
      CREATE TABLE IF NOT EXISTS attendance (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        attendance_date DATE NOT NULL,
        check_in TIME,
        check_out TIME
      );
    `);
    console.log("✅ Table 'attendance' ready.");

    // ── Seed Default Users ─────────────────────────────────────────────────────
    const adminPassword   = await bcrypt.hash("admin123", 10);
    const employeePassword = await bcrypt.hash("employee123", 10);

    // Admin
    const adminExists = await client.query(
      "SELECT id FROM users WHERE email = $1",
      ["admin@gmail.com"]
    );
    if (adminExists.rows.length === 0) {
      await client.query(
        "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)",
        ["System Admin", "admin@gmail.com", adminPassword, "admin"]
      );
      console.log("✅ Default admin created  → admin@gmail.com / admin123");
    } else {
      console.log("ℹ️  Admin already exists  → skipping.");
    }

    // Default Employee
    const empExists = await client.query(
      "SELECT id FROM users WHERE email = $1",
      ["employee@gmail.com"]
    );
    if (empExists.rows.length === 0) {
      await client.query(
        "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)",
        ["Jane Doe (Staff)", "employee@gmail.com", employeePassword, "employee"]
      );
      console.log("✅ Default employee created → employee@gmail.com / employee123");
    } else {
      console.log("ℹ️  Employee already exists → skipping.");
    }

    console.log("\n🎉 Seed complete. You can now start the server: node server.js");
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
  } finally {
    client.release();
    process.exit(0);
  }
}

seed();
