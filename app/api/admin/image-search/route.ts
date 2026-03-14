import { NextResponse } from "next/server";

import { getAdminSession } from "@/services/auth/session";
import { logAuditEvent } from "@/services/security/audit-log";
import { checkRateLimit } from "@/services/security/rate-limit";
import {
  applySecurityResponseHeaders,
  getClientIp,
  getRequestId,
} from "@/services/security/request-context";

type WikimediaImagePage = {
  title?: string;
  imageinfo?: Array<{
    thumburl?: string;
    url?: string;
  }>;
};

type WikimediaResponse = {
  query?: {
    pages?: Record<string, WikimediaImagePage>;
  };
};

export async function GET(request: Request) {
  const requestId = getRequestId(request);
  const clientIp = getClientIp(request);
  const session = await getAdminSession();

  if (!session) {
    return applySecurityResponseHeaders(
      NextResponse.json({ message: "Unauthorized" }, { status: 401 }),
      requestId,
      { noStore: true },
    );
  }

  const rateLimit = checkRateLimit(
    `admin:image-search:${session.userId}:${clientIp}`,
    {
      limit: 20,
      windowMs: 60_000,
    },
  );

  if (!rateLimit.allowed) {
    return applySecurityResponseHeaders(
      NextResponse.json(
        { message: "Terlalu banyak pencarian gambar. Coba lagi sebentar." },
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

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  if (q.length < 2) {
    return applySecurityResponseHeaders(
      NextResponse.json({
        results: [],
        message: "Masukkan minimal 2 karakter untuk mencari referensi gambar.",
      }),
      requestId,
      {
        noStore: true,
        rateLimitRemaining: rateLimit.remaining,
        rateLimitResetAt: rateLimit.resetAt,
      },
    );
  }

  const upstreamParams = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: q,
    gsrnamespace: "6",
    gsrlimit: "12",
    prop: "imageinfo",
    iiprop: "url",
    iiurlwidth: "640",
    format: "json",
    origin: "*",
  });

  const response = await fetch(
    `https://commons.wikimedia.org/w/api.php?${upstreamParams.toString()}`,
    {
      headers: {
        Accept: "application/json",
        "User-Agent": "BerkahPreorder/1.0 (image reference search)",
      },
      next: { revalidate: 60 * 30 },
    },
  );

  if (!response.ok) {
    logAuditEvent({
      level: "warn",
      event: "admin_image_search",
      outcome: "failed",
      requestId,
      actorId: session.userId,
      ip: clientIp,
      path: new URL(request.url).pathname,
      details: {
        query: q,
        status: response.status,
      },
    });

    return applySecurityResponseHeaders(
      NextResponse.json(
        { message: "Pencarian referensi gambar sedang tidak tersedia." },
        { status: 502 },
      ),
      requestId,
      {
        noStore: true,
        rateLimitRemaining: rateLimit.remaining,
        rateLimitResetAt: rateLimit.resetAt,
      },
    );
  }

  const payload = (await response.json()) as WikimediaResponse;
  const pages = Object.values(payload.query?.pages ?? {});

  const results = pages
    .map((page) => {
      const rawTitle = page.title ?? "";
      const title = rawTitle.replace(/^File:/i, "").replace(/_/g, " ");
      const thumbUrl =
        page.imageinfo?.[0]?.thumburl ?? page.imageinfo?.[0]?.url;

      if (!title || !thumbUrl) {
        return null;
      }

      return {
        id: rawTitle,
        title,
        thumbUrl,
        pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(
          rawTitle.replace(/ /g, "_"),
        )}`,
        sourceLabel: "Wikimedia Commons",
        usageNote: "Gunakan sebagai referensi visual. Cek lisensi di sumber.",
      };
    })
    .filter((result): result is NonNullable<typeof result> => Boolean(result));

  logAuditEvent({
    event: "admin_image_search",
    outcome: "allowed",
    requestId,
    actorId: session.userId,
    ip: clientIp,
    path: new URL(request.url).pathname,
    details: {
      query: q,
      resultCount: results.length,
    },
  });

  return applySecurityResponseHeaders(
    NextResponse.json({
      results,
      message:
        results.length > 0
          ? undefined
          : "Belum ada hasil yang cocok. Coba kata kunci menu yang lebih spesifik.",
    }),
    requestId,
    {
      noStore: true,
      rateLimitRemaining: rateLimit.remaining,
      rateLimitResetAt: rateLimit.resetAt,
    },
  );
}
