import { NextResponse } from "next/server";
import {
  resolveDomainFromHost,
  resolveVisitorCountry,
} from "./lib/proxyHelpers";

const BYPASS_PREFIXES = [
  "/_next",
  "/api",
  "/preview",
  "/favicon.ico",
  "/robots.txt",
  "/sitemap.xml",
];

const STATIC_EXT_REGEX =
  /\.(?:svg|png|jpg|jpeg|webp|avif|gif|ico|css|js|map|woff2?)$/i;

export function proxy(request) {
  const { pathname, search } = request.nextUrl;

  // Zero Admin Surface & Internal Tenant Route Shield:
  // Block direct public access to /admin and /sites (internal rewrites bypass proxy)
  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/sites" ||
    pathname.startsWith("/sites/")
  ) {
    return new NextResponse("Not Found", { status: 404 });
  }

  if (
    BYPASS_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    STATIC_EXT_REGEX.test(pathname)
  ) {
    return NextResponse.next();
  }

  const rawHost =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "";
  const domain = resolveDomainFromHost(rawHost);

  if (!domain) {
    return new NextResponse("Invalid store host.", { status: 400 });
  }

  const visitorCountry = resolveVisitorCountry(request.headers);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-store-domain", domain);
  requestHeaders.set("x-visitor-country", visitorCountry);

  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = `/sites/${domain}${pathname === "/" ? "" : pathname}`;
  rewriteUrl.search = search;

  return NextResponse.rewrite(rewriteUrl, {
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};