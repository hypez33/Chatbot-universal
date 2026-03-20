import { type NextRequest, NextResponse } from "next/server";
import { env } from "@/lib/env";

function unauthorizedResponse() {
  return new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Admin Area"',
    },
  });
}

export function proxy(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  if (env.ENABLE_BASIC_ADMIN_AUTH !== "true") {
    return NextResponse.next();
  }

  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Basic ")) {
    return unauthorizedResponse();
  }

  const credentials = Buffer.from(authHeader.slice(6), "base64").toString("utf8");
  const [username, password] = credentials.split(":");

  if (username !== env.ADMIN_USERNAME || password !== env.ADMIN_PASSWORD) {
    return unauthorizedResponse();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
