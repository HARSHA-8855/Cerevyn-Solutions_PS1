"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const zod_1 = require("zod");
function errorHandler(err, _req, res, _next) {
    if (err instanceof zod_1.ZodError) {
        return res.status(400).json({
            message: "Validation failed",
            issues: err.issues,
        });
    }
    const message = err instanceof Error ? err.message : "Internal server error";
    return res.status(500).json({ message });
}
