import { Router } from "express";
import { leadsController } from "./leads.controller";
import { requireRole } from "../../middlewares/auth.middleware";

export const leadsRouter = Router();

leadsRouter.post("/", requireRole("admin", "operator"), leadsController.create);
leadsRouter.get("/", requireRole("admin", "operator", "viewer"), leadsController.list);
leadsRouter.get("/:id", requireRole("admin", "operator", "viewer"), leadsController.getById);
leadsRouter.patch("/:id/status", requireRole("admin", "operator"), leadsController.updateStatus);

