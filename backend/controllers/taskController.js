import { pool } from "../config/db.js";

export const createTask = async (req, res) => {
  const { title, due_date, project_id, assigned_to } = req.body;

  const result = await pool.query(
    "INSERT INTO tasks (title, due_date, project_id, assigned_to) VALUES ($1,$2,$3,$4) RETURNING *",
    [title, due_date, project_id, assigned_to]
  );

  res.json(result.rows[0]);
};

export const getTasks = async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM tasks WHERE project_id=$1",
    [req.params.projectId]
  );

  res.json(result.rows);
};

export const updateTaskStatus = async (req, res) => {
  const { status } = req.body;

  const result = await pool.query(
    "UPDATE tasks SET status=$1 WHERE id=$2 RETURNING *",
    [status, req.params.id]
  );

  res.json(result.rows[0]);
};