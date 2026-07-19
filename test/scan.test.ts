import { describe, expect, it } from "vitest";
import { scanCss } from "../src/scan.js";

describe("scanCss", () => {
  it("flags a hardcoded hex color used as a property value", () => {
    const findings = scanCss(".btn {\n  color: #ffffff;\n}\n");
    expect(findings).toEqual([
      {
        line: 2,
        match: "#ffffff",
        rule: "hardcoded-color",
        message: expect.stringContaining("#ffffff"),
      },
    ]);
  });

  it("flags a hardcoded px value used as a property value", () => {
    const findings = scanCss(".card {\n  padding: 16px;\n}\n");
    expect(findings).toEqual([
      {
        line: 2,
        match: "16px",
        rule: "hardcoded-spacing",
        message: expect.stringContaining("16px"),
      },
    ]);
  });

  it("does not flag a custom-property (token) definition", () => {
    const findings = scanCss(":root {\n  --color-brand-500: #5b8def;\n  --spacing-sm: 4px;\n}\n");
    expect(findings).toEqual([]);
  });

  it("does not flag a value that already references a token via var()", () => {
    const findings = scanCss(".btn {\n  color: var(--color-brand-500);\n  padding: var(--spacing-sm, 4px);\n}\n");
    expect(findings).toEqual([]);
  });

  it("reports multiple findings on the same line with correct line numbers", () => {
    const findings = scanCss("a {}\n.card {\n  border: 1px solid #cccccc;\n}\n");
    expect(findings).toHaveLength(2);
    expect(findings.every((f) => f.line === 3)).toBe(true);
  });
});
