import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadResourceConfig } from "../resources/config.js";

test("loadResourceConfig wraps malformed JSON with a clear config error", () => {
  const home = mkdtempSync(path.join(os.tmpdir(), "devlab-resource-config-"));
  mkdirSync(path.join(home, ".devlab", "config"), { recursive: true });
  const configPath = path.join(home, ".devlab", "config", "resources.local.json");
  writeFileSync(configPath, '{"version":"0.3","nodes":[', "utf8");

  const previousHome = process.env.HOME;
  try {
    process.env.HOME = home;
    assert.throws(
      () => loadResourceConfig(),
      (error: unknown) => {
        assert(error instanceof Error);
        assert.match(error.message, /Invalid resource config at .*resources\.local\.json/i);
        return true;
      },
    );
  } finally {
    if (previousHome === undefined) {
      delete process.env.HOME;
    } else {
      process.env.HOME = previousHome;
    }
  }
});
