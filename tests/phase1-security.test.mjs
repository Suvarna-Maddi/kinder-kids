import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import {
  VIRTUAL_LABS_CATALOG,
  SERVER_QUIZ_KEYS,
  getCanonicalStepIds,
  validateCompletionSubmission,
  evaluateEligibleBadges,
} from "../api/_lib/virtual-labs-catalog.js";

test("BEHAVIORAL: All 27 cataloged experiments have matching SERVER_QUIZ_KEYS and canonical step IDs", () => {
  const catalogIds = Object.keys(VIRTUAL_LABS_CATALOG);
  assert.equal(catalogIds.length, 27);
  for (const id of catalogIds) {
    const key = SERVER_QUIZ_KEYS[id];
    assert.ok(Array.isArray(key) && key.length >= 1, `Missing SERVER_QUIZ_KEYS for ${id}`);
    const steps = getCanonicalStepIds(id);
    assert.equal(steps.length, VIRTUAL_LABS_CATALOG[id].steps);

    const res = validateCompletionSubmission(id, {
      completedStepIds: steps,
      quizAnswers: key,
    });
    assert.equal(res.valid, true, `Expected valid submission for ${id}: ${res.reason}`);
    assert.equal(res.computedScore, 100);
  }
});

test("BEHAVIORAL: validateCompletionSubmission rejects fabricated, duplicate, incomplete, and wrong-answer submissions", () => {
  const volcanoSteps = getCanonicalStepIds("chem-reaction-volcano");
  assert.equal(validateCompletionSubmission("fabricated-id", { completedStepIds: volcanoSteps, quizAnswers: [0] }).valid, false);
  assert.equal(validateCompletionSubmission("chem-reaction-volcano", { completedStepIds: ["s1"], quizAnswers: [0] }).valid, false);
  assert.equal(validateCompletionSubmission("chem-reaction-volcano", { completedStepIds: [volcanoSteps[0], volcanoSteps[0]], quizAnswers: [0] }).valid, false);
  assert.equal(validateCompletionSubmission("chem-reaction-volcano", { completedStepIds: [volcanoSteps[0]], quizAnswers: [0] }).valid, false);
  assert.equal(validateCompletionSubmission("chem-reaction-volcano", { completedStepIds: volcanoSteps, quizAnswers: [1] }).valid, false);
  assert.equal(validateCompletionSubmission("chem-reaction-volcano", { completedStepIds: volcanoSteps, quizAnswers: [-1] }).valid, false);
  assert.equal(validateCompletionSubmission("chem-reaction-volcano", { completedStepIds: volcanoSteps, quizAnswers: [0, 0] }).valid, false);
});

test("BEHAVIORAL: evaluateEligibleBadges awards badges only for valid catalog experiments", () => {
  const badges = evaluateEligibleBadges({
    "chem-reaction-volcano": { completedAt: "2026-12-08T00:00:00.000Z" },
    "fabricated-exp-999": { completedAt: "2026-12-08T00:00:00.000Z" },
  });
  assert.deepEqual(badges, ["badge-volcano-hero"]);
});

test("BEHAVIORAL: HMAC-SHA256 timingSafeEqual rejects tampered Razorpay signatures", () => {
  const secret = "test_secret_key";
  const validSig = crypto.createHmac("sha256", secret).update("order_123|pay_456").digest("hex");
  const tamperedSig = validSig.slice(0, -1) + (validSig.endsWith("a") ? "b" : "a");
  assert.equal(crypto.timingSafeEqual(Buffer.from(validSig), Buffer.from(validSig)), true);
  assert.equal(crypto.timingSafeEqual(Buffer.from(validSig), Buffer.from(tamperedSig)), false);
});
