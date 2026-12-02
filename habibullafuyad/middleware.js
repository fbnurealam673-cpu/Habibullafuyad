import { NextResponse } from "next/server";

// slug.ROOT_DOMAIN/path -> /store/slug/path ; seller's own domain -> /store/domain/path
const IGNORED_PREFIXES = [
  "/api",
  "/_next",
  "/uploads",
  "/static",
  "/favicon.ico",
  "/dashboard",
  "/admin",
  "/login",
  "/register",
];

function stripPort(h = "") {
  return h.split(":")[0].trim().toLowerCase();
}

export function middleware(req) {
  const { pathname, search } = req.nextUrl;

  if (IGNORED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return NextResponse.next();
  }

  const rawHost =
    req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  const host = stripPort(rawHost);

  if (!host) {
    return NextResponse.next();
  }

  const root = stripPort(process.env.ROOT_DOMAIN || "localhost").replace(
    /^www\./,
    ""
  );
  const bare = host.replace(/^www\./, "");

  // মেইন ডোমেইন বা লোকালহোস্ট হলে সরাসরি যেতে দিন
  if (
    bare === root ||
    bare === "localhost" ||
    host.startsWith("127.") ||
    host.startsWith("[::]")
  ) {
    return NextResponse.next();
  }

  // সাবডোমেইন হলে (যেমন: rahim.yourdomain.com) শুধু 'rahim' নেবে, নাহলে কাস্টম ডোমেইন (যেমন: shop.client.com) নেবে
  const key = bare.endsWith("." + root)
    ? bare.slice(0, -(root.length + 1))
    : bare;

  if (!key || key === "www") {
    return NextResponse.next();
  }

  const u = req.nextUrl.clone();
  const path = pathname === "/" ? "" : pathname;
  u.pathname = `/store/${encodeURIComponent(key)}${path}`;
  u.search = search;

  return NextResponse.rewrite(u);
}

export const config = {
  matcher: ["/((?!api|_next|uploads|favicon.ico).*)"],
};
