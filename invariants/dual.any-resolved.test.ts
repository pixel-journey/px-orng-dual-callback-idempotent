import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  hasAnyResolved,
  hasOpenJobs,
  openJob,
  resolveShared,
} from "./dual.ts";

describe("hasAnyResolved", () => {
  it("is false until the first resolve", () => {
    let jobs = openJob([], 1n, "alice");
    assert.equal(hasAnyResolved(jobs), false);
    assert.equal(hasOpenJobs(jobs), true);
    const row = resolveShared(jobs, {
      path: "randnotify",
      jobId: 1n,
      caller: "orng.wax",
      orng: "orng.wax",
      entropy: "aaaaaaaa",
    });
    assert.equal(row.status, "resolved");
    if (row.status !== "resolved") return;
    assert.equal(hasAnyResolved(row.jobs), true);
  });
});
