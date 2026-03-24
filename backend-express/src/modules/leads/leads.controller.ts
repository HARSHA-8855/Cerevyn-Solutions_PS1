import { Request, Response } from "express";
import { createHash } from "node:crypto";
import { createLeadSchema, updateLeadStatusSchema } from "./leads.schema";
import { leadsService } from "./leads.service";
import { dispatchWorkflowEvent } from "../workflows/workflow.queue";

function hashObject(input: unknown) {
  return createHash("sha256").update(JSON.stringify(input)).digest("hex");
}

export const leadsController = {
  async create(req: Request, res: Response) {
    const payload = createLeadSchema.parse(req.body);
    const lead = await leadsService.createLead(payload);
    const workflowDispatch = await dispatchWorkflowEvent({
      idempotencyKey: `new_lead:${lead.id}:${hashObject(payload)}`,
      event: "new_lead",
      lead: {
        id: lead.id,
        name: lead.name,
        phone: lead.phone,
        status: lead.status,
        interestLevel: lead.interestLevel,
      },
    });
    return res.status(201).json({ lead, workflowDispatch });
  },

  async list(_req: Request, res: Response) {
    const q = _req.query;
    const search = Array.isArray(q.search) ? q.search[0] : q.search;
    const status = Array.isArray(q.status) ? q.status[0] : q.status;
    const pageRaw = Array.isArray(q.page) ? q.page[0] : q.page;
    const pageSizeRaw = Array.isArray(q.pageSize) ? q.pageSize[0] : q.pageSize;
    const page = pageRaw ? Number(pageRaw) : 1;
    const pageSize = pageSizeRaw ? Number(pageSizeRaw) : 20;

    const result = await leadsService.listLeads({
      search: search ? String(search) : undefined,
      status: status ? String(status) : undefined,
      page: Number.isFinite(page) ? page : 1,
      pageSize: Number.isFinite(pageSize) ? pageSize : 20,
    });
    return res.json(result);
  },

  async getById(req: Request, res: Response) {
    const leadId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const lead = await leadsService.getLeadById(leadId);
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    return res.json({ lead });
  },

  async updateStatus(req: Request, res: Response) {
    const payload = updateLeadStatusSchema.parse(req.body);
    const leadId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const before = await leadsService.getLeadById(leadId);
    if (!before) return res.status(404).json({ message: "Lead not found" });
    const lead = await leadsService.updateLeadStatus(leadId, payload);
    const workflowDispatch = await dispatchWorkflowEvent({
      idempotencyKey: `status_changed:${lead.id}:${before.status}->${lead.status}`,
      event: "status_changed",
      lead: {
        id: lead.id,
        name: lead.name,
        phone: lead.phone,
        status: lead.status,
        interestLevel: lead.interestLevel,
      },
      metadata: {
        fromStatus: before.status,
        toStatus: lead.status,
      },
    });
    return res.json({ lead, workflowDispatch });
  },
};

