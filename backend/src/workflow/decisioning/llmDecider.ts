import { Injectable } from "@nestjs/common";
import OpenAI from "openai";
import { randomUUID } from "node:crypto";
import { ActionPlan, ActionPlanSchema, Lead, LeadEvent, WorkflowDefinition } from "@iw/shared";
import type { DecideInput, WorkflowDecider } from "./decisionInterfaces";
import { FallbackDecider } from "./fallbackDecider";

function buildPrompt(input: DecideInput): string {
  const { lead, event, workflow, candidateStepIds } = input;
  return [
    "You are an automation planner for lead workflows.",
    "Return ONLY valid JSON matching this schema:",
    JSON.stringify(
      {
        id: "string",
        selectedSteps: [{ stepId: "string", paramsOverride: { anyKey: "string|number|boolean|null" } }],
        trace: [{ at: "ISO-8601 datetime", message: "string" }],
      },
      null,
      2,
    ),
    "",
    "Rules:",
    "- stepId MUST be one of the provided candidateStepIds",
    "- selectedSteps length must be 1 to 3",
    "- keep trace short",
    "",
    `workflow: ${JSON.stringify({ id: workflow.id, name: workflow.name, version: workflow.version }, null, 2)}`,
    `lead: ${JSON.stringify(lead, null, 2)}`,
    `event: ${JSON.stringify(event, null, 2)}`,
    `candidateStepIds: ${JSON.stringify(candidateStepIds, null, 2)}`,
  ].join("\n");
}

@Injectable()
export class LlmDecider implements WorkflowDecider {
  private readonly client: OpenAI | null;
  private readonly model: string;
  private readonly fallback = new FallbackDecider();

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    this.client = apiKey ? new OpenAI({ apiKey }) : null;
    this.model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  }

  async decide(input: DecideInput): Promise<ActionPlan> {
    if (!this.client) {
      return this.fallback.decide(input);
    }

    const timeoutMs = process.env.LLM_TIMEOUT_MS ? Number(process.env.LLM_TIMEOUT_MS) : 8000;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const prompt = buildPrompt(input);

      // JSON-only response: we still validate strictly with Zod.
      const resp = await this.client.chat.completions.create(
        {
          model: this.model,
          messages: [
            { role: "system", content: "You output ONLY valid JSON." },
            { role: "user", content: prompt },
          ],
          response_format: { type: "json_object" },
        },
        { signal: controller.signal },
      );

      const text = resp.choices?.[0]?.message?.content ?? "";
      const parsed = JSON.parse(text);
      const validated = ActionPlanSchema.parse(parsed);

      // Guardrail: ensure LLM only picked from candidates.
      const allowed = new Set(input.candidateStepIds);
      for (const s of validated.selectedSteps) {
        if (!allowed.has(s.stepId)) {
          throw new Error(`LLM selected disallowed stepId: ${s.stepId}`);
        }
      }

      // Ensure id exists even if model omitted it
      if (!validated.id) {
        return ActionPlanSchema.parse({ ...validated, id: randomUUID() });
      }

      return validated;
    } catch (err: any) {
      return ActionPlanSchema.parse({
        ...(await this.fallback.decide(input)),
        trace: [
          { at: new Date().toISOString(), message: `LlmDecider failed: ${err?.message ?? String(err)}` },
        ],
      });
    } finally {
      clearTimeout(timeout);
    }
  }
}

