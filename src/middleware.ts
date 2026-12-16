import { NextResponse, type NextRequest } from "next/server";

// The account backend currently uses local SQLite. Keep those flows local until a hosted store is connected.
export function middleware(request: NextRequest) {
  if (process.env.NODE_ENV === "development") return NextResponse.next();
  if (request.nextUrl.pathname.startsWith("/api/"))
    return NextResponse.json(
      { error: "Accounts and resume generation are currently unavailable." },
      { status: 503 },
    );
  const job = request.nextUrl.pathname.match(
    /^\/jobs\/([a-z0-9-]+)\/tailor\/?$/i,
  );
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
