import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { z } from "zod";
import { LeadEventSchema } from "@iw/shared";
import { LeadRepository } from "../store/repositories/leadRepository";
import { WorkflowRunRepository } from "../store/repositories/workflowRunRepository";
import { WorkflowDefinitionLoader } from "../workflow/engine/workflowEngine";
import { WorkflowRunner } from "../workflow/engine/workflowRunner";
import { LlmDecider } from "../workflow/decisioning/llmDecider";
import { randomUUID } from "node:crypto";

const CreateLeadDtoSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  status: z.string().min(1),
  interestLevel: z.number().int().min(0).max(10),
});

const UpdateLeadStatusDtoSchema = z.object({
  status: z.string().min(1),
});

@Controller("leads")
export class LeadsController {
  constructor(
    private readonly leadRepo: LeadRepository,
    private readonly runRepo: WorkflowRunRepository,
    private readonly workflowLoader: WorkflowDefinitionLoader,
    private readonly workflowRunner: WorkflowRunner,
    private readonly decider: LlmDecider,
  ) {}

  @Post()
  async createLead(@Body() body: unknown) {
    const dto = CreateLeadDtoSchema.parse(body);
    const lead = await this.leadRepo.create(dto);

    const event = LeadEventSchema.parse({
      id: randomUUID(),
      leadId: lead.id,
      occurredAt: new Date().toISOString(),
      type: "new_lead",
      payload: dto,
    });

    const workflow = this.workflowLoader.loadFromFileSync("leads-onboarding-v1.json");
    const candidateStepIds = workflow.steps.map((s) => s.id);
    const actionPlan = await this.decider.decide({ workflow, lead, event, candidateStepIds });
    const run = await this.workflowRunner.run({ workflow, lead, event, actionPlan });
    await this.runRepo.upsert(run);

    return { lead, event, actionPlan, run };
  }

  @Get()
  async listLeads() {
    return { leads: await this.leadRepo.list() };
  }

  @Get(":id")
  async getLead(@Param("id") id: string) {
    const lead = await this.leadRepo.getById(id);
    if (!lead) return { lead: null };
    const runs = await this.runRepo.listByLeadId(id);
    return { lead, runs };
  }

  @Post(":id/status")
  async updateStatus(@Param("id") id: string, @Body() body: unknown) {
    const dto = UpdateLeadStatusDtoSchema.parse(body);
    const before = await this.leadRepo.getById(id);
    if (!before) {
      return { error: "Lead not found" };
    }

    const lead = await this.leadRepo.updateStatus(id, dto.status);
    const event = LeadEventSchema.parse({
      id: randomUUID(),
      leadId: lead.id,
      occurredAt: new Date().toISOString(),
      type: "status_changed",
      payload: { fromStatus: before.status, toStatus: lead.status },
    });

    const workflow = this.workflowLoader.loadFromFileSync("leads-onboarding-v1.json");
    const candidateStepIds = workflow.steps.map((s) => s.id);
    const actionPlan = await this.decider.decide({ workflow, lead, event, candidateStepIds });
    const run = await this.workflowRunner.run({ workflow, lead, event, actionPlan });
    await this.runRepo.upsert(run);

    return { lead, event, actionPlan, run };
  }
}

