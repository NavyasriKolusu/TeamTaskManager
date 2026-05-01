import pkg from "pg";
const { Pool } = pkg;

const config = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
    }
  : {
      user: process.env.DB_USER || "postgres",
      host: process.env.DB_HOST || "localhost",
      database: process.env.DB_NAME || "team_task_manager",
      password: process.env.DB_PASSWORD || "",
      port: Number(process.env.DB_PORT) || 5432,
    };

export const pool = new Pool(config);
