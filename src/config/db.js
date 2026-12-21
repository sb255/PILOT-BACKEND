
import pg from "pg";
import dotenv from "dotenv";
import logger from '../../logger.js';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

// Connection events
pool.on("connect", () => {
    logger.info("Connected to PostgreSQL!");
});

pool.on("error", (err) => {
    logger.error("Unexpected PostgreSQL error:", err);
});

export default pool;
