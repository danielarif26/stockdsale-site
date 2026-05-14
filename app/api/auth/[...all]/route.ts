import { auth } from "@/lib/auth";
import { NextRequest } from "next/server";

function stripTrailingSlash(req: NextRequest): NextRequest {
  const url = new URL(req.url);
  if (url.pathname !== "/" && url.pathname.endsWith("/")) {
    url.pathname = url.pathname.slice(0, -1);
    return new NextRequest(url.toString(), req);
  }
  return req;
}

async function handler(req: NextRequest) {
  return auth.handler(stripTrailingSlash(req));
}

export { handler as GET, handler as POST };
