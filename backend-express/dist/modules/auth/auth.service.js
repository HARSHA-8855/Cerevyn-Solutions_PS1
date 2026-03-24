"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const node_crypto_1 = require("node:crypto");
const env_1 = require("../../config/env");
const auth_repository_1 = require("./auth.repository");
const users = [
    {
        sub: "admin-user",
        role: "admin",
        email: env_1.env.ADMIN_EMAIL,
        password: env_1.env.ADMIN_PASSWORD,
    },
    {
        sub: "operator-user",
        role: "operator",
        email: env_1.env.OPERATOR_EMAIL,
        password: env_1.env.OPERATOR_PASSWORD,
    },
    {
        sub: "viewer-user",
        role: "viewer",
        email: env_1.env.VIEWER_EMAIL,
        password: env_1.env.VIEWER_PASSWORD,
    },
];
function signAccessToken(payload) {
    return jsonwebtoken_1.default.sign(payload, env_1.env.JWT_SECRET, {
        expiresIn: env_1.env.JWT_EXPIRES_IN,
    });
}
exports.authService = {
    async login(input) {
        const user = users.find((x) => x.email === input.email && x.password === input.password);
        if (!user) {
            return null;
        }
        const payload = {
            sub: user.sub,
            role: user.role,
            email: user.email,
        };
        const accessToken = signAccessToken(payload);
        const jti = (0, node_crypto_1.randomUUID)();
        const refreshTokenPayload = {
            jti,
            sub: user.sub,
            role: user.role,
            email: user.email,
            type: "refresh",
        };
        const refreshToken = jsonwebtoken_1.default.sign(refreshTokenPayload, env_1.env.JWT_REFRESH_SECRET, {
            expiresIn: env_1.env.JWT_REFRESH_EXPIRES_IN,
        });
        const refreshExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await auth_repository_1.authRepository.createRefreshToken({
            jti,
            userEmail: user.email,
            role: user.role,
            expiresAt: refreshExpiry,
        });
        return {
            accessToken,
            refreshToken,
            tokenType: "Bearer",
            expiresIn: env_1.env.JWT_EXPIRES_IN,
            user: { email: user.email, role: user.role },
        };
    },
    verifyToken(token) {
        return jsonwebtoken_1.default.verify(token, env_1.env.JWT_SECRET);
    },
    async refresh(refreshToken) {
        const payload = jsonwebtoken_1.default.verify(refreshToken, env_1.env.JWT_REFRESH_SECRET);
        if (payload.type !== "refresh" || !payload.jti)
            return null;
        const tokenRecord = await auth_repository_1.authRepository.findRefreshTokenByJti(payload.jti);
        if (!tokenRecord)
            return null;
        if (tokenRecord.revokedAt)
            return null;
        if (tokenRecord.expiresAt.getTime() < Date.now())
            return null;
        await auth_repository_1.authRepository.revokeByJti(payload.jti);
        const newJti = (0, node_crypto_1.randomUUID)();
        const accessPayload = {
            sub: payload.sub,
            role: payload.role,
            email: payload.email,
        };
        const nextRefreshPayload = {
            jti: newJti,
            sub: payload.sub,
            role: payload.role,
            email: payload.email,
            type: "refresh",
        };
        const accessToken = signAccessToken(accessPayload);
        const nextRefreshToken = jsonwebtoken_1.default.sign(nextRefreshPayload, env_1.env.JWT_REFRESH_SECRET, {
            expiresIn: env_1.env.JWT_REFRESH_EXPIRES_IN,
        });
        const refreshExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await auth_repository_1.authRepository.createRefreshToken({
            jti: newJti,
            userEmail: payload.email,
            role: payload.role,
            expiresAt: refreshExpiry,
        });
        return {
            accessToken,
            refreshToken: nextRefreshToken,
            tokenType: "Bearer",
            expiresIn: env_1.env.JWT_EXPIRES_IN,
            user: { email: payload.email, role: payload.role },
        };
    },
    async logout(refreshToken) {
        try {
            const payload = jsonwebtoken_1.default.verify(refreshToken, env_1.env.JWT_REFRESH_SECRET);
            if (!payload.jti)
                return false;
            await auth_repository_1.authRepository.revokeByJti(payload.jti);
            return true;
        }
        catch {
            return false;
        }
    },
    async logoutAll(userEmail) {
        await auth_repository_1.authRepository.revokeAllByUser(userEmail);
        return true;
    },
    listUsers() {
        return users.map((u) => ({
            sub: u.sub,
            email: u.email,
            role: u.role,
        }));
    },
    updateUserRole(email, role) {
        const user = users.find((u) => u.email === email);
        if (!user)
            return null;
        user.role = role;
        return {
            sub: user.sub,
            email: user.email,
            role: user.role,
        };
    },
};
