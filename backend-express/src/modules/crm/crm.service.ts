import { randomUUID } from "node:crypto";
import { CrmLeadInput, CrmLeadUpdateInput } from "./crm.schema";

type CrmLeadRecord = {
  id: string;
  externalId?: string;
  name: string;
  phone: string;
  email?: string;
  status: string;
  interestLevel: number;
  source?: string;
  createdAt: string;
  updatedAt: string;
};

const crmStore = new Map<string, CrmLeadRecord>();

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const crmService = {
  async createLead(payload: CrmLeadInput) {
    await wait(120);
    const now = new Date().toISOString();
    const record: CrmLeadRecord = {
      id: randomUUID(),
      ...payload,
      createdAt: now,
      updatedAt: now,
    };
    crmStore.set(record.id, record);
    return record;
  },

  async updateLead(id: string, payload: CrmLeadUpdateInput) {
    await wait(120);
    const existing = crmStore.get(id);
    if (!existing) return null;
    const updated: CrmLeadRecord = {
      ...existing,
      ...payload,
      updatedAt: new Date().toISOString(),
    };
    crmStore.set(id, updated);
    return updated;
  },

  async getLead(id: string) {
    await wait(80);
    return crmStore.get(id) ?? null;
  },
};

