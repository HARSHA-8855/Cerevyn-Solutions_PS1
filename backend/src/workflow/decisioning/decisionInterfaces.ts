import type { ActionPlan, Lead, LeadEvent, WorkflowDefinition } from "@iw/shared";

export type DecideInput = {
  workflow: WorkflowDefinition;
  lead: Lead;
  event: LeadEvent;
  candidateStepIds: string[];
};

export interface WorkflowDecider {
  decide(input: DecideInput): Promise<ActionPlan>;
}

