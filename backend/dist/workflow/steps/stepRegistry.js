"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StepRegistry = void 0;
const common_1 = require("@nestjs/common");
let StepRegistry = class StepRegistry {
    handlers = new Map();
    register(handler) {
        this.handlers.set(handler.type, handler);
    }
    getHandler(type) {
        const handler = this.handlers.get(type);
        if (!handler) {
            throw new Error(`No handler registered for step type "${type}". ` +
                `Integrations/stepHandlers for that type must be wired in.`);
        }
        return handler;
    }
};
exports.StepRegistry = StepRegistry;
exports.StepRegistry = StepRegistry = __decorate([
    (0, common_1.Injectable)()
], StepRegistry);
