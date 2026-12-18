const Employee = require("../models/employeeModel");
const Department = require("../models/departmentModel");

// GET DASHBOARD STATS
const getDashboardStats = async (req, res) => {
  try {
    const totalEmployees = await Employee.countDocuments();
    const totalDepartments = await Department.countDocuments();
    const activeEmployees = await Employee.countDocuments({ status: "Active" });

    // Department-wise employee count (aggregation)
    const departmentWise = await Employee.aggregate([
      {
        $group: {
          _id: "$department",
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "departments",
          localField: "_id",
          foreignField: "_id",
          as: "department",
        },
      },
      {
        $unwind: {
          path: "$department",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          department: { $ifNull: ["$department.name", "Unassigned"] },
          count: 1,
        },
      },
    ]);

    // Recent 5 employees
    const recentEmployees = await Employee.find()
      .populate("department", "name code")
      .sort({ createdAt: -1 })
      .limit(5)
      .select("name designation department createdAt");

    return res.status(200).json({
      success: true,
      data: {
        totalEmployees,
        totalDepartments,
        activeEmployees,
        departmentWise,
        recentEmployees,
      },
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = { getDashboardStats };