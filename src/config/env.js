import "dotenv/config";

export const isProduction =
    process.env.NODE_ENV === "production";

export const sessionSecret =
    process.env.SESSION_SECRET;

export const sessionCookieName =
    process.env.SESSION_COOKIE_NAME || "pilot.sid";

export const sessionMaxAge =
    Number(process.env.SESSION_MAX_AGE || 1800000);

if (!sessionSecret || sessionSecret.length < 32) {
    throw new Error("Invalid SESSION_SECRET");
}

if (!Number.isSafeInteger(sessionMaxAge) || sessionMaxAge <= 0) {
    throw new Error("Invalid SESSION_MAX_AGE");
}
