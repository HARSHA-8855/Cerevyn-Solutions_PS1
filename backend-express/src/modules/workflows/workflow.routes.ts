import { Router } from "express";
import { workflowController } from "./workflow.controller";
import { requireRole } from "../../middlewares/auth.middleware";

export const workflowRouter = Router();

workflowRouter.post("/", requireRole("admin", "operator"), workflowController.create);
workflowRouter.get("/", requireRole("admin", "operator", "viewer"), workflowController.list);
workflowRouter.post("/:workflowId/publish", requireRole("admin"), workflowController.publish);
workflowRouter.post("/:workflowId/version", requireRole("admin", "operator"), workflowController.createVersion);
workflowRouter.get("/events", requireRole("admin", "operator", "viewer"), workflowController.listEvents);
workflowRouter.post("/events/:eventId/requeue", requireRole("admin", "operator"), workflowController.requeueDeadLetter);
workflowRouter.get("/executions", requireRole("admin", "operator", "viewer"), workflowController.listExecutions);
workflowRouter.get("/executions/:executionId", requireRole("admin", "operator", "viewer"), workflowController.getExecutionById);
workflowRouter.get("/executions/lead/:leadId", requireRole("admin", "operator", "viewer"), workflowController.listExecutionsByLeadId);

