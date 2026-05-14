import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

function stripTrailingSlash(req: NextRequest): NextRequest {
  const url = new URL(req.url);
  if (url.pathname !== "/" && url.pathname.endsWith("/")) {
    url.pathname = url.pathname.slice(0, -1);
    return new NextRequest(url.toString(), req);
  }
  return req;
}

async function handler(req: NextRequest) {
  try {
    const res = await auth.handler(stripTrailingSlash(req));
    if (res.status >= 400) {
      const body = await res.clone().text();
      console.error("AUTH_ERROR", res.status, body);
      // Forward the actual body to the client (already in JSON)
      return new NextResponse(body, {
        status: res.status,
        headers: { "content-type": "application/json", "x-debug": "1" },
      });
    }
    return res;
  } catch (err) {
    const msg = err instanceof Error ? `${err.message}\n${err.stack}` : String(err);
    console.error("AUTH_THROW", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export { handler as GET, handler as POST };
