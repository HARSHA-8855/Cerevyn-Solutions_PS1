import { WorkflowDefinition } from "./workflow.schema";
import { evaluateCondition } from "./workflow.utils";

type DecisionContext = {
  lead: {
    id: string;
    name: string;
    phone: string;
    status: string;
    interestLevel: number;
  };
  event: {
    type: "new_lead" | "status_changed";
    metadata: Record<string, unknown>;
  };
};

export type LeadDecision = {
  score: number;
  segment: "hot" | "warm" | "cold";
};

export async function computeLeadDecision(
  definition: WorkflowDefinition,
  context: DecisionContext,
): Promise<LeadDecision> {
  let score = 0;
  for (const rule of definition.settings.scoring.rules) {
    const match = await evaluateCondition(rule.expression, context as unknown as Record<string, unknown>);
    if (match) score += rule.points;
  }

  const hotThreshold = definition.settings.scoring.hotThreshold;
  const coldThreshold = definition.settings.scoring.coldThreshold;

  let segment: LeadDecision["segment"] = "warm";
  if (score >= hotThreshold) segment = "hot";
  else if (score <= coldThreshold) segment = "cold";

  return { score, segment };
}

