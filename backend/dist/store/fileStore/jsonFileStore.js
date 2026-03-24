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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JsonFileStore = void 0;
const promises_1 = __importDefault(require("node:fs/promises"));
const node_path_1 = __importDefault(require("node:path"));
const common_1 = require("@nestjs/common");
let JsonFileStore = class JsonFileStore {
    baseDir;
    locks = new Map();
    constructor() {
        this.baseDir = node_path_1.default.join(process.cwd(), "data");
    }
    async ensureBaseDir() {
        await promises_1.default.mkdir(this.baseDir, { recursive: true });
    }
    filePath(fileName) {
        return node_path_1.default.join(this.baseDir, fileName);
    }
    async withLock(key, fn) {
        const prev = this.locks.get(key) ?? Promise.resolve();
        let release;
        const next = new Promise((resolve) => (release = resolve));
        this.locks.set(key, prev.then(() => next));
        await prev;
        try {
            return await fn();
        }
        finally {
            release();
            // Best-effort cleanup. (Avoids unbounded lock map growth for many file names.)
            if (this.locks.get(key) === prev.then(() => next)) {
                this.locks.delete(key);
            }
        }
    }
    async read(fileName, defaultValue) {
        await this.ensureBaseDir();
        const filePath = this.filePath(fileName);
        try {
            const raw = await promises_1.default.readFile(filePath, "utf8");
            return JSON.parse(raw);
        }
        catch (err) {
            if (err?.code === "ENOENT")
                return defaultValue;
            throw err;
        }
    }
    async write(fileName, value) {
        await this.ensureBaseDir();
        const filePath = this.filePath(fileName);
        const tmpPath = `${filePath}.${Date.now()}.tmp`;
        const serialized = JSON.stringify(value, null, 2);
        await promises_1.default.writeFile(tmpPath, serialized, "utf8");
        await promises_1.default.rename(tmpPath, filePath);
    }
    async update(fileName, defaultValue, updater) {
        return this.withLock(fileName, async () => {
            const current = await this.read(fileName, defaultValue);
            const next = updater(current);
            await this.write(fileName, next);
            return next;
        });
    }
};
exports.JsonFileStore = JsonFileStore;
exports.JsonFileStore = JsonFileStore = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], JsonFileStore);
