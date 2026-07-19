import { readFileSync } from "node:fs";
import * as core from "@actions/core";
import * as github from "@actions/github";
import { scanCss } from "./scan.js";
import { buildSummaryTable, totalViolations, type FileFindings } from "./summary.js";

async function run(): Promise<void> {
  try {
    const token = core.getInput("github-token", { required: true });
    const extensions = core
      .getInput("extensions")
      .split(",")
      .map((e) => e.trim())
      .filter(Boolean);
    const failOnViolation = core.getBooleanInput("fail-on-violation");

    const context = github.context;
    const pullRequest = context.payload.pull_request;
    if (!pullRequest) {
      core.info("Not a pull_request event — nothing to scan.");
      return;
    }

    const octokit = github.getOctokit(token);
    const { data: prFiles } = await octokit.rest.pulls.listFiles({
      owner: context.repo.owner,
      repo: context.repo.repo,
      pull_number: pullRequest.number,
      per_page: 100,
    });

    const targetFiles = prFiles.filter(
      (f) => f.status !== "removed" && extensions.some((ext) => f.filename.endsWith(ext)),
    );

    const results: FileFindings[] = targetFiles.map((file) => ({
      file: file.filename,
      findings: scanCss(readFileSync(file.filename, "utf-8")),
    }));

    for (const { file, findings } of results) {
      for (const finding of findings) {
        core.warning(finding.message, { file, startLine: finding.line });
      }
    }

    const total = totalViolations(results);
    core.setOutput("violation-count", String(total));

    const table = buildSummaryTable(results);
    await core.summary
      .addHeading("Design token audit")
      .addRaw(total === 0 ? "No hardcoded design values found." : `Found ${total} hardcoded value(s):`)
      .addTable(table)
      .write();

    if (failOnViolation && total > 0) {
      core.setFailed(`${total} hardcoded design value(s) found — see the job summary.`);
    }
  } catch (err) {
    core.setFailed((err as Error).message);
  }
}

run();
