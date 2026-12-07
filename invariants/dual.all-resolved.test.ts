import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isAllResolved,
  openJob,
  openJobCount,
  resolveShared,
} from "./dual.ts";

describe("isAllResolved", () => {
  it("is false while open and true after resolveShared", () => {
    const jobs = openJob([], 1n, "alice");
    assert.equal(openJobCount(jobs), 1);
    assert.equal(isAllResolved(jobs), false);
    const done = resolveShared(jobs, {
      path: "randnotify",
      jobId: 1n,
      caller: "orng.wax",
      orng: "orng.wax",
      entropy: "aabbccdd",
    });
    assert.equal(done.status, "resolved");
    if (done.status !== "resolved") return;
    assert.equal(isAllResolved(done.jobs), true);
  });
});
