import { describe, expect, it } from "vitest";
import { buildSummaryTable, totalViolations } from "../src/summary.js";

describe("totalViolations", () => {
  it("sums findings across files", () => {
    const total = totalViolations([
      { file: "a.css", findings: [{ line: 1, match: "#fff", rule: "hardcoded-color", message: "" }] },
      {
        file: "b.css",
        findings: [
          { line: 2, match: "16px", rule: "hardcoded-spacing", message: "" },
          { line: 3, match: "8px", rule: "hardcoded-spacing", message: "" },
        ],
      },
    ]);
    expect(total).toBe(3);
  });

  it("returns 0 for no findings", () => {
    expect(totalViolations([{ file: "a.css", findings: [] }])).toBe(0);
  });
});

describe("buildSummaryTable", () => {
  it("builds a header row plus one row per finding", () => {
    const table = buildSummaryTable([
      { file: "a.css", findings: [{ line: 5, match: "#fff", rule: "hardcoded-color", message: "" }] },
    ]);
    expect(table[0]).toEqual(["File", "Line", "Rule", "Value"]);
    expect(table[1]).toEqual(["a.css", "5", "hardcoded-color", "#fff"]);
  });

  it("returns only the header row when there are no findings", () => {
    const table = buildSummaryTable([{ file: "a.css", findings: [] }]);
    expect(table).toHaveLength(1);
  });
});
