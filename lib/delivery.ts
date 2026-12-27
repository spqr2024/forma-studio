type Outcome = {
  error: string;
  code: number;
  retry: boolean;
  reason: string;
  after?: number;
};
const success = (code: number): Outcome => ({
  error: "",
  code,
  retry: false,
  reason: "",
});
const failure = (
  error: string,
  code: number,
  retry: boolean,
  reason: string,
  after = 0,
): Outcome => ({ error, code, retry, reason, after });
export function retryAfter(value: string | null, now: number) {
  if (!value) return 0;
  const ms = /^\d+$/.test(value)
    ? Number(value) * 1000
    : Date.parse(value) - now;
  return Number.isFinite(ms) && ms > 0
    ? Math.min(ms, 8640000000000000 - now)
    : 0;
}
export async function transmit(
  url: string | undefined,
  secret: string | undefined,
  event: string,
  key: string,
  now: number,
): Promise<Outcome> {
  const configuration = failure(
    "configuration",
    0,
    false,
    "Check endpoint and server credentials",
  );
  if (!url || !secret?.trim()) return configuration;
  try {
    const u = new URL(url);
    if (
      u.username ||
      u.password ||
      !(
        u.protocol === "https:" ||
        (u.protocol === "http:" &&
          [
            "localhost",
            "127.0.0.1",
            "[::1]",
            "n8n",
            "host.docker.internal",
          ].includes(u.hostname))
      )
    )
      return configuration;
  } catch {
    return configuration;
  }
  let code = 0;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "x-webhook-secret": secret,
        "content-type": "application/json",
      },
      body: event,
      signal: AbortSignal.timeout(5000),
      redirect: "manual",
    });
    code = res.status;
    if (code === 200 || code === 202) {
      const ack = await res.json().catch(() => null);
      return ack?.event_id === key &&
        ack.status === (code === 202 ? "accepted" : "duplicate")
        ? success(code)
        : failure("unknown", code, true, "Unconfirmed receipt");
    }
    await res.body?.cancel();
    if ([401, 403].includes(code))
      return failure("authentication", code, false, "Credentials rejected");
    if (code === 409)
      return failure("conflict", code, false, "Event identifier collision");
    if (code === 429)
      return failure(
        "rate_limit",
        code,
        true,
        "Receiver throttled",
        retryAfter(res.headers.get("Retry-After"), now),
      );
    if (code === 408)
      return failure("timeout", code, true, "Receiver timed out");
    if (code >= 500)
      return failure(
        "server",
        code,
        true,
        "Receiver unavailable",
        retryAfter(res.headers.get("Retry-After"), now),
      );
    if ([400, 413, 422].includes(code))
      return failure("validation", code, false, "Payload rejected");
    if ([404, 405, 415].includes(code) || (code >= 300 && code < 400))
      return { ...configuration, code };
    return failure("unknown", code, false, "Unexpected response");
  } catch (e) {
    return e instanceof Error && e.name === "TimeoutError"
      ? failure("timeout", code, true, "Request timed out")
      : failure("network", code, true, "Transport unavailable");
  }
}
