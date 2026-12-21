import "dotenv/config";
import app from "./src/app.js";
import logger from "./logger.js";
import winston from "winston";
const PORT = 3000;

app.listen(PORT, () => {
    logger.info(`Local backend: http://localhost:${PORT}`);
});