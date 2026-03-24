import { Request, Response } from "express";
import { createWorkflowSchema } from "./workflow.schema";
import { workflowRepository } from "./workflow.repository";
import { prisma } from "../../db/prisma";
import { requeueDeadLetterEvent } from "./workflow.queue";

export const workflowController = {
  async create(req: Request, res: Response) {
    const payload = createWorkflowSchema.parse(req.body);
    const workflow = await workflowRepository.create(payload);
    return res.status(201).json({ workflow });
  },

  async list(req: Request, res: Response) {
    const q = req.query;
    const search = Array.isArray(q.search) ? q.search[0] : q.search;
    const active = Array.isArray(q.active) ? q.active[0] : q.active;
    const pageRaw = Array.isArray(q.page) ? q.page[0] : q.page;
    const pageSizeRaw = Array.isArray(q.pageSize) ? q.pageSize[0] : q.pageSize;
    const page = pageRaw ? Number(pageRaw) : 1;
    const pageSize = pageSizeRaw ? Number(pageSizeRaw) : 20;

    const [workflows, total] = await Promise.all([
      workflowRepository.findAll({
        search: search ? String(search) : undefined,
        active: active ? String(active) : undefined,
        page: Number.isFinite(page) ? page : 1,
        pageSize: Number.isFinite(pageSize) ? pageSize : 20,
      }),
      workflowRepository.countAll({
        search: search ? String(search) : undefined,
        active: active ? String(active) : undefined,
      }),
    ]);
    return res.json({ workflows, total });
  },

  async listExecutionsByLeadId(req: Request, res: Response) {
    const leadId = Array.isArray(req.params.leadId) ? req.params.leadId[0] : req.params.leadId;
    const executions = await workflowRepository.listExecutionsByLeadId(leadId);
    return res.json({ executions });
  },

  async listExecutions(req: Request, res: Response) {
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
      workflowRepository.listExecutions(filters),
      workflowRepository.countExecutions(filters),
    ]);
    return res.json({ executions, total });
  },

  async getExecutionById(req: Request, res: Response) {
    const id = Array.isArray(req.params.executionId) ? req.params.executionId[0] : req.params.executionId;
    const execution = await workflowRepository.getExecutionById(id);
    if (!execution) {
      return res.status(404).json({ message: "Execution not found" });
    }
    return res.json({ execution });
  },

  async listEvents(req: Request, res: Response) {
    const limitRaw = Array.isArray(req.query.limit) ? req.query.limit[0] : req.query.limit;
    const pageRaw = Array.isArray(req.query.page) ? req.query.page[0] : req.query.page;
    const status = Array.isArray(req.query.status) ? req.query.status[0] : req.query.status;
    const limit = limitRaw ? Number(limitRaw) : 50;
    const page = pageRaw ? Number(pageRaw) : 1;
    const take = Number.isFinite(limit) ? limit : 50;
    const skip = (Number.isFinite(page) ? page - 1 : 0) * take;

    const where = { status: status ? String(status) : undefined };
    const [events, total] = await Promise.all([
      prisma.workflowEvent.findMany({
        where,
        include: { lead: true },
        orderBy: { createdAt: "desc" },
        take,
        skip,
      }),
      prisma.workflowEvent.count({ where }),
    ]);
    return res.json({ events, total });
  },

  async publish(req: Request, res: Response) {
    const workflowId = Array.isArray(req.params.workflowId) ? req.params.workflowId[0] : req.params.workflowId;
    const workflow = await workflowRepository.publishWorkflow(workflowId);
    if (!workflow) return res.status(404).json({ message: "Workflow not found" });
    return res.json({ workflow });
  },

  async createVersion(req: Request, res: Response) {
    const workflowId = Array.isArray(req.params.workflowId) ? req.params.workflowId[0] : req.params.workflowId;
    const workflow = await workflowRepository.createVersionFromWorkflow(workflowId);
    if (!workflow) return res.status(404).json({ message: "Workflow not found" });
    return res.status(201).json({ workflow });
  },

  async requeueDeadLetter(req: Request, res: Response) {
    const eventId = Array.isArray(req.params.eventId) ? req.params.eventId[0] : req.params.eventId;
    const result = await requeueDeadLetterEvent(eventId);
    if (!result.ok) {
      const status = result.reason === "not_found" ? 404 : 400;
      return res.status(status).json({ message: `Requeue failed: ${result.reason}` });
    }
    return res.json({ message: "Event requeued", mode: result.mode });
  },
};

