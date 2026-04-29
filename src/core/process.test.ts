import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { resolveProgramForExecution } from "./process.js";

test("resolveProgramForExecution finds Windows command shims like npm.cmd", () => {
  if (process.platform !== "win32") {
    return;
  }

  const binDir = mkdtempSync(path.join(os.tmpdir(), "devlab-bin-"));
  const toolCmd = path.join(binDir, "devlab-npm-shim.cmd");
  writeFileSync(toolCmd, "@echo off\r\n", "utf8");

  const originalPath = process.env.PATH;
  const originalPathExt = process.env.PATHEXT;

  process.env.PATH = `${binDir}${path.delimiter}${originalPath ?? ""}`;
  process.env.PATHEXT = ".CMD;.EXE;.BAT;.PS1";

  try {
    const resolved = resolveProgramForExecution("devlab-npm-shim");
    assert.match(resolved.program.toLowerCase(), /devlab-npm-shim\.cmd$/);
    assert.equal(resolved.kind, "cmd-script");
  } finally {
    process.env.PATH = originalPath;
    process.env.PATHEXT = originalPathExt;
  }
});
