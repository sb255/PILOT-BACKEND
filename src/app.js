import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from 'morgan';
import pool from "./config/db.js";
import logger from '../logger.js';
import { sessionMiddleware } from "./config/session.js";
import authRoutes from "./routes/authRoutes.js";


const app = express();

// Custom Morgan tokens
morgan.token('custom-status', (req, res) => {
    const status = res.statusCode;

    if (status >= 500) return `🔴 ${status}`;
    if (status >= 400) return `🟡 ${status}`;
    if (status >= 300) return `🔵 ${status}`;

    return `🟢 ${status}`;
});

morgan.token('custom-date', () => {
    return new Date().toLocaleString();
});

// Morgan configuration
const morganFormat =
    ':custom-date :method :url :custom-status - :response-time ms';

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));
app.use(express.json());

app.use(sessionMiddleware);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
    logger.info('Welcome to the home route of the backend');
    res.status(200).json({
        success: true,
        message: 'Hello World!'
    });
})

// Test database connection
app.get("/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            message: "Database connected successfully!",
            time: result.rows[0].now,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Database connection failed",
        });
    }
});

export default app;
