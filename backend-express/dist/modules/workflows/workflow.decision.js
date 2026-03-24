"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.computeLeadDecision = computeLeadDecision;
const workflow_utils_1 = require("./workflow.utils");
async function computeLeadDecision(definition, context) {
    let score = 0;
    for (const rule of definition.settings.scoring.rules) {
        const match = await (0, workflow_utils_1.evaluateCondition)(rule.expression, context);
        if (match)
            score += rule.points;
    }
    const hotThreshold = definition.settings.scoring.hotThreshold;
    const coldThreshold = definition.settings.scoring.coldThreshold;
    let segment = "warm";
    if (score >= hotThreshold)
        segment = "hot";
    else if (score <= coldThreshold)
        segment = "cold";
    return { score, segment };
}
