import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

import {
    createUser,
    findUserByEmail
} from "../models/userModel.js";

import {
    establishSession,
    revokeSession
} from "../services/sessionService.js";

import { sessionMaxAge } from "../config/env.js";

const COST = 12;

const dummyHash = await bcrypt.hash(
    randomBytes(32).toString("hex"),
    COST
);


// REGISTER

export async function register(req, res) {

    const { name, email, password } = req.validated;

    const passwordHash = await bcrypt.hash(
        password,
        COST
    );

    try {

        const user = await createUser({
            name,
            email,
            passwordHash
        });

        return res.status(201).json({ user });

    } catch (err) {

        if (
            err.code === "23505" &&
            err.constraint === "users_email_key"
        ) {
            return res.status(409).json({
                error: "Email unavailable"
            });
        }

        throw err;
    }
}


// LOGIN

export async function login(req, res) {

    const { email, password } = req.validated;

    const user = await findUserByEmail(email);

    const matches = await bcrypt.compare(
        password,
        user?.password_hash ?? dummyHash
    );

    if (!user || !matches) {

        return res.status(401).json({
            error: "Invalid credentials"
        });
    }

    await establishSession(
        req,
        user.id,
        user.auth_version
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json({

        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        },

        session: {
            authenticatedAt: req.session.authenticatedAt,

            expiresAt:
                req.session.authenticatedAt + sessionMaxAge,

            serverTime: Date.now(),

            maxAge: sessionMaxAge
        }

    });
}


// CURRENT USER

export function getCurrentUser(req, res) {

    res.set("Cache-Control", "no-store");

    return res.json({

        user: req.user,

        session: {

            authenticatedAt: req.session.authenticatedAt,

            expiresAt:
                req.session.authenticatedAt + sessionMaxAge,

            serverTime: Date.now(),

            maxAge: sessionMaxAge
        }

    });
}


// LOGOUT

export async function logout(req, res) {

    await revokeSession(req, res);

    res.sendStatus(204);
}
