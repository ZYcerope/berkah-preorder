import "server-only";

type AuditLevel = "info" | "warn" | "error";

type AuditEvent = {
  level?: AuditLevel;
  event: string;
  outcome: "allowed" | "denied" | "failed";
  requestId?: string;
  actorId?: string | null;
  ip?: string;
  path?: string;
  details?: Record<string, unknown>;
};

export function logAuditEvent({
  level = "info",
  event,
  outcome,
  requestId,
  actorId,
  ip,
  path,
  details,
}: AuditEvent) {
  const payload = {
    ts: new Date().toISOString(),
    level,
    event,
    outcome,
    requestId: requestId ?? null,
    actorId: actorId ?? null,
    ip: ip ?? null,
    path: path ?? null,
    details: details ?? {},
  };

  const message = JSON.stringify(payload);

  if (level === "error") {
    console.error(message);
    return;
  }

  if (level === "warn") {
    console.warn(message);
    return;
  }

  console.info(message);
}
