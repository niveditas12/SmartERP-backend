const express = require("express");

const {
  createDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment
} = require("../controllers/departmentController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * @swagger
 * /api/departments:
 *   post:
 *     summary: Create a new department
 *     tags: [Departments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, code]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Information Technology
 *               code:
 *                 type: string
 *                 example: IT
 *               description:
 *                 type: string
 *                 example: Software development and IT support
 *               manager:
 *                 type: string
 *                 example: Amit Singh
 *     responses:
 *       201:
 *         description: Department created successfully
 *       409:
 *         description: Department name or code already exists
 */
router.post("/", protect, authorize("admin", "hr"), createDepartment);

/**
 * @swagger
 * /api/departments:
 *   get:
 *     summary: Get all departments
 *     tags: [Departments]
 *     responses:
 *       200:
 *         description: List of departments
 */
router.get("/", protect, getAllDepartments);

/**
 * @swagger
 * /api/departments/{id}:
 *   get:
 *     summary: Get department by ID
 *     tags: [Departments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID
 *     responses:
 *       200:
 *         description: Department details
 *       404:
 *         description: Department not found
 */
router.get("/:id", protect, getDepartmentById);
router.put("/:id", protect, authorize("admin", "hr"), updateDepartment);
router.delete("/:id", protect, authorize("admin"), deleteDepartment);
module.exports = router;