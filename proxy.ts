import { NextResponse } from "next/server";

// SECURITY HOTFIX: block the admin area for everyone (see lib/adminGate.ts).
// The route handlers and the admin layout also refuse on their own, so this
// is the first of two locks, not the only one.
export function proxy() {
  return new NextResponse("Not found", {
    status: 404,
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin", "/api/admin/:path*"],
};
