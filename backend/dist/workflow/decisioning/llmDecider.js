"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LlmDecider = void 0;
const common_1 = require("@nestjs/common");
const openai_1 = __importDefault(require("openai"));
const node_crypto_1 = require("node:crypto");
const shared_1 = require("@iw/shared");
const fallbackDecider_1 = require("./fallbackDecider");
function buildPrompt(input) {
    const { lead, event, workflow, candidateStepIds } = input;
    return [
        "You are an automation planner for lead workflows.",
        "Return ONLY valid JSON matching this schema:",
        JSON.stringify({
            id: "string",
            selectedSteps: [{ stepId: "string", paramsOverride: { anyKey: "string|number|boolean|null" } }],
            trace: [{ at: "ISO-8601 datetime", message: "string" }],
        }, null, 2),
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
let LlmDecider = class LlmDecider {
    client;
    model;
    fallback = new fallbackDecider_1.FallbackDecider();
    constructor() {
        const apiKey = process.env.OPENAI_API_KEY;
        this.client = apiKey ? new openai_1.default({ apiKey }) : null;
        this.model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
    }
    async decide(input) {
        if (!this.client) {
            return this.fallback.decide(input);
        }
        const timeoutMs = process.env.LLM_TIMEOUT_MS ? Number(process.env.LLM_TIMEOUT_MS) : 8000;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const prompt = buildPrompt(input);
            // JSON-only response: we still validate strictly with Zod.
            const resp = await this.client.chat.completions.create({
                model: this.model,
                messages: [
                    { role: "system", content: "You output ONLY valid JSON." },
                    { role: "user", content: prompt },
                ],
                response_format: { type: "json_object" },
            }, { signal: controller.signal });
            const text = resp.choices?.[0]?.message?.content ?? "";
            const parsed = JSON.parse(text);
            const validated = shared_1.ActionPlanSchema.parse(parsed);
            // Guardrail: ensure LLM only picked from candidates.
            const allowed = new Set(input.candidateStepIds);
            for (const s of validated.selectedSteps) {
                if (!allowed.has(s.stepId)) {
                    throw new Error(`LLM selected disallowed stepId: ${s.stepId}`);
                }
            }
            // Ensure id exists even if model omitted it
            if (!validated.id) {
                return shared_1.ActionPlanSchema.parse({ ...validated, id: (0, node_crypto_1.randomUUID)() });
            }
            return validated;
        }
        catch (err) {
            return shared_1.ActionPlanSchema.parse({
                ...(await this.fallback.decide(input)),
                trace: [
                    { at: new Date().toISOString(), message: `LlmDecider failed: ${err?.message ?? String(err)}` },
                ],
            });
        }
        finally {
            clearTimeout(timeout);
        }
    }
};
exports.LlmDecider = LlmDecider;
exports.LlmDecider = LlmDecider = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], LlmDecider);
