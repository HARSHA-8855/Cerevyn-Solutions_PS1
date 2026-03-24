import fs from "node:fs";
import path from "node:path";
import { Injectable } from "@nestjs/common";
import { WorkflowDefinition, WorkflowDefinitionSchema } from "@iw/shared";

/**
 * Loads workflow definitions from JSON files.
 * v1 keeps it simple: load by file name from `workflows-definitions/`.
 */
@Injectable()
export class WorkflowDefinitionLoader {
  private cache = new Map<string, WorkflowDefinition>();

  loadFromFileSync(fileName: string): WorkflowDefinition {
    if (this.cache.has(fileName)) return this.cache.get(fileName)!;

    const filePath = path.join(process.cwd(), "workflows-definitions", fileName);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Workflow definition file not found: ${filePath}`);
    }

    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw);
    const validated = WorkflowDefinitionSchema.parse(parsed);
    this.cache.set(fileName, validated);
    return validated;
  }
}

