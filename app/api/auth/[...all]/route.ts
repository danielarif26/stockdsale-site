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
      console.error("[auth] status", res.status, "body:", body);
    }
    return res;
  } catch (err) {
    console.error("[auth] unhandled error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export { handler as GET, handler as POST };
