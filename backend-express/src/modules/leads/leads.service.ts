import { CreateLeadInput, UpdateLeadStatusInput } from "./leads.schema";
import { leadsRepository } from "./leads.repository";

export const leadsService = {
  createLead(payload: CreateLeadInput) {
    return leadsRepository.create(payload);
  },

  async listLeads(params?: { search?: string; status?: string; page?: number; pageSize?: number }) {
    const [leads, total] = await Promise.all([
      leadsRepository.findAll(params),
      leadsRepository.countAll(params),
    ]);
    return { leads, total };
  },

  async getLeadById(id: string) {
    return leadsRepository.findById(id);
  },

  updateLeadStatus(id: string, payload: UpdateLeadStatusInput) {
    return leadsRepository.updateStatus(id, payload);
  },
};

