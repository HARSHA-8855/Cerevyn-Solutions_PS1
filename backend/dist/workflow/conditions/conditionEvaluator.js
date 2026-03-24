"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConditionEvaluator = void 0;
const conditionDSL_1 = require("./conditionDSL");
const common_1 = require("@nestjs/common");
let ConditionEvaluator = class ConditionEvaluator {
    evaluate(expression, context) {
        (0, conditionDSL_1.assertSafeConditionExpression)(expression);
        // Expression is expected to be a boolean expression like:
        // `lead.interestLevel >= 7` or `event.payload.toStatus == "Qualified"`.
        // We evaluate in-process for v1; later swap to a proper expression engine.
        const fn = new Function("lead", "event", `"use strict"; return (${expression});`);
        const result = fn(context.lead, context.event);
        return Boolean(result);
    }
};
exports.ConditionEvaluator = ConditionEvaluator;
exports.ConditionEvaluator = ConditionEvaluator = __decorate([
    (0, common_1.Injectable)()
], ConditionEvaluator);
