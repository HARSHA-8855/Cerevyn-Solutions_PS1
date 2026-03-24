"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockMessagingClient = void 0;
const common_1 = require("@nestjs/common");
let MockMessagingClient = class MockMessagingClient {
    logs = [];
    async sendEmail(message) {
        const messageId = `email_${Math.random().toString(16).slice(2)}`;
        this.logs.push({ kind: "email", message, messageId, sentAt: new Date().toISOString() });
        return { messageId };
    }
    async sendSms(message) {
        const messageId = `sms_${Math.random().toString(16).slice(2)}`;
        this.logs.push({ kind: "sms", message, messageId, sentAt: new Date().toISOString() });
        return { messageId };
    }
    // For debugging/testing. Later persistence task can store these logs properly.
    getLogs() {
        return this.logs;
    }
};
exports.MockMessagingClient = MockMessagingClient;
exports.MockMessagingClient = MockMessagingClient = __decorate([
    (0, common_1.Injectable)()
], MockMessagingClient);
