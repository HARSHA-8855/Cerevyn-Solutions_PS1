"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workflowController = void 0;
const workflow_schema_1 = require("./workflow.schema");
const workflow_repository_1 = require("./workflow.repository");
const prisma_1 = require("../../db/prisma");
const workflow_queue_1 = require("./workflow.queue");
exports.workflowController = {
    async create(req, res) {
        const payload = workflow_schema_1.createWorkflowSchema.parse(req.body);
        const workflow = await workflow_repository_1.workflowRepository.create(payload);
        return res.status(201).json({ workflow });
    },
    async list(req, res) {
        const q = req.query;
        const search = Array.isArray(q.search) ? q.search[0] : q.search;
        const active = Array.isArray(q.active) ? q.active[0] : q.active;
        const pageRaw = Array.isArray(q.page) ? q.page[0] : q.page;
        const pageSizeRaw = Array.isArray(q.pageSize) ? q.pageSize[0] : q.pageSize;
        const page = pageRaw ? Number(pageRaw) : 1;
        const pageSize = pageSizeRaw ? Number(pageSizeRaw) : 20;
        const [workflows, total] = await Promise.all([
            workflow_repository_1.workflowRepository.findAll({
                search: search ? String(search) : undefined,
                active: active ? String(active) : undefined,
                page: Number.isFinite(page) ? page : 1,
                pageSize: Number.isFinite(pageSize) ? pageSize : 20,
            }),
            workflow_repository_1.workflowRepository.countAll({
                search: search ? String(search) : undefined,
                active: active ? String(active) : undefined,
            }),
        ]);
        return res.json({ workflows, total });
    },
    async listExecutionsByLeadId(req, res) {
        const leadId = Array.isArray(req.params.leadId) ? req.params.leadId[0] : req.params.leadId;
        const executions = await workflow_repository_1.workflowRepository.listExecutionsByLeadId(leadId);
        return res.json({ executions });
    },
    async listExecutions(req, res) {
        const q = req.query;
        const limitRaw = Array.isArray(q.limit) ? q.limit[0] : q.limit;
        const pageRaw = Array.isArray(q.page) ? q.page[0] : q.page;
        const status = Array.isArray(q.status) ? q.status[0] : q.status;
        const segment = Array.isArray(q.segment) ? q.segment[0] : q.segment;
        const workflowId = Array.isArray(q.workflowId) ? q.workflowId[0] : q.workflowId;
        const limit = limitRaw ? Number(limitRaw) : 50;
        const page = pageRaw ? Number(pageRaw) : 1;
        const filters = {
            limit: Number.isFinite(limit) ? limit : 50,
            page: Number.isFinite(page) ? page : 1,
            status: status ? String(status) : undefined,
            segment: segment ? String(segment) : undefined,
            workflowId: workflowId ? String(workflowId) : undefined,
        };
        const [executions, total] = await Promise.all([
            workflow_repository_1.workflowRepository.listExecutions(filters),
            workflow_repository_1.workflowRepository.countExecutions(filters),
        ]);
        return res.json({ executions, total });
    },
    async getExecutionById(req, res) {
        const id = Array.isArray(req.params.executionId) ? req.params.executionId[0] : req.params.executionId;
        const execution = await workflow_repository_1.workflowRepository.getExecutionById(id);
        if (!execution) {
            return res.status(404).json({ message: "Execution not found" });
        }
        return res.json({ execution });
    },
    async listEvents(req, res) {
        const limitRaw = Array.isArray(req.query.limit) ? req.query.limit[0] : req.query.limit;
        const pageRaw = Array.isArray(req.query.page) ? req.query.page[0] : req.query.page;
        const status = Array.isArray(req.query.status) ? req.query.status[0] : req.query.status;
        const limit = limitRaw ? Number(limitRaw) : 50;
        const page = pageRaw ? Number(pageRaw) : 1;
        const take = Number.isFinite(limit) ? limit : 50;
        const skip = (Number.isFinite(page) ? page - 1 : 0) * take;
        const where = { status: status ? String(status) : undefined };
        const [events, total] = await Promise.all([
            prisma_1.prisma.workflowEvent.findMany({
                where,
                include: { lead: true },
                orderBy: { createdAt: "desc" },
                take,
                skip,
            }),
            prisma_1.prisma.workflowEvent.count({ where }),
        ]);
        return res.json({ events, total });
    },
    async publish(req, res) {
        const workflowId = Array.isArray(req.params.workflowId) ? req.params.workflowId[0] : req.params.workflowId;
        const workflow = await workflow_repository_1.workflowRepository.publishWorkflow(workflowId);
        if (!workflow)
            return res.status(404).json({ message: "Workflow not found" });
        return res.json({ workflow });
    },
    async createVersion(req, res) {
        const workflowId = Array.isArray(req.params.workflowId) ? req.params.workflowId[0] : req.params.workflowId;
        const workflow = await workflow_repository_1.workflowRepository.createVersionFromWorkflow(workflowId);
        if (!workflow)
            return res.status(404).json({ message: "Workflow not found" });
        return res.status(201).json({ workflow });
    },
    async requeueDeadLetter(req, res) {
        const eventId = Array.isArray(req.params.eventId) ? req.params.eventId[0] : req.params.eventId;
        const result = await (0, workflow_queue_1.requeueDeadLetterEvent)(eventId);
        if (!result.ok) {
            const status = result.reason === "not_found" ? 404 : 400;
            return res.status(status).json({ message: `Requeue failed: ${result.reason}` });
        }
        return res.json({ message: "Event requeued", mode: result.mode });
    },
};
