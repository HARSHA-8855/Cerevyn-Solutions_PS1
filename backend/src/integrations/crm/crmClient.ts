import type { Lead } from "@iw/shared";

export type CRMUpdate = Record<string, unknown>;

export interface CRMClient {
  upsertLead(lead: Lead): Promise<void>;
  updateLead(leadId: string, updates: CRMUpdate): Promise<unknown>;
  getLead(leadId: string): Promise<unknown | undefined>;
}

