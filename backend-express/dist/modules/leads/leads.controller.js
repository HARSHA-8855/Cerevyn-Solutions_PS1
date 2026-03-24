"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.leadsController = void 0;
const node_crypto_1 = require("node:crypto");
const leads_schema_1 = require("./leads.schema");
const leads_service_1 = require("./leads.service");
const workflow_queue_1 = require("../workflows/workflow.queue");
function hashObject(input) {
    return (0, node_crypto_1.createHash)("sha256").update(JSON.stringify(input)).digest("hex");
}
exports.leadsController = {
    async create(req, res) {
        const payload = leads_schema_1.createLeadSchema.parse(req.body);
        const lead = await leads_service_1.leadsService.createLead(payload);
        const workflowDispatch = await (0, workflow_queue_1.dispatchWorkflowEvent)({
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
    async list(_req, res) {
        const q = _req.query;
        const search = Array.isArray(q.search) ? q.search[0] : q.search;
        const status = Array.isArray(q.status) ? q.status[0] : q.status;
        const pageRaw = Array.isArray(q.page) ? q.page[0] : q.page;
        const pageSizeRaw = Array.isArray(q.pageSize) ? q.pageSize[0] : q.pageSize;
        const page = pageRaw ? Number(pageRaw) : 1;
        const pageSize = pageSizeRaw ? Number(pageSizeRaw) : 20;
        const result = await leads_service_1.leadsService.listLeads({
            search: search ? String(search) : undefined,
            status: status ? String(status) : undefined,
            page: Number.isFinite(page) ? page : 1,
            pageSize: Number.isFinite(pageSize) ? pageSize : 20,
        });
        return res.json(result);
    },
    async getById(req, res) {
        const leadId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const lead = await leads_service_1.leadsService.getLeadById(leadId);
        if (!lead)
            return res.status(404).json({ message: "Lead not found" });
        return res.json({ lead });
    },
    async updateStatus(req, res) {
        const payload = leads_schema_1.updateLeadStatusSchema.parse(req.body);
        const leadId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const before = await leads_service_1.leadsService.getLeadById(leadId);
        if (!before)
            return res.status(404).json({ message: "Lead not found" });
        const lead = await leads_service_1.leadsService.updateLeadStatus(leadId, payload);
        const workflowDispatch = await (0, workflow_queue_1.dispatchWorkflowEvent)({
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
