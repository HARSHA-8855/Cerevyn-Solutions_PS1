import { ConditionEvaluator } from "./conditionEvaluator";

describe("ConditionEvaluator", () => {
  const evaluator = new ConditionEvaluator();

  it("evaluates interestLevel condition correctly", () => {
    const result = evaluator.evaluate("lead.interestLevel >= 7", {
      lead: { interestLevel: 8 },
      event: {},
    });
    expect(result).toBe(true);
  });

  it("evaluates status_changed condition correctly", () => {
    const result = evaluator.evaluate(
      "event.type == 'status_changed' && event.payload.toStatus == 'Qualified'",
      {
        lead: { interestLevel: 3 },
        event: { type: "status_changed", payload: { toStatus: "Qualified" } },
      },
    );
    expect(result).toBe(true);
  });

  it("rejects unsafe expression", () => {
    expect(() =>
      evaluator.evaluate("lead.interestLevel >= 7; process.exit()", {
        lead: { interestLevel: 10 },
        event: {},
      }),
    ).toThrow(/Unsafe condition expression token/);
  });
});

