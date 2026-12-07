import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  hasOpenJobs,
  isAllResolved,
  openJob,
  resolveShared,
} from "./dual.ts";

describe("hasOpenJobs", () => {
  it("is true after open and false after resolve", () => {
    let jobs = openJob([], 1n, "alice");
    assert.equal(hasOpenJobs(jobs), true);
    const row = resolveShared(jobs, {
      path: "randnotify",
      jobId: 1n,
      caller: "orng.wax",
      orng: "orng.wax",
      entropy: "aabbccdd",
    });
    assert.equal(row.status, "resolved");
    if (row.status !== "resolved") return;
    assert.equal(hasOpenJobs(row.jobs), false);
    assert.equal(isAllResolved(row.jobs), true);
  });
});
