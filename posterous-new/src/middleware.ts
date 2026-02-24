import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public routes — no auth check
  if (
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/inbound") ||
    pathname.startsWith("/blog") ||
    pathname === "/" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/verify-email") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon")
  ) {
    return NextResponse.next();
  }

  // Check for Better Auth session cookie
  const sessionCookie =
    request.cookies.get("better-auth.session_token") ||
    request.cookies.get("better-auth.session");

  if (!sessionCookie && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (!sessionCookie && pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Custom domain handling
  const host = request.headers.get("host");
  const blogDomain = process.env.NEXT_PUBLIC_BLOG_DOMAIN || "posterous.app";

  if (host && !host.includes("localhost") && !host.endsWith(blogDomain)) {
    // This might be a custom domain — set header for downstream
    const response = NextResponse.next();
    response.headers.set("x-custom-domain", host);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
