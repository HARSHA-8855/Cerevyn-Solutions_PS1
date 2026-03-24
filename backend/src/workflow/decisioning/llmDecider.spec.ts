import { LlmDecider } from "./llmDecider";

describe("LlmDecider", () => {
  const input: any = {
    workflow: { id: "wf1", name: "wf", version: "1", entryStepId: "s1", steps: [] },
    lead: {
      id: "l1",
      name: "A",
      phone: "111",
      status: "New",
      interestLevel: 8,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    event: {
      id: "e1",
      leadId: "l1",
      occurredAt: new Date().toISOString(),
      type: "new_lead",
      payload: { name: "A", phone: "111", status: "New", interestLevel: 8 },
    },
    candidateStepIds: ["stepA", "stepB"],
  };

  it("falls back when API key is missing", async () => {
    const original = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;

    const decider = new LlmDecider();
    const plan = await decider.decide(input);

    expect(plan.selectedSteps.length).toBeGreaterThan(0);
    expect(input.candidateStepIds).toContain(plan.selectedSteps[0].stepId);

    if (original) process.env.OPENAI_API_KEY = original;
  });
});

