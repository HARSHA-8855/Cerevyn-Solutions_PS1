import { WorkflowRunner } from "./workflowRunner";
import { ConditionEvaluator } from "../conditions/conditionEvaluator";
import { StepRegistry } from "../steps/stepRegistry";

describe("WorkflowRunner", () => {
  it("runs selected steps in order and records completion", async () => {
    const registry = new StepRegistry();
    const calls: string[] = [];

    registry.register({
      type: "updateCrm",
      async execute() {
        calls.push("updateCrm");
        return { ok: true };
      },
    } as any);

    registry.register({
      type: "sendSms",
      async execute() {
        calls.push("sendSms");
        return { ok: true };
      },
    } as any);

    const runner = new WorkflowRunner(new ConditionEvaluator(), registry);

    const workflow: any = {
      id: "wf1",
      name: "WF",
      version: "1",
      entryStepId: "step1",
      steps: [
        { id: "step1", type: "updateCrm", whenExpression: "true", params: {} },
        { id: "step2", type: "sendSms", whenExpression: "lead.interestLevel < 7", params: {} },
      ],
    };

    const lead: any = {
      id: "l1",
      name: "A",
      phone: "111",
      status: "New",
      interestLevel: 5,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const event: any = {
      id: "e1",
      leadId: "l1",
      occurredAt: new Date().toISOString(),
      type: "new_lead",
      payload: { name: "A", phone: "111", status: "New", interestLevel: 5 },
    };

    const actionPlan: any = {
      id: "plan1",
      selectedSteps: [{ stepId: "step1" }, { stepId: "step2" }],
      trace: [],
    };

    const run = await runner.run({ workflow, lead, event, actionPlan });

    expect(run.status).toBe("completed");
    expect(run.completedStepIds).toEqual(["step1", "step2"]);
    expect(calls).toEqual(["updateCrm", "sendSms"]);
    expect(run.executedSteps).toHaveLength(2);
  });
});

