import { Controller, Get, Param, Query } from "@nestjs/common";
import { WorkflowRunRepository } from "../store/repositories/workflowRunRepository";

@Controller("workflow")
export class WorkflowController {
  constructor(private readonly runRepo: WorkflowRunRepository) {}

  @Get("runs/:id")
  async getRun(@Param("id") id: string) {
    const run = await this.runRepo.getById(id);
    return { run: run ?? null };
  }

  @Get("runs")
  async listRuns(@Query("leadId") leadId?: string) {
    if (!leadId) return { runs: [] };
    const runs = await this.runRepo.listByLeadId(leadId);
    return { runs };
  }
}

