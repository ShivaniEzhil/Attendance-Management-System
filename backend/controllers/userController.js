const pool = require("../db");
const bcrypt = require("bcryptjs");

// GET /api/users
const getUsers = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email, role FROM users ORDER BY id ASC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("getUsers error:", err.message);
    res.status(500).json({ error: "Failed to fetch users." });
  }
};

// POST /api/users
const createUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: "All fields are required." });
  }

  try {
    // Check duplicate email
    const existing = await pool.query(
      "SELECT id FROM users WHERE LOWER(email) = LOWER($1)",
      [email]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: `Email ${email} is already registered.` });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role",
      [name, email, hashedPassword, role]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("createUser error:", err.message);
    res.status(500).json({ error: "Failed to create user." });
  }
};

// PUT /api/users/:id
const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email, password, role } = req.body;

  try {
    // Prevent editing admin role or deleting the only admin
    const existing = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }

    let hashedPassword = existing.rows[0].password;
    // Only re-hash if a new password was provided
    if (password && password.trim() !== "") {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    const result = await pool.query(
      `UPDATE users
       SET name = $1, email = $2, password = $3, role = $4
       WHERE id = $5
       RETURNING id, name, email, role`,
      [name, email, hashedPassword, role, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("updateUser error:", err.message);
    res.status(500).json({ error: "Failed to update user." });
  }
};

// DELETE /api/users/:id
const deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    const existing = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }

    if (existing.rows[0].role === "admin") {
      return res.status(403).json({ error: "Admin accounts cannot be deleted." });
    }

    await pool.query("DELETE FROM users WHERE id = $1", [id]);
    res.json({ message: "User deleted successfully." });
  } catch (err) {
    console.error("deleteUser error:", err.message);
    res.status(500).json({ error: "Failed to delete user." });
  }
};

module.exports = { getUsers, createUser, updateUser, deleteUser };
