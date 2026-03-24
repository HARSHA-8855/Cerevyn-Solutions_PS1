import { Router } from "express";
import { authController } from "./auth.controller";
import { requireAuth, requireRole } from "../../middlewares/auth.middleware";

export const authRouter = Router();

authRouter.post("/login", authController.login);
authRouter.post("/refresh", authController.refresh);
authRouter.post("/logout", authController.logout);
authRouter.post("/logout-all", requireAuth, authController.logoutAll);
authRouter.get("/me", requireAuth, authController.me);
authRouter.get("/users", requireAuth, requireRole("admin"), authController.listUsers);
authRouter.patch("/users/:email/role", requireAuth, requireRole("admin"), authController.updateUserRole);

