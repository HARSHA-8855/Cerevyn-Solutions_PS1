import fs from "node:fs/promises";
import path from "node:path";
import { Injectable } from "@nestjs/common";

type JsonValue = any;

@Injectable()
export class JsonFileStore {
  private readonly baseDir: string;
  private readonly locks = new Map<string, Promise<void>>();

  constructor() {
    this.baseDir = path.join(process.cwd(), "data");
  }

  private async ensureBaseDir() {
    await fs.mkdir(this.baseDir, { recursive: true });
  }

  private filePath(fileName: string) {
    return path.join(this.baseDir, fileName);
  }

  private async withLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
    const prev = this.locks.get(key) ?? Promise.resolve();

    let release!: () => void;
    const next = new Promise<void>((resolve) => (release = resolve));
    this.locks.set(key, prev.then(() => next));

    await prev;
    try {
      return await fn();
    } finally {
      release();
      // Best-effort cleanup. (Avoids unbounded lock map growth for many file names.)
      if (this.locks.get(key) === prev.then(() => next)) {
        this.locks.delete(key);
      }
    }
  }

  async read<T extends JsonValue>(fileName: string, defaultValue: T): Promise<T> {
    await this.ensureBaseDir();
    const filePath = this.filePath(fileName);
    try {
      const raw = await fs.readFile(filePath, "utf8");
      return JSON.parse(raw) as T;
    } catch (err: any) {
      if (err?.code === "ENOENT") return defaultValue;
      throw err;
    }
  }

  async write<T extends JsonValue>(fileName: string, value: T): Promise<void> {
    await this.ensureBaseDir();
    const filePath = this.filePath(fileName);
    const tmpPath = `${filePath}.${Date.now()}.tmp`;
    const serialized = JSON.stringify(value, null, 2);
    await fs.writeFile(tmpPath, serialized, "utf8");
    await fs.rename(tmpPath, filePath);
  }

  async update<T extends JsonValue>(
    fileName: string,
    defaultValue: T,
    updater: (current: T) => T,
  ): Promise<T> {
    return this.withLock(fileName, async () => {
      const current = await this.read<T>(fileName, defaultValue);
      const next = updater(current);
      await this.write(fileName, next);
      return next;
    });
  }
}

