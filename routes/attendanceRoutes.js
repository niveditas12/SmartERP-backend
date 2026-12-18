const express = require("express");
const {
  markAttendance,
  getAttendance,
  deleteAttendance,
} = require("../controllers/attendanceController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * @swagger
 * /api/attendance:
 *   post:
 *     summary: Mark or update attendance
 *     tags: [Attendance]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [employee, date]
 *             properties:
 *               employee:
 *                 type: string
 *                 example: 6b222abf853272d6d96c1c82
 *               date:
 *                 type: string
 *                 example: "2026-12-17"
 *               status:
 *                 type: string
 *                 enum: [Present, Absent, Leave, Half-Day]
 *               checkIn:
 *                 type: string
 *                 example: "09:15"
 *               checkOut:
 *                 type: string
 *                 example: "18:30"
 *               remarks:
 *                 type: string
 *     responses:
 *       201:
 *         description: Attendance marked
 *       200:
 *         description: Attendance updated
 */
router.post("/", protect, authorize("admin", "hr"), markAttendance);

/**
 * @swagger
 * /api/attendance:
 *   get:
 *     summary: Get attendance records
 *     tags: [Attendance]
 *     parameters:
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *       - in: query
 *         name: employee
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of attendance records
 */
router.get("/", protect, getAttendance);

/**
 * @swagger
 * /api/attendance/{id}:
 *   delete:
 *     summary: Delete attendance record
 *     tags: [Attendance]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Attendance deleted
 */
router.delete("/:id", protect, authorize("admin"), deleteAttendance);

module.exports = router;