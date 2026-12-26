import { accept } from "../../../lib/store";
import { parseLead } from "../../../lib/limits";
const headers = { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" };
export async function POST(request: Request) {
  try {
    const input = await parseLead(request);
    if (input.status !== 200)
      return Response.json(
        { errors: ["body"] },
        { status: input.status, headers },
      );
    const { status, ...result } = await accept(input.data);
    return Response.json(result, { status, headers });
  } catch {
    return Response.json(
      { error: "Storage unavailable" },
      { status: 503, headers },
    );
  }
}
