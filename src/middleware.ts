import { NextResponse, type NextRequest } from "next/server";
export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const accountRoute =
    /^\/api\/(?:auth\/(?:register|login|logout|me)|register|tailor|drafts\/[a-z0-9-]+)\/?$/i.test(
      path,
    );
  const enabled = process.env.NEXT_PUBLIC_ACCOUNTS_READY === "true";
  if (path.startsWith("/api/")) {
    if (
      (accountRoute && enabled) ||
      (!accountRoute && process.env.NODE_ENV === "development")
    )
      return NextResponse.next();
    return NextResponse.json(
      { error: "This service is unavailable." },
      { status: 503 },
    );
  }
  if (enabled && /^\/(?:login|register|account|jobs)(?:\/|$)/.test(path))
    return NextResponse.next();
  if (process.env.NODE_ENV === "development") return NextResponse.next();
  const job = path.match(/^\/jobs\/([a-z0-9-]+)\/tailor\/?$/i);
  return NextResponse.redirect(
    new URL(job ? "/jobs/" + job[1] : "/jobs", request.url),
  );
}
export const config = {
  matcher: [
    "/login",
    "/register",
    "/account/:path*",
    "/jobs/:id/tailor",
    "/api/:path*",
    "/dashboard/:path*",
    "/admin/:path*",
    "/workshop/:path*",
    "/mentor-portal/:path*",
    "/become-a-mentor",
  ],
};
