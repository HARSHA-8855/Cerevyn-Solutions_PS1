import { Injectable } from "@nestjs/common";
import { WorkflowRun, WorkflowRunSchema } from "@iw/shared";
import { JsonFileStore } from "../fileStore/jsonFileStore";

type RunsFile = {
  runsById: Record<string, WorkflowRun>;
  runIdsByLeadId: Record<string, string[]>;
};

const defaultRunsFile: RunsFile = { runsById: {}, runIdsByLeadId: {} };

@Injectable()
export class WorkflowRunRepository {
  private readonly fileName = "workflowRuns.json";

  constructor(private readonly store: JsonFileStore) {}

  async upsert(run: WorkflowRun): Promise<WorkflowRun> {
    const validated = WorkflowRunSchema.parse(run);
    await this.store.update(this.fileName, defaultRunsFile, (current) => {
      current.runsById[validated.id] = validated;
      const list = current.runIdsByLeadId[validated.leadId] ?? [];
      if (!list.includes(validated.id)) list.unshift(validated.id);
      current.runIdsByLeadId[validated.leadId] = list;
      return current;
    });
    return validated;
  }

  async getById(id: string): Promise<WorkflowRun | undefined> {
    const data = await this.store.read(this.fileName, defaultRunsFile);
    const run = data.runsById[id];
    return run ? WorkflowRunSchema.parse(run) : undefined;
  }

  async listByLeadId(leadId: string): Promise<WorkflowRun[]> {
    const data = await this.store.read(this.fileName, defaultRunsFile);
    const ids = data.runIdsByLeadId[leadId] ?? [];
    return ids
      .map((id) => data.runsById[id])
      .filter(Boolean)
      .map((r) => WorkflowRunSchema.parse(r));
  }
}
