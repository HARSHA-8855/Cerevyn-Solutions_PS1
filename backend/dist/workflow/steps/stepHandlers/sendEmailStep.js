"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SendEmailStep = void 0;
const common_1 = require("@nestjs/common");
const renderTemplate_1 = require("../../../common/template/renderTemplate");
let SendEmailStep = class SendEmailStep {
    messagingClient;
    type = "sendEmail";
    constructor(messagingClient) {
        this.messagingClient = messagingClient;
    }
    async execute(input) {
        const { lead, params, event } = input;
        const rendered = (0, renderTemplate_1.renderParams)(params ?? {}, { lead, event });
        const to = String(rendered.to ?? lead.phone);
        const subject = String(rendered.subject ?? `Update for ${lead.name}`);
        const body = String(rendered.body ?? "");
        return this.messagingClient.sendEmail({ to, subject, body });
    }
};
exports.SendEmailStep = SendEmailStep;
exports.SendEmailStep = SendEmailStep = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)("MESSAGING_CLIENT")),
    __metadata("design:paramtypes", [Object])
], SendEmailStep);
