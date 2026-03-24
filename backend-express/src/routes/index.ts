import { Router } from "express";
import { leadsRouter } from "../modules/leads/leads.routes";
import { workflowRouter } from "../modules/workflows/workflow.routes";
import { crmRouter } from "../modules/crm/crm.routes";
import { authRouter } from "../modules/auth/auth.routes";
import { requireAuth } from "../middlewares/auth.middleware";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "workflow-backend-express" });
});

apiRouter.use("/auth", authRouter);
apiRouter.use(requireAuth);
apiRouter.use("/leads", leadsRouter);
apiRouter.use("/workflows", workflowRouter);
apiRouter.use("/crm", crmRouter);

