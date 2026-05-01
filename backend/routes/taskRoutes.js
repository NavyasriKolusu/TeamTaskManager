import express from "express";
import { verifyToken } from "../middleware/auth.js";
import { pool } from "../config/db.js";

const router = express.Router();

router.get("/", verifyToken, async (req, res) => {
  try {
    if (req.user.role === "admin") {
      const result = await pool.query("SELECT * FROM tasks ORDER BY id DESC");
      return res.json(result.rows);
    }

    const result = await pool.query(
      "SELECT * FROM tasks WHERE assigned_to=$1 ORDER BY id DESC",
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("GET TASKS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/", verifyToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin only" });
  }

  const { title, project_id, assigned_to, due_date } = req.body;

  if (!title?.trim() || !project_id || !assigned_to || !due_date) {
    return res.status(400).json({
      message: "Title, project, assignee and due date are required",
    });
  }

  try {
    const project = await pool.query("SELECT id FROM projects WHERE id=$1", [project_id]);
    if (project.rows.length === 0) {
      return res.status(404).json({ message: "Project not found" });
    }

    const assignee = await pool.query("SELECT id FROM users WHERE id=$1", [assigned_to]);
    if (assignee.rows.length === 0) {
      return res.status(404).json({ message: "Assigned user not found" });
    }

    const result = await pool.query(
      "INSERT INTO tasks (title, project_id, assigned_to, due_date) VALUES ($1,$2,$3,$4) RETURNING *",
      [title.trim(), project_id, assigned_to, due_date]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("CREATE TASK ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id", verifyToken, async (req, res) => {
  const { status } = req.body;
  const allowedStatuses = ["pending", "in-progress", "completed"];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid task status" });
  }

  try {
    const existing = await pool.query(
      "SELECT * FROM tasks WHERE id=$1",
      [req.params.id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ message: "Task not found" });
    }

    const task = existing.rows[0];

    if (req.user.role !== "admin" && task.assigned_to !== req.user.id) {
      return res.status(403).json({ message: "You can update only your assigned tasks" });
    }

    const result = await pool.query(
      "UPDATE tasks SET status=$1 WHERE id=$2 RETURNING *",
      [status, req.params.id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("UPDATE TASK ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
