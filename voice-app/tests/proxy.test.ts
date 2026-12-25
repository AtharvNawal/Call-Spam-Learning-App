import assert from "node:assert/strict";
import { test } from "node:test";
import { authorize } from "../lib/proxy.ts";

const env = {
  SARVAM_API_KEY: "key",
  SARVAM_ORG_ID: "o",
  SARVAM_WORKSPACE_ID: "w",
  SARVAM_APP_ID_ROHAN: "rohan",
  DEMO_ACCESS_CODE: "code",
};
const path = (app: string) => ["orgs", "o", "workspaces", "w", "apps", app, "url"];
const status = (d: ReturnType<typeof authorize>) => (d.ok ? 200 : d.status);

test("allows our agent with the access code", () => {
  assert.equal(status(authorize(path("rohan"), "code", env)), 200);
});

test("rejects a wrong code, another agent and other paths", () => {
  assert.equal(status(authorize(path("rohan"), "nope", env)), 403);
  assert.equal(status(authorize(path("rohan"), null, env)), 403);
  assert.equal(status(authorize(path("other"), "code", env)), 404);
  assert.equal(status(authorize([...path("rohan"), "extra"], "code", env)), 404);
  assert.equal(status(authorize(["orgs", "o", "agents"], "code", env)), 404);
});

test("off switch and missing settings stop calls", () => {
  assert.equal(status(authorize(path("rohan"), "code", { ...env, DEMO_ENABLED: "false" })), 503);
  assert.equal(status(authorize(path("rohan"), "code", { ...env, DEMO_ACCESS_CODE: "" })), 503);
});
