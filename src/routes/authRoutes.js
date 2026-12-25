import { Router } from "express";

import {
    register,
    login,
    getCurrentUser,
    logout
} from "../controllers/authController.js";

import {
    registerSchema,
    loginSchema
} from "../validations/authValidations.js";

import { validate } from "../middleware/validateMiddleware.js";
import { authLimiter } from "../middleware/rateLimitMiddleware.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", authLimiter, validate(registerSchema), register);

router.post("/login", authLimiter, validate(loginSchema), login);

router.get("/me", requireAuth, getCurrentUser);

router.post("/logout", logout);

export default router;
