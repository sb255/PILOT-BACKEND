import { cookieName, cookieScope } from "../config/session.js";

function sessionOperation(req, method) {
    return new Promise((resolve, reject) => {
    req.session[method](err => err ? reject(err) : resolve());
 });
}

export async function establishSession(req, userId, authVersion) {
    await sessionOperation(req, "regenerate");
    req.session.userId = userId;
    req.session.authVersion = authVersion;
    req.session.authenticatedAt = Date.now();
    try {
    await sessionOperation(req, "save");
    } catch (err) {
    // Do not issue a cookie for an uncertain session save.
    await sessionOperation(req, "destroy").catch(() => {});
    throw err;
    }
}
export async function revokeSession(req, res) {
    if (req.session) {
        await sessionOperation(req, "destroy");
    }
    res.clearCookie(cookieName, cookieScope);
}