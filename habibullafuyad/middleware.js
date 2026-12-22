import { NextResponse } from "next/server";

const APP_PREFIXES = [
  "/api",
  "/_next",
  "/uploads",
  "/static",
  "/favicon.ico",
  "/dashboard",
  "/admin",
  "/login",
  "/register",
  "/store",
  "/top-selling",
  "/videos",
  "/faq",
  "/become-seller",
  "/sitemap.xml",
  "/robots.txt",
];

function stripPort(h = "") {
  return h.split(":")[0].trim().toLowerCase();
}

export function middleware(req) {
  const { pathname, search } = req.nextUrl;

  if (APP_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return NextResponse.next();
  }

  const rawHost =
    req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  const host = stripPort(rawHost).replace(/^www\./, "");

  if (!host) {
    return NextResponse.next();
  }

  const configuredRoot = stripPort(process.env.ROOT_DOMAIN || "").replace(
    /^www\./,
    ""
  );
  const isVercelApp = host.endsWith(".vercel.app");
  const isLocal =
    host === "localhost" || host.startsWith("127.") || host.startsWith("[::]");

  // ১. টেস্টিং মোড (ROOT_DOMAIN না থাকলে, লোকালহোস্ট বা .vercel.app মেইন সাইটে)
  if (!configuredRoot || isLocal || host === configuredRoot || isVercelApp) {
    if (pathname.startsWith("/store")) {
      return NextResponse.next();
    }

    // these are pages of the main website, not store names
    const segments = pathname.split("/").filter(Boolean);
    if (segments.length === 1 && !["products", "product", "contact", "p"].includes(segments[0])) {
      const u = req.nextUrl.clone();
      u.pathname = `/store/${encodeURIComponent(segments[0])}`;
      u.search = search;
      return NextResponse.rewrite(u);
    }

    return NextResponse.next();
  }

  // ২. মেইন ডোমেইনের সাবডোমেইন (যেমন: rahim.yourdomain.com -> /store/rahim)
  if (host.endsWith(`.${configuredRoot}`)) {
    const subdomain = host.slice(0, -(configuredRoot.length + 1));
    if (!subdomain || subdomain === "www" || subdomain === "app") {
      return NextResponse.next();
    }

    const u = req.nextUrl.clone();
    const restPath = pathname === "/" ? "" : pathname;
    u.pathname = `/store/${encodeURIComponent(subdomain)}${restPath}`;
    u.search = search;
    return NextResponse.rewrite(u);
  }

  // ৩. ইউজারের কাস্টম ডোমেইন (যেমন: shop.client.com -> /store/shop.client.com)
  if (!pathname.startsWith("/store")) {
    const u = req.nextUrl.clone();
    const restPath = pathname === "/" ? "" : pathname;
    u.pathname = `/store/${encodeURIComponent(host)}${restPath}`;
    u.search = search;
    return NextResponse.rewrite(u);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|uploads|favicon.ico|sitemap.xml|robots.txt).*)"],
};
