import { randomUUID } from "node:crypto";
import { ActionPlan, ActionPlanSchema } from "@iw/shared";
import type { DecideInput, WorkflowDecider } from "./decisionInterfaces";

export class FallbackDecider implements WorkflowDecider {
  async decide(input: DecideInput): Promise<ActionPlan> {
    const selected = input.candidateStepIds.slice(0, 1);
    return ActionPlanSchema.parse({
      id: randomUUID(),
      selectedSteps: selected.map((stepId) => ({ stepId })),
      trace: [{ at: new Date().toISOString(), message: "FallbackDecider: selected first candidate step." }],
    });
  }
}

