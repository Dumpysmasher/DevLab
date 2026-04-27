import test from "node:test";
import assert from "node:assert/strict";
import { extractManualResultBody, parseManualRunnerResult, RESULT_MARKER } from "./manualHandoffRunner.js";

test("extractManualResultBody reads content after the template marker", () => {
  const body = extractManualResultBody(`# Result\n\n${RESULT_MARKER}\n\nHello\nWorld\n`);
  assert.equal(body, "Hello\nWorld");
});

test("parseManualRunnerResult accepts fenced JSON", () => {
  const result = parseManualRunnerResult(`
Here is the result:

\`\`\`json
{"runner_id":"manual-handoff-v0.1","status":"partial_success","summary":"Updated two files.","files_changed":["src/a.ts"]}
\`\`\`
`);

  assert.equal(result.status, "partial_success");
  assert.deepEqual(result.files_changed, ["src/a.ts"]);
});
