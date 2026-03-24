import { Injectable } from "@nestjs/common";
import type { Lead } from "@iw/shared";
import { CRMClient, CRMUpdate } from "./crmClient";

type CrmRecord = {
  leadId: string;
  data: Record<string, unknown>;
};

@Injectable()
export class MockCRMClient implements CRMClient {
  private readonly records = new Map<string, CrmRecord>();

  async upsertLead(lead: Lead): Promise<void> {
    const existing = this.records.get(lead.id);
    if (existing) {
      existing.data = { ...existing.data, ...lead };
      return;
    }

    this.records.set(lead.id, {
      leadId: lead.id,
      data: { ...lead },
    });
  }

  async updateLead(leadId: string, updates: CRMUpdate): Promise<unknown> {
    const existing = this.records.get(leadId);
    if (!existing) {
      this.records.set(leadId, { leadId, data: { ...updates } });
      return updates;
    }
    existing.data = { ...existing.data, ...updates };
    return updates;
  }

  async getLead(leadId: string): Promise<unknown | undefined> {
    return this.records.get(leadId)?.data;
  }
}

