"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkflowDefinitionLoader = void 0;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const common_1 = require("@nestjs/common");
const shared_1 = require("@iw/shared");
/**
 * Loads workflow definitions from JSON files.
 * v1 keeps it simple: load by file name from `workflows-definitions/`.
 */
let WorkflowDefinitionLoader = class WorkflowDefinitionLoader {
    cache = new Map();
    loadFromFileSync(fileName) {
        if (this.cache.has(fileName))
            return this.cache.get(fileName);
        const filePath = node_path_1.default.join(process.cwd(), "workflows-definitions", fileName);
        if (!node_fs_1.default.existsSync(filePath)) {
            throw new Error(`Workflow definition file not found: ${filePath}`);
        }
        const raw = node_fs_1.default.readFileSync(filePath, "utf8");
        const parsed = JSON.parse(raw);
        const validated = shared_1.WorkflowDefinitionSchema.parse(parsed);
        this.cache.set(fileName, validated);
        return validated;
    }
};
exports.WorkflowDefinitionLoader = WorkflowDefinitionLoader;
exports.WorkflowDefinitionLoader = WorkflowDefinitionLoader = __decorate([
    (0, common_1.Injectable)()
], WorkflowDefinitionLoader);
