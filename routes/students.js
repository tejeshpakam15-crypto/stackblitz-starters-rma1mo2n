
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// REGISTER STUDENT
router.post("/", async (req, res) => {
    try {
        const { name, email, department, phone } = req.body;

        if (!name || !email || !department || !phone) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const sql = `
            INSERT INTO students
            (name, email, department, phone)
            VALUES (?, ?, ?, ?)
        `;

        const [result] = await db.execute(sql, [
            name.trim(),
            email.trim().toLowerCase(),
            department.trim(),
            phone.trim()
        ]);

        res.status(201).json({
            success: true,
            message: "Student registered successfully",
            studentId: result.insertId
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        console.error(error);
        res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
});

// GET ALL STUDENTS
router.get("/", async (req, res) => {
    try {
        const [students] = await db.execute(
            "SELECT * FROM students ORDER BY id DESC"
        );

        res.json({
            success: true,
            count: students.length,
            students
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to retrieve students"
        });
    }
});

// GET STUDENT BY ID
router.get("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID"
            });
        }

        const [students] = await db.execute(
            "SELECT * FROM students WHERE id = ?",
            [id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.json({
            success: true,
            student: students[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to retrieve student"
        });
    }
});

// UPDATE STUDENT
router.put("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { name, email, department, phone } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID"
            });
        }

        if (!name || !email || !department || !phone) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const [result] = await db.execute(
            `UPDATE students
             SET name = ?, email = ?, department = ?, phone = ?
             WHERE id = ?`,
            [
                name.trim(),
                email.trim().toLowerCase(),
                department.trim(),
                phone.trim(),
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.json({
            success: true,
            message: "Student updated successfully"
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        console.error(error);
        res.status(500).json({
            success: false,
            message: "Update failed"
        });
    }
});

// DELETE STUDENT
router.delete("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID"
            });
        }

        const [result] = await db.execute(
            "DELETE FROM students WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.json({
            success: true,
            message: "Student deleted successfully"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Delete failed"
        });
    }
});

module.exports = router;
