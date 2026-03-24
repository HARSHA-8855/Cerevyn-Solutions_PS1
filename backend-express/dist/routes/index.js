"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiRouter = void 0;
const express_1 = require("express");
const leads_routes_1 = require("../modules/leads/leads.routes");
const workflow_routes_1 = require("../modules/workflows/workflow.routes");
const crm_routes_1 = require("../modules/crm/crm.routes");
const auth_routes_1 = require("../modules/auth/auth.routes");
const auth_middleware_1 = require("../middlewares/auth.middleware");
exports.apiRouter = (0, express_1.Router)();
exports.apiRouter.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "workflow-backend-express" });
});
exports.apiRouter.use("/auth", auth_routes_1.authRouter);
exports.apiRouter.use(auth_middleware_1.requireAuth);
exports.apiRouter.use("/leads", leads_routes_1.leadsRouter);
exports.apiRouter.use("/workflows", workflow_routes_1.workflowRouter);
exports.apiRouter.use("/crm", crm_routes_1.crmRouter);
