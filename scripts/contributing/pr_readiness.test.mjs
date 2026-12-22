import { test } from "node:test";
import assert from "node:assert/strict";
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkReadiness, sections, summary } from "./pr_readiness.mjs";

const body = `## What changed and why
Retain source indices when an earlier memory is filtered out.
## Validation
Focused regression passed locally. Native platforms not tested.
## AI usage
Usage: assisted
Tools and scope: Copilot suggested a test; I reviewed the fix.
## Review
Team review: completed
Review details: Commit abc1234; sequential behavior/data/test/UI passes. Fixed one finding; no live model call.
- [x] I read the final diff and can explain the change and its limitations.
`;
const event = (text = body, extra = {}) => ({ pull_request: { body: text, draft: false, user: { login: "contributor", type: "User" }, ...extra } });

test("accepts a completed disclosure", () => assert.deepEqual(checkReadiness(event()).errors, []));
test("no-AI contribution does not need a tool name", () => {
  const text = body.replace("Usage: assisted", "Usage: none").replace(/^Tools and scope:.*$/m, "Tools and scope:");
  assert.deepEqual(checkReadiness(event(text)).errors, []);
});
test("a contributor without an AI subscription can explain a manual review", () => {
  const text = body.replace("Team review: completed", "Team review: not run")
    .replace(/^Review details:.*$/m, "Review details: No review tool available. I traced both callers and ran the regression test.");
  assert.deepEqual(checkReadiness(event(text)).errors, []);
});
test("docs-only scope can explain why a code team review is inapplicable", () => {
  assert.deepEqual(checkReadiness(event(body.replace("Team review: completed", "Team review: not applicable"))).errors, []);
});
test("unfinished template fails as ready but is allowed as a draft", () => {
  const template = readFileSync(new URL("../../.github/pull_request_template.md", import.meta.url), "utf8");
  assert.ok(checkReadiness(event(template)).errors.length >= 5);
  assert.ok(checkReadiness(event(template, { draft: true })).skipped);
});
test("hidden HTML guidance does not satisfy missing answers", () => {
  const text = body.replace("Usage: assisted", "<!-- Usage: assisted -->");
  assert.ok(checkReadiness(event(text)).errors.some(error => error.startsWith("Set Usage")));
});
test("missing tools or human review is reported", () => {
  const text = body.replace(/^Tools and scope:.*$/m, "Tools and scope: TBD").replace("[x]", "[ ]");
  assert.equal(checkReadiness(event(text)).errors.length, 2);
});
test("review not run still needs a reason", () => {
  const text = body.replace("Team review: completed", "Team review: not run").replace(/^Review details:.*$/m, "Review details:");
  assert.ok(checkReadiness(event(text)).errors.some(error => error.startsWith("Add Review details")));
});
test("headings inside fenced validation commands do not replace sections", () => {
  const text = body.replace("Focused regression passed locally.", "~~~sh\n## AI usage\nnode --test scripts/contributing/*.test.mjs\n~~~\nFocused regression passed locally.");
  assert.equal(sections(text).get("ai usage").includes("Usage: assisted"), true);
  assert.deepEqual(checkReadiness(event(text)).errors, []);
});
test("duplicate declarations are rejected rather than silently replaced", () => {
  assert.equal(checkReadiness(event(body + "\n## AI usage\nUsage: none")).errors.length, 1);
});
test("only named dependency bot accounts bypass the template", () => {
  for (const login of ["dependabot[bot]", "renovate[bot]"]) {
    assert.ok(checkReadiness(event("", { user: { login, type: "Bot" } })).skipped);
    assert.ok(checkReadiness(event("", { user: { login, type: "User" } })).errors.length);
  }
  assert.ok(checkReadiness(event("", { user: { login: "other[bot]", type: "Bot" } })).errors.length);
});
test("untrusted text is never reflected into workflow commands or the summary", () => {
  const text = "$(touch /tmp/nope)\n::error::pretend failure\n<script>bad</script>";
  const report = summary(checkReadiness(event(text)));
  assert.ok(!report.includes("touch")); assert.ok(!report.includes("::error::")); assert.ok(!report.includes("<script>"));
});
test("CRLF and checked uppercase X are supported", () => {
  assert.deepEqual(checkReadiness(event(body.replace("[x]", "[X]").replaceAll("\n", "\r\n"))).errors, []);
});
test("missing and oversized PR bodies fail clearly", () => {
  for (const text of [null, "x".repeat(65_537)]) assert.ok(checkReadiness(event(text)).errors.length);
  assert.ok(checkReadiness({}).skipped);
});

const cli = fileURLToPath(new URL("./pr_readiness.mjs", import.meta.url));

