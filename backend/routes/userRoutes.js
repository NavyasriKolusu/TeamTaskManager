import express from "express";
import { verifyToken, isAdmin } from "../middleware/auth.js";
import { pool } from "../config/db.js";

const router = express.Router();

router.get("/", verifyToken, isAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email, role FROM users ORDER BY name ASC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("GET USERS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
