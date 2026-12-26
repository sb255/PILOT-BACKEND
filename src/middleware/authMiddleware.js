import { sessionMaxAge } from "../config/env.js";
import { findUserById } from "../models/userModel.js";
import { revokeSession } from "../services/sessionService.js";

export async function requireAuth(req, res, next) {
    
    const { userId, authenticatedAt, authVersion } = req.session ?? {};
 
    if (!userId) {
        return res.status(401).json({ error: "Login required" });
    }

    if (!Number.isSafeInteger(authenticatedAt) ||
        Date.now() - authenticatedAt >= sessionMaxAge) {
        await revokeSession(req, res);
        return res.status(401).json({ error: "Session expired" });
    }

    const user = await findUserById(userId);
 
    if (!user || user.auth_version !== authVersion) {
        await revokeSession(req, res);
        return res.status(401).json({ error: "Login required" });
    }

    req.user = {
        id: user.id, name: user.name,
        email: user.email, role: user.role
    };

    next();
    
}