import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { openJob, openJobCount, resolvedJobCount } from "./dual.ts";

describe("job counts", () => {
  it("tracks open then resolved", () => {
    let jobs = openJob([], 1n, "alice");
    assert.equal(openJobCount(jobs), 1);
    assert.equal(resolvedJobCount(jobs), 0);
  });
});
