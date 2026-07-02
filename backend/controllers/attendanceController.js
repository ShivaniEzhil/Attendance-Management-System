const pool = require("../db");

// GET /api/attendance
// Admin → all records. Employee → own records only (requires ?userId=<id>)
const getAttendance = async (req, res) => {
  const { userId, role } = req.query;

  try {
    let result;
    if (role === "admin") {
      result = await pool.query(
        "SELECT * FROM attendance ORDER BY id DESC"
      );
    } else {
      if (!userId) {
        return res.status(400).json({ error: "userId is required for employee." });
      }
      result = await pool.query(
        "SELECT * FROM attendance WHERE user_id = $1 ORDER BY id DESC",
        [userId]
      );
    }
    res.json(result.rows);
  } catch (err) {
    console.error("getAttendance error:", err.message);
    res.status(500).json({ error: "Failed to fetch attendance." });
  }
};

// POST /api/attendance/checkin
const checkIn = async (req, res) => {
  const { userId, name } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "userId is required." });
  }

  try {
    // Block if there is any open shift (check_out = '-') for this user
    const openShift = await pool.query(
      "SELECT * FROM attendance WHERE user_id = $1 AND check_out = '-'",
      [userId]
    );

    if (openShift.rows.length > 0) {
      const open = openShift.rows[0];
      return res.status(409).json({
        error: `You have an open shift from ${open.date}. Please check out first.`,
      });
    }

    const today = new Date().toLocaleDateString("en-US");

    // Block if they already completed a shift today
    const todayCompleted = await pool.query(
      "SELECT * FROM attendance WHERE user_id = $1 AND date = $2 AND check_out != '-'",
      [userId, today]
    );

    if (todayCompleted.rows.length > 0) {
      return res.status(409).json({
        error: "You have already completed a shift today.",
      });
    }

    const checkInTime = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    const result = await pool.query(
      `INSERT INTO attendance (user_id, name, date, check_in, check_out)
       VALUES ($1, $2, $3, $4, '-')
       RETURNING *`,
      [userId, name, today, checkInTime]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("checkIn error:", err.message);
    res.status(500).json({ error: "Failed to check in." });
  }
};

// PUT /api/attendance/checkout
const checkOut = async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "userId is required." });
  }

  try {
    // Find the open shift for this user
    const openShift = await pool.query(
      "SELECT * FROM attendance WHERE user_id = $1 AND check_out = '-'",
      [userId]
    );

    if (openShift.rows.length === 0) {
      return res.status(404).json({
        error: "No active open shift found to check out from.",
      });
    }

    const checkOutTime = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const checkOutDate = new Date().toLocaleDateString("en-US");

    const result = await pool.query(
      `UPDATE attendance
       SET check_out = $1, check_out_date = $2
       WHERE user_id = $3 AND check_out = '-'
       RETURNING *`,
      [checkOutTime, checkOutDate, userId]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("checkOut error:", err.message);
    res.status(500).json({ error: "Failed to check out." });
  }
};

module.exports = { getAttendance, checkIn, checkOut };
