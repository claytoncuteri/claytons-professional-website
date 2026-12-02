import { NextResponse } from "next/server";

/**
 * SECURITY HOTFIX (2026-12-02): the admin area is switched off.
 *
 * The old check only looked for a cookie named `admin_session`, so anyone could
 * set one by hand and read contact-form messages or edit posts. Until a real
 * login exists (signed or server-stored sessions), every admin page and admin
 * API route answers 404. The admin code is kept; flip this only together with
 * a real session check.
 */
export const ADMIN_ENABLED: boolean = false;

export function adminDisabledResponse(): NextResponse {
  return NextResponse.json({ error: "Not found" }, { status: 404 });
}
