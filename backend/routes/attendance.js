const express = require("express");
const router = express.Router();
const {
  getAttendance,
  checkIn,
  checkOut,
} = require("../controllers/attendanceController");

// GET  /api/attendance?role=admin   OR   /api/attendance?userId=5&role=employee
router.get("/", getAttendance);

// POST /api/attendance/checkin
router.post("/checkin", checkIn);

// PUT  /api/attendance/checkout
router.put("/checkout", checkOut);

module.exports = router;
