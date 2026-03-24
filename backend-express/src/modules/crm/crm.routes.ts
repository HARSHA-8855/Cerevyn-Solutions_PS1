import { Router } from "express";
import { crmController } from "./crm.controller";
import { requireRole } from "../../middlewares/auth.middleware";

export const crmRouter = Router();

crmRouter.post("/leads", requireRole("admin", "operator"), crmController.createLead);
crmRouter.put("/leads/:id", requireRole("admin", "operator"), crmController.updateLead);
crmRouter.get("/leads/:id", requireRole("admin", "operator", "viewer"), crmController.getLead);

