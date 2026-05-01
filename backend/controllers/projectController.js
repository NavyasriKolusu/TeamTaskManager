import { pool } from "../config/db.js";

export const createProject = async (req, res) => {
  const { title, description } = req.body;

  if (!title?.trim()) {
    return res.status(400).json({ message: "Project title is required" });
  }

  try {
    const result = await pool.query(
      "INSERT INTO projects (title, description, created_by) VALUES ($1,$2,$3) RETURNING *",
      [title.trim(), description?.trim() || "", req.user.id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("CREATE PROJECT ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getProjects = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM projects ORDER BY id DESC");
    res.json(result.rows);
  } catch (err) {
    console.error("GET PROJECTS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};
