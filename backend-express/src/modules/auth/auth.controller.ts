import { Request, Response } from "express";
import { loginSchema, refreshSchema, updateRoleSchema } from "./auth.schema";
import { authService } from "./auth.service";

export const authController = {
  async login(req: Request, res: Response) {
    const payload = loginSchema.parse(req.body);
    const session = await authService.login(payload);
    if (!session) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    return res.json(session);
  },

  async refresh(req: Request, res: Response) {
    const payload = refreshSchema.parse(req.body);
    const session = await authService.refresh(payload.refreshToken);
    if (!session) return res.status(401).json({ message: "Invalid refresh token" });
    return res.json(session);
  },

  async logout(req: Request, res: Response) {
    const payload = refreshSchema.parse(req.body);
    await authService.logout(payload.refreshToken);
    return res.json({ message: "Logged out" });
  },

  async logoutAll(req: Request, res: Response) {
    const email = req.user?.email;
    if (!email) return res.status(401).json({ message: "Unauthorized" });
    await authService.logoutAll(email);
    return res.json({ message: "Logged out from all sessions" });
  },

  me(req: Request, res: Response) {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    return res.json({ user: req.user });
  },

  listUsers(_req: Request, res: Response) {
    return res.json({ users: authService.listUsers() });
  },

  updateUserRole(req: Request, res: Response) {
    const email = Array.isArray(req.params.email) ? req.params.email[0] : req.params.email;
    const payload = updateRoleSchema.parse(req.body);
    const user = authService.updateUserRole(email, payload.role);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json({ user });
  },
};

