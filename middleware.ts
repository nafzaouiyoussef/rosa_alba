import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifyAdminToken } from "@/lib/auth";

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*", "/", "/pack-essentiel", "/routine", "/checkout", "/products/:path*"]
};

/** Visitors coming from a Facebook / Instagram ad see the site in Arabic first (the ads are in Darija). They can switch back with the language button. */
function fromMetaAd(req: NextRequest): boolean {
  const q = req.nextUrl.searchParams;
  const src = (q.get("utm_source") || "").toLowerCase();
  return q.has("fbclid") || ["fb", "facebook", "ig", "instagram", "meta"].includes(src);
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (!pathname.startsWith("/admin") && !pathname.startsWith("/api/admin")) {
    if (!req.cookies.get("lang") && fromMetaAd(req)) {
      // make this very request already render in Arabic, and remember it for later visits
      const headers = new Headers(req.headers);
      const old = headers.get("cookie");
      headers.set("cookie", `${old ? old + "; " : ""}lang=ar`);
      const res = NextResponse.next({ request: { headers } });
      res.cookies.set("lang", "ar", { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
      return res;
    }
    return NextResponse.next();
  }

  if (pathname === "/admin/login" || pathname === "/api/admin/login") return NextResponse.next();

  const ok = await verifyAdminToken(req.cookies.get(ADMIN_COOKIE)?.value);
  if (ok) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/admin/login";
  url.search = "";
  return NextResponse.redirect(url);
}
