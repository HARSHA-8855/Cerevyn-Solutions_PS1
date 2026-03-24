import { Module } from "@nestjs/common";
import { WorkflowModule } from "./workflow/workflow.module";
import { JsonFileStore } from "./store/fileStore/jsonFileStore";
import { LeadRepository } from "./store/repositories/leadRepository";
import { WorkflowRunRepository } from "./store/repositories/workflowRunRepository";
import { LeadsController } from "./controllers/leads.controller";
import { WorkflowController } from "./controllers/workflow.controller";

@Module({
  imports: [WorkflowModule],
  controllers: [LeadsController, WorkflowController],
  providers: [JsonFileStore, LeadRepository, WorkflowRunRepository],
  exports: [JsonFileStore, LeadRepository, WorkflowRunRepository],
})
export class AppModule {}

