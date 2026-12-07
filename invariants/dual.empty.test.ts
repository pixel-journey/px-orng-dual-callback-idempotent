import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isAllResolved, isEmptyJobs, openJob } from "./dual.ts";

describe("isEmptyJobs", () => {
  it("is true on [] and false after openJob", () => {
    assert.equal(isEmptyJobs([]), true);
    assert.equal(isAllResolved([]), false);
    const jobs = openJob([], 1n, "alice");
    assert.equal(isEmptyJobs(jobs), false);
    assert.equal(isAllResolved(jobs), false);
  });
});
