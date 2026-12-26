export const byteLimit = 16384;
export function limiter(max = 20, windowMs = 60000) {
  const buckets = new Map<string, { count: number; until: number }>();
  return (key: string, now = Date.now()) => {
    let item = buckets.get(key);
    if (!item || item.until <= now) {
      if (buckets.size >= 5000) {
        for (const [k, v] of buckets) if (v.until <= now) buckets.delete(k);
        if (buckets.size >= 5000) return false;
      }
      item = { count: 0, until: now + windowMs };
      buckets.set(key, item);
    }
    return ++item.count <= max;
  };
}
export async function parseLead(req: Request) {
  if (
    req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return { status: 415 };
  if (Number(req.headers.get("content-length")) > byteLimit)
    return { status: 413 };
  const reader = req.body?.getReader();
  if (!reader) return { status: 422 };
  const bytes = new Uint8Array(byteLimit);
  let offset = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (offset + value.length > byteLimit) {
      await reader.cancel();
      return { status: 413 };
    }
    bytes.set(value, offset);
    offset += value.length;
  }
  try {
    return {
      status: 200,
      data: JSON.parse(
        new TextDecoder("utf8", { fatal: true }).decode(
          bytes.subarray(0, offset),
        ),
      ),
    };
  } catch {
    return { status: 422 };
  }
}
