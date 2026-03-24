"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FallbackDecider = void 0;
const node_crypto_1 = require("node:crypto");
const shared_1 = require("@iw/shared");
class FallbackDecider {
    async decide(input) {
        const selected = input.candidateStepIds.slice(0, 1);
        return shared_1.ActionPlanSchema.parse({
            id: (0, node_crypto_1.randomUUID)(),
            selectedSteps: selected.map((stepId) => ({ stepId })),
            trace: [{ at: new Date().toISOString(), message: "FallbackDecider: selected first candidate step." }],
        });
    }
}
exports.FallbackDecider = FallbackDecider;
