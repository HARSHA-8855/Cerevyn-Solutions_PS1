import { Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { Lead, LeadSchema } from "@iw/shared";
import { JsonFileStore } from "../fileStore/jsonFileStore";

type LeadsFile = {
  leadsById: Record<string, Lead>;
};

const defaultLeadsFile: LeadsFile = { leadsById: {} };

@Injectable()
export class LeadRepository {
  private readonly fileName = "leads.json";

  constructor(private readonly store: JsonFileStore) {}

  async create(input: Omit<Lead, "id" | "createdAt" | "updatedAt">): Promise<Lead> {
    const now = new Date().toISOString();
    const lead: Lead = LeadSchema.parse({
      ...input,
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    });

    await this.store.update(this.fileName, defaultLeadsFile, (current) => {
      current.leadsById[lead.id] = lead;
      return current;
    });

    return lead;
  }

  async getById(id: string): Promise<Lead | undefined> {
    const data = await this.store.read(this.fileName, defaultLeadsFile);
    const lead = data.leadsById[id];
    return lead ? LeadSchema.parse(lead) : undefined;
  }

  async list(): Promise<Lead[]> {
    const data = await this.store.read(this.fileName, defaultLeadsFile);
    return Object.values(data.leadsById).map((l) => LeadSchema.parse(l));
  }

  async updateStatus(id: string, status: string): Promise<Lead> {
    const updated = await this.store.update(this.fileName, defaultLeadsFile, (current) => {
      const existing = current.leadsById[id];
      if (!existing) throw new Error(`Lead not found: ${id}`);
      const next = LeadSchema.parse({
        ...existing,
        status,
        updatedAt: new Date().toISOString(),
      });
      current.leadsById[id] = next;
      return current;
    });
    return LeadSchema.parse(updated.leadsById[id]);
  }
}
