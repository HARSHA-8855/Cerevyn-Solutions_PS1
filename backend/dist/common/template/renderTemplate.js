"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.renderTemplateString = renderTemplateString;
exports.renderParams = renderParams;
function getByPath(obj, path) {
    return path.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}
function renderTemplateString(template, ctx) {
    // Supported placeholders:
    // - {lead.name}, {lead.phone}, {event.payload.toStatus}, etc.
    return template.replace(/\{([^}]+)\}/g, (_, rawPath) => {
        const path = String(rawPath).trim();
        const [root, ...rest] = path.split(".");
        if (!root || rest.length === 0) {
            // If the template is malformed, leave it unchanged.
            return `{${path}}`;
        }
        const rootObj = ctx[root];
        const value = getByPath(rootObj, rest.join("."));
        if (value === undefined || value === null)
            return "";
        return String(value);
    });
}
function renderParams(params, ctx) {
    const out = {};
    for (const [key, value] of Object.entries(params)) {
        if (typeof value === "string")
            out[key] = renderTemplateString(value, ctx);
        else
            out[key] = value;
    }
    return out;
}
