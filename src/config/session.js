import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import pool from "./db.js";

import {
    isProduction,
    sessionSecret,
    sessionCookieName,
    sessionMaxAge
} from "./env.js";

const PgStore = connectPgSimple(session);

export const cookieName = sessionCookieName;

export const cookieScope = {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/"
};

export const sessionMiddleware = session({
    name: cookieName,

    secret: sessionSecret,

    store: new PgStore({
        pool: pool,
        schemaName: "public",
        tableName: "session",
        createTableIfMissing: false
    }),

    resave: false,

    saveUninitialized: false,

    rolling: false,

    cookie: {
        ...cookieScope,
        maxAge: sessionMaxAge
    }
});
