import type { Page } from "@playwright/test";

function solveCaptchaPrompt(prompt: string) {
  const match = prompt.match(/(\d+)\s*([+-])\s*(\d+)/);

  if (!match) {
    throw new Error(`CAPTCHA prompt tidak dikenali: ${prompt}`);
  }

  const left = Number(match[1]);
  const operator = match[2];
  const right = Number(match[3]);

  return String(operator === "+" ? left + right : left - right);
}

export async function fillSignInCaptcha(page: Page) {
  const prompt =
    (await page.locator("#signin-captcha-prompt").textContent()) || "";
  await page.locator("#signin-captcha-answer").fill(solveCaptchaPrompt(prompt));
}

export async function signInAsDemoAdmin(page: Page) {
  await page.locator("#signin-email").fill("admin@berkahpreorder.local");
  await page.locator("#signin-password").fill("Berkah123");
  await fillSignInCaptcha(page);
  await page.getByRole("button", { name: /masuk sekarang/i }).click();
}
