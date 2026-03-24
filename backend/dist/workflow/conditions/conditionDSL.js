"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assertSafeConditionExpression = assertSafeConditionExpression;
function assertSafeConditionExpression(expression) {
    // Safety guard for demo purposes: block characters commonly used for code execution.
    // In a production system you'd use a proper expression parser.
    const forbidden = [";", "{", "}", "=>"];
    for (const token of forbidden) {
        if (expression.includes(token)) {
            throw new Error(`Unsafe condition expression token: ${token}`);
        }
    }
    // Allow a conservative set of characters for boolean expressions.
    const allowed = /^[\w\s\.\(\)\>\<\=\!\&\|\+\-\*\/%,'"\[\]]+$/;
    if (!allowed.test(expression)) {
        throw new Error("Condition expression contains unsupported characters");
    }
}
