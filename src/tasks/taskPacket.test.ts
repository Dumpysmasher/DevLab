import test from "node:test";
import assert from "node:assert/strict";
import { createTaskPacket, slugify } from "./taskPacket.js";

test("slugify keeps a short stable slug", () => {
  assert.equal(slugify("Fix the manual handoff runner, please."), "fix-the-manual-handoff-runner-please");
});

test("createTaskPacket derives the configured checks", () => {
  const taskPacket = createTaskPacket("Implement the runner", "/repo", {
    name: "repo",
    commands: {
      test: "npm test",
      lint: "npm run lint",
    },
  }, "task-1");

  assert.deepEqual(taskPacket.test_plan, ["test", "lint"]);
  assert.equal(taskPacket.task_id, "task-1");
  assert.equal(taskPacket.execution_mode, "assisted_execution");
});
