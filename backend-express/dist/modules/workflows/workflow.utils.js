"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.evaluateCondition = evaluateCondition;
exports.renderTemplateString = renderTemplateString;
exports.renderParams = renderParams;
const jexl_1 = __importDefault(require("jexl"));
async function evaluateCondition(condition, context) {
    const result = await jexl_1.default.eval(condition, context);
    return Boolean(result);
}
function getNestedValue(source, path) {
    return path.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), source);
}
function renderTemplateString(template, context) {
    return template.replace(/\{\{\s*([^}\s]+)\s*\}\}/g, (_match, rawPath) => {
        const value = getNestedValue(context, String(rawPath));
        return value == null ? "" : String(value);
    });
}
function renderParams(params, context) {
    const output = {};
    for (const [key, value] of Object.entries(params)) {
        if (typeof value === "string") {
            output[key] = renderTemplateString(value, context);
        }
        else {
            output[key] = value;
        }
    }
    return output;
}
