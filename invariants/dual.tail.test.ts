import assert from "node:assert/strict";
import test from "node:test";
import { educationalPayout, openJob, resolveShared } from "./dual.ts";

test("only the first eight hex digits choose the payout", () => {
  assert.throws(() => educationalPayout("0000000"), /entropy/);
  assert.equal(educationalPayout("00000000"), 19600n);
  assert.equal(educationalPayout("00000000" + "ff".repeat(28)), 19600n);
  assert.equal(educationalPayout("00000001" + "00".repeat(28)), 0n);

  const opened = openJob([], 1n, "alice");
  const first = resolveShared(opened, {
    path: "randnotify",
    jobId: 1n,
    caller: "orng.wax",
    orng: "orng.wax",
    entropy: "00000000" + "00".repeat(28),
  });
  assert.equal(first.status, "resolved");
  if (first.status !== "resolved") return;
  assert.equal(first.payout, 19600n);
  const second = resolveShared(first.jobs, {
    path: "receiverand",
    jobId: 1n,
    caller: "orng.wax",
    orng: "orng.wax",
    entropy: "00000001" + "ff".repeat(28),
  });
  assert.equal(second.status, "already_resolved");
  assert.equal(second.jobs[0]?.payout, 19600n);
  assert.equal(second.jobs[0]?.resolvedBy, "randnotify");
});