function cliFixture(t) {
  const dir = mkdtempSync(join(tmpdir(), "pr readiness "));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "pr description.md");
  const eventPath = join(dir, "event.json");
  const summaryPath = join(dir, "summary.md");
  const env = { ...process.env };
  delete env.GITHUB_EVENT_PATH;
  delete env.GITHUB_STEP_SUMMARY;
  function run(args = [], extraEnv = {}) {
    const result = spawnSync(process.execPath, [cli, ...args], {
      encoding: "utf8", env: { ...env, ...extraEnv }, timeout: 5000,
    });
    assert.ifError(result.error);
    assert.equal(result.signal, null);
    return result;
  }
  return { file, dir, eventPath, summaryPath, run };
}

test("local CLI accepts a valid Markdown file with spaces in its path and CRLF", t => {
  const { file, eventPath, summaryPath, run } = cliFixture(t);
  writeFileSync(file, body.replaceAll("\n", "\r\n"));
  const local = run(["--body-file", file]);
  assert.equal(local.status, 0, local.stdout + local.stderr);
  assert.match(local.stdout, /Required declarations are present/);
  // Local mode takes precedence and does not write to a GitHub step summary.
  const withEnv = run(["--body-file", file], {
    GITHUB_EVENT_PATH: eventPath, GITHUB_STEP_SUMMARY: summaryPath,
  });
  assert.equal(withEnv.status, 0);
  assert.equal(existsSync(summaryPath), false);
});

test("local and CI CLI modes report the same declaration errors", t => {
  const { file, eventPath, summaryPath, run } = cliFixture(t);
  const invalid = body.replace("Usage: assisted", "Usage:").replace("[x]", "[ ]");
  writeFileSync(file, invalid);
  writeFileSync(eventPath, JSON.stringify(event(invalid)));
  const local = run(["--body-file", file]);
  const ci = run([], { GITHUB_EVENT_PATH: eventPath, GITHUB_STEP_SUMMARY: summaryPath });
  assert.equal(local.status, 1);
  assert.equal(ci.status, 1);
  const errors = text => text.split("\n").filter(line => line.startsWith("- "));
  assert.deepEqual(errors(local.stdout), checkReadiness(event(invalid)).errors.map(error => "- " + error));
  assert.deepEqual(errors(local.stdout), errors(ci.stdout));
  assert.equal(readFileSync(summaryPath, "utf8"), summary(checkReadiness(event(invalid))));
  assert.match(local.stdout, /run this command again/);
});

test("CI CLI still accepts valid events and skips draft PRs", t => {
  const { eventPath, run } = cliFixture(t);
  writeFileSync(eventPath, JSON.stringify(event()));
  const valid = run([], { GITHUB_EVENT_PATH: eventPath });
  assert.equal(valid.status, 0);
  assert.match(valid.stdout, /Required declarations are present/);
  writeFileSync(eventPath, JSON.stringify(event("", { draft: true })));
  const draft = run([], { GITHUB_EVENT_PATH: eventPath });
  assert.equal(draft.status, 0);
  assert.match(draft.stdout, /Draft PR/);
});

test("local CLI rejects missing files, directories and empty files", t => {
  const { file, dir, run } = cliFixture(t);
  for (const path of [file, dir]) {
    const result = run(["--body-file", path]);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /readable regular file/);
  }
  writeFileSync(file, "");
  const empty = run(["--body-file", file]);
  assert.equal(empty.status, 1);
  assert.match(empty.stdout, /Complete the 'what changed and why'/);
});

test("local CLI rejects a file without read permission", {
  skip: process.platform === "win32" || process.getuid?.() === 0,
}, t => {
  const { file, run } = cliFixture(t);
  writeFileSync(file, body);
  chmodSync(file, 0o000);
  try {
    const result = run(["--body-file", file]);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /readable regular file/);
  } finally {
    chmodSync(file, 0o600);
  }
});

test("local CLI applies the CI length limit to both ASCII and multibyte Markdown", t => {
  const { file, run } = cliFixture(t);
  for (const char of ["x", "あ"]) {
    const atLimit = body + char.repeat(65_536 - body.length);
    writeFileSync(file, atLimit);
    assert.equal(run(["--body-file", file]).status, 0);
    writeFileSync(file, atLimit + char);
    const over = run(["--body-file", file]);
    assert.equal(over.status, 1);
    assert.match(over.stdout, /65,536 characters/);
  }
  writeFileSync(file, "あ".repeat(100_000));
  const large = run(["--body-file", file]);
  assert.equal(large.status, 1);
  assert.match(large.stdout, /65,536 characters/);
});

test("CLI rejects missing, unknown, duplicate and extra arguments", t => {
  const { file, run } = cliFixture(t);
  for (const args of [
    ["--body-file"], ["--body-file", ""], ["--unknown", file],
    ["--body-file", "--body-file"], ["--body-file", file, "--body-file", file],
    ["--body-file", file, "extra"],
  ]) {
    const result = run(args);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Usage: .*--body-file <path>/);
  }
});
