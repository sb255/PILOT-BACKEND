import { z } from "zod";

export const registerSchema = z.object({
    name: z.string().trim().min(2).max(100),

    email: z.string().trim().toLowerCase().email().max(255),

    password: z.string().min(8).refine(
        value => Buffer.byteLength(value, "utf8") <= 72,
        "Password must not exceed 72 bytes"
    )
});

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email().max(255),

    password: z.string().min(1).refine(
        value => Buffer.byteLength(value, "utf8") <= 72,
        "Password must not exceed 72 bytes"
    )
});
