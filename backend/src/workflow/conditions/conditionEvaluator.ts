import { assertSafeConditionExpression } from "./conditionDSL";
import { Injectable } from "@nestjs/common";

type ConditionContext = {
  lead: any;
  event: any;
};

@Injectable()
export class ConditionEvaluator {
  evaluate(expression: string, context: ConditionContext): boolean {
    assertSafeConditionExpression(expression);

    // Expression is expected to be a boolean expression like:
    // `lead.interestLevel >= 7` or `event.payload.toStatus == "Qualified"`.
    // We evaluate in-process for v1; later swap to a proper expression engine.
    const fn = new Function("lead", "event", `"use strict"; return (${expression});`);
    const result = fn(context.lead, context.event);
    return Boolean(result);
  }
}

