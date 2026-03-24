import { Injectable } from "@nestjs/common";
import { WorkflowDefinition, Lead, LeadEvent, WorkflowStepDefinition, WorkflowStepType } from "@iw/shared";

export type StepExecuteInput = {
  lead: Lead;
  event: LeadEvent;
  workflow: WorkflowDefinition;
  step: WorkflowStepDefinition;
  params: Record<string, any>;
  run: any; // workflow runner run object (typed in shared; kept loose to avoid circular deps)
};

export interface WorkflowStepHandler {
  readonly type: WorkflowStepType;
  execute(input: StepExecuteInput): Promise<any>;
}

@Injectable()
export class StepRegistry {
  private readonly handlers = new Map<WorkflowStepType, WorkflowStepHandler>();

  register(handler: WorkflowStepHandler) {
    this.handlers.set(handler.type, handler);
  }

  getHandler(type: WorkflowStepType): WorkflowStepHandler {
    const handler = this.handlers.get(type);
    if (!handler) {
      throw new Error(
        `No handler registered for step type "${type}". ` +
          `Integrations/stepHandlers for that type must be wired in.`
      );
    }
    return handler;
  }
}

