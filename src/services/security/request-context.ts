import "server-only";

import { NextResponse } from "next/server";

import { serverEnv } from "@/lib/env/server";

export function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() ?? "unknown";
  }

  if (realIp) {
    return realIp.trim();
  }

  return "unknown";
}

export function getRequestId(request: Request) {
  return request.headers.get("x-request-id")?.trim() || crypto.randomUUID();
}

export function isSameOriginRequest(request: Request) {
  const origin = request.headers.get("origin");

  if (!origin) {
    return true;
  }

  try {
    const originUrl = new URL(origin);
    const requestUrl = new URL(request.url);
    const forwardedHost =
      request.headers.get("x-forwarded-host") || request.headers.get("host");
    const forwardedProto =
      request.headers.get("x-forwarded-proto") || requestUrl.protocol;

    if (forwardedHost) {
      const expectedOrigin = `${forwardedProto.replace(/:$/, "")}://${forwardedHost}`;

      if (origin === expectedOrigin) {
        return true;
      }
    }

    if (origin === requestUrl.origin) {
      return true;
    }

    if (serverEnv.NODE_ENV !== "production") {
      const localhostAliases = new Set(["localhost", "127.0.0.1"]);

      return (
        localhostAliases.has(originUrl.hostname) &&
        localhostAliases.has(requestUrl.hostname) &&
        originUrl.port === requestUrl.port
      );
    }

    return false;
  } catch {
    return false;
  }
}

export function applySecurityResponseHeaders(
  response: NextResponse,
  requestId: string,
  options?: {
    noStore?: boolean;
    rateLimitRemaining?: number;
    rateLimitResetAt?: number;
  },
) {
  response.headers.set("x-request-id", requestId);

  if (options?.noStore) {
    response.headers.set("Cache-Control", "no-store, max-age=0");
  }

  if (typeof options?.rateLimitRemaining === "number") {
    response.headers.set(
      "x-ratelimit-remaining",
      String(options.rateLimitRemaining),
    );
  }

  if (typeof options?.rateLimitResetAt === "number") {
    response.headers.set("x-ratelimit-reset", String(options.rateLimitResetAt));
  }

  return response;
}
