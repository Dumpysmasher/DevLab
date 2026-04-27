import test from "node:test";
import assert from "node:assert/strict";
import { runConfiguredChecks } from "./checkRunner.js";

test("runConfiguredChecks marks unconfigured checks as missing", () => {
  const results = runConfiguredChecks({ name: "repo", commands: { test: "node -e \"0\"" } }, process.cwd(), {
    execute: false,
    skipReason: "blocked",
  });

  assert.equal(results.find((result) => result.name === "lint")?.status, "skipped");
  assert.match(results.find((result) => result.name === "lint")?.output_summary ?? "", /command not configured/i);
  assert.equal(results.find((result) => result.name === "test")?.status, "skipped");
});
