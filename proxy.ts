import { NextResponse, NextRequest } from "next/server";
export function proxy(req: NextRequest) {
  const headers = new Headers(req.headers);
  headers.set("x-locale", req.nextUrl.pathname.split("/")[1]);
  return NextResponse.next({ request: { headers } });
}
