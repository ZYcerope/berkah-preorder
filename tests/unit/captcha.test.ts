import { beforeEach, describe, expect, it } from "vitest";

import {
  createCaptchaChallenge,
  resetCaptchaChallenges,
  verifyCaptchaChallenge,
} from "@/services/auth/captcha";

function solvePrompt(prompt: string) {
  const match = prompt.match(/(\d+)\s*([+-])\s*(\d+)/);

  if (!match) {
    throw new Error(`Prompt tidak dikenal: ${prompt}`);
  }

  const left = Number(match[1]);
  const operator = match[2];
  const right = Number(match[3]);

  return String(operator === "+" ? left + right : left - right);
}

describe("captcha service", () => {
  beforeEach(async () => {
    await resetCaptchaChallenges();
  });

  it("creates and verifies a valid captcha challenge", async () => {
    const challenge = await createCaptchaChallenge();
    const result = await verifyCaptchaChallenge({
      captchaToken: challenge.captchaToken,
      captchaAnswer: solvePrompt(challenge.prompt),
    });

    expect(result.ok).toBe(true);
  });

  it("invalidates a challenge after a wrong answer", async () => {
    const challenge = await createCaptchaChallenge();
    const failed = await verifyCaptchaChallenge({
      captchaToken: challenge.captchaToken,
      captchaAnswer: "999",
    });
    const secondTry = await verifyCaptchaChallenge({
      captchaToken: challenge.captchaToken,
      captchaAnswer: solvePrompt(challenge.prompt),
    });

    expect(failed.ok).toBe(false);
    expect(secondTry.ok).toBe(false);
  });
});
