"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const routes_1 = require("./routes");
const errorHandler_1 = require("./middlewares/errorHandler");
const security_middleware_1 = require("./middlewares/security.middleware");
function createApp() {
    const app = (0, express_1.default)();
    (0, security_middleware_1.applySecurityMiddleware)(app);
    app.use("/api/v1", routes_1.apiRouter);
    app.use(errorHandler_1.errorHandler);
    return app;
}
