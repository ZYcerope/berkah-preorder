import { NextResponse } from "next/server";

import { createCaptchaChallenge } from "@/services/auth/captcha";
import { checkRateLimit } from "@/services/security/rate-limit";
import {
  applySecurityResponseHeaders,
  getClientIp,
  getRequestId,
} from "@/services/security/request-context";

export async function GET(request: Request) {
  const requestId = getRequestId(request);
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(`auth:captcha:${clientIp}`, {
    limit: 18,
    windowMs: 10 * 60_000,
  });

  if (!rateLimit.allowed) {
    return applySecurityResponseHeaders(
      NextResponse.json(
        {
          message:
            "Terlalu sering memuat CAPTCHA. Tunggu sebentar lalu coba lagi.",
        },
        { status: 429 },
      ),
      requestId,
      {
        noStore: true,
        rateLimitRemaining: rateLimit.remaining,
        rateLimitResetAt: rateLimit.resetAt,
      },
    );
  }

  const captcha = await createCaptchaChallenge();

  return applySecurityResponseHeaders(
    NextResponse.json({ captcha }),
    requestId,
    {
      noStore: true,
      rateLimitRemaining: rateLimit.remaining,
      rateLimitResetAt: rateLimit.resetAt,
    },
  );
}
