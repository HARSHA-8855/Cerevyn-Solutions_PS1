import { Request, Response } from "express";
import { crmLeadSchema, crmLeadUpdateSchema } from "./crm.schema";
import { crmService } from "./crm.service";

export const crmController = {
  async createLead(req: Request, res: Response) {
    const payload = crmLeadSchema.parse(req.body);
    const lead = await crmService.createLead(payload);

    return res.status(201).json({
      success: true,
      message: "Lead created in CRM",
      data: lead,
    });
  },

  async updateLead(req: Request, res: Response) {
    const payload = crmLeadUpdateSchema.parse(req.body);
    const leadId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const lead = await crmService.updateLead(leadId, payload);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "CRM lead not found",
      });
    }

    return res.json({
      success: true,
      message: "CRM lead updated",
      data: lead,
    });
  },

  async getLead(req: Request, res: Response) {
    const leadId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const lead = await crmService.getLead(leadId);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "CRM lead not found",
      });
    }

    return res.json({
      success: true,
      message: "CRM lead fetched",
      data: lead,
    });
  },
};

