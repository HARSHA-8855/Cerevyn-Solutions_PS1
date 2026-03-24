"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = void 0;
const auth_schema_1 = require("./auth.schema");
const auth_service_1 = require("./auth.service");
exports.authController = {
    async login(req, res) {
        const payload = auth_schema_1.loginSchema.parse(req.body);
        const session = await auth_service_1.authService.login(payload);
        if (!session) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        return res.json(session);
    },
    async refresh(req, res) {
        const payload = auth_schema_1.refreshSchema.parse(req.body);
        const session = await auth_service_1.authService.refresh(payload.refreshToken);
        if (!session)
            return res.status(401).json({ message: "Invalid refresh token" });
        return res.json(session);
    },
    async logout(req, res) {
        const payload = auth_schema_1.refreshSchema.parse(req.body);
        await auth_service_1.authService.logout(payload.refreshToken);
        return res.json({ message: "Logged out" });
    },
    async logoutAll(req, res) {
        const email = req.user?.email;
        if (!email)
            return res.status(401).json({ message: "Unauthorized" });
        await auth_service_1.authService.logoutAll(email);
        return res.json({ message: "Logged out from all sessions" });
    },
    me(req, res) {
        if (!req.user)
            return res.status(401).json({ message: "Unauthorized" });
        return res.json({ user: req.user });
    },
    listUsers(_req, res) {
        return res.json({ users: auth_service_1.authService.listUsers() });
    },
    updateUserRole(req, res) {
        const email = Array.isArray(req.params.email) ? req.params.email[0] : req.params.email;
        const payload = auth_schema_1.updateRoleSchema.parse(req.body);
        const user = auth_service_1.authService.updateUserRole(email, payload.role);
        if (!user)
            return res.status(404).json({ message: "User not found" });
        return res.json({ user });
    },
};
