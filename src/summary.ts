import type { Finding } from "./scan.js";

export interface FileFindings {
  file: string;
  findings: Finding[];
}

/** Builds the markdown Job Summary table rows: header row + one row per finding. */
export function buildSummaryTable(fileFindings: FileFindings[]): string[][] {
  const header = ["File", "Line", "Rule", "Value"];
  const rows = fileFindings.flatMap(({ file, findings }) =>
    findings.map((f) => [file, String(f.line), f.rule, f.match]),
  );
  return [header, ...rows];
}

export function totalViolations(fileFindings: FileFindings[]): number {
  return fileFindings.reduce((sum, f) => sum + f.findings.length, 0);
}
