const Attendance = require("../models/attendanceModel");
const Employee = require("../models/employeeModel");

// MARK ATTENDANCE (create ya update for same date)
const markAttendance = async (req, res) => {
  try {
    const { employee, date, status, checkIn, checkOut, remarks } = req.body;

    if (!employee || !date) {
      return res.status(400).json({
        success: false,
        message: "Employee and date are required",
      });
    }

    // Employee exist karta hai?
    const emp = await Employee.findById(employee);
    if (!emp) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // Date ko din ke start par normalize karo (time ignore)
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // Aaj already mark hai?
    const existing = await Attendance.findOne({
      employee,
      date: { $gte: startOfDay, $lte: endOfDay },
    });

    if (existing) {
      // Update kar do (upsert jaisa)
      existing.status = status || existing.status;
      existing.checkIn = checkIn ?? existing.checkIn;
      existing.checkOut = checkOut ?? existing.checkOut;
      existing.remarks = remarks ?? existing.remarks;
      await existing.save();

      return res.status(200).json({
        success: true,
        message: "Attendance updated successfully",
        data: existing,
      });
    }

    const attendance = await Attendance.create({
      employee,
      date: startOfDay,
      status: status || "Present",
      checkIn,
      checkOut,
      remarks,
    });

    return res.status(201).json({
      success: true,
      message: "Attendance marked successfully",
      data: attendance,
    });
  } catch (error) {
    console.error("Mark Attendance Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET ATTENDANCE (filters: date, employee, status, page, limit)
const getAttendance = async (req, res) => {
  try {
    const { date, employee, status, page = 1, limit = 10 } = req.query;

    const filter = {};

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      filter.date = { $gte: startOfDay, $lte: endOfDay };
    }

    if (employee) filter.employee = employee;
    if (status) filter.status = status;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.max(1, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    const total = await Attendance.countDocuments(filter);

    const records = await Attendance.find(filter)
      .populate("employee", "name employeeId designation")
      .sort({ date: -1 })
      .skip(skip)
      .limit(limitNum);

    return res.status(200).json({
      success: true,
      count: records.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      data: records,
    });
  } catch (error) {
    console.error("Get Attendance Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// DELETE ATTENDANCE
const deleteAttendance = async (req, res) => {
  try {
    const { id } = req.params;

    const record = await Attendance.findByIdAndDelete(id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Attendance deleted successfully",
    });
  } catch (error) {
    console.error("Delete Attendance Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = { markAttendance, getAttendance, deleteAttendance };