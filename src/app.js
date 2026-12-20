import "dotenv/config";
import express from "express";
import cors from "cors";
import pool from "./config/db.js";

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));
app.use(express.json());

app.get("/", (req, res) => {
    res.json("The server has succesfully tested the API.")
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