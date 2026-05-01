import express from "express";
import { createProject, getProjects } from "../controllers/projectController.js";
import { verifyToken, isAdmin } from "../middleware/auth.js";
import { pool } from "../config/db.js";

const router = express.Router();

router.post("/", verifyToken, isAdmin, createProject);
router.get("/", verifyToken, getProjects);

router.get("/:id/members", verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT users.id, users.name, users.email, users.role
       FROM project_members
       JOIN users ON users.id = project_members.user_id
       WHERE project_members.project_id=$1
       ORDER BY users.name ASC`,
      [req.params.id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("GET PROJECT MEMBERS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/:id/members", verifyToken, isAdmin, async (req, res) => {
  const { user_id } = req.body;

  if (!user_id) {
    return res.status(400).json({ message: "User is required" });
  }

  try {
    const project = await pool.query("SELECT id FROM projects WHERE id=$1", [req.params.id]);
    if (project.rows.length === 0) {
      return res.status(404).json({ message: "Project not found" });
    }

    const user = await pool.query("SELECT id FROM users WHERE id=$1", [user_id]);
    if (user.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const result = await pool.query(
      "INSERT INTO project_members (project_id, user_id) VALUES ($1,$2) ON CONFLICT (project_id, user_id) DO NOTHING RETURNING *",
      [req.params.id, user_id]
    );

    res.json(result.rows[0] || { project_id: Number(req.params.id), user_id: Number(user_id) });
  } catch (err) {
    console.error("ADD PROJECT MEMBER ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id/members/:userId", verifyToken, isAdmin, async (req, res) => {
  try {
    await pool.query(
      "DELETE FROM project_members WHERE project_id=$1 AND user_id=$2",
      [req.params.id, req.params.userId]
    );

    res.json({ message: "Member removed" });
  } catch (err) {
    console.error("REMOVE PROJECT MEMBER ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
