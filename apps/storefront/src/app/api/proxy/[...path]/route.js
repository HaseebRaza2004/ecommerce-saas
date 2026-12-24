import { NextResponse } from "next/server";
import {
  adaptCookieForLocalHttp,
  getBackendBaseUrl,
  isAllowedProxyPath,
  resolveDomainFromHost,
  resolveVisitorCountry,
} from "@/lib/proxyHelpers";

async function handleProxy(request, context) {
  const { path = [] } = await context.params;
  const targetPath = `/${path.join("/")}`;

  if (!isAllowedProxyPath(targetPath)) {
    return NextResponse.json(
      {
        error: true,
        status: 403,
        message: "Blocked proxy target.",
        data: null,
      },
      { status: 403 },
    );
  }

  const rawHost =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "";
  const domain = resolveDomainFromHost(rawHost);

  if (!domain) {
    return NextResponse.json(
      {
        error: true,
        status: 400,
        message: "Invalid store domain.",
        data: null,
      },
      { status: 400 },
    );
  }

  const backendUrl = `${getBackendBaseUrl()}${targetPath}${request.nextUrl.search}`;
  const visitorCountry = resolveVisitorCountry(request.headers);
  const forwardHeaders = new Headers();

  const contentType = request.headers.get("content-type");
  const cookieHeader = request.headers.get("cookie");
  const userAgent = request.headers.get("user-agent");

  if (contentType) forwardHeaders.set("content-type", contentType);
  if (cookieHeader) forwardHeaders.set("cookie", cookieHeader);
  if (userAgent) forwardHeaders.set("user-agent", userAgent);

  forwardHeaders.set("x-requested-with", "XMLHttpRequest");
  forwardHeaders.set("x-store-domain", domain);
  forwardHeaders.set("x-visitor-country", visitorCountry);

  const method = request.method.toUpperCase();
  const hasBody = !["GET", "HEAD"].includes(method);
  const body = hasBody ? await request.arrayBuffer() : undefined;

  let upstream;
  try {
    upstream = await fetch(backendUrl, {
      method,
      headers: forwardHeaders,
      body,
      redirect: "manual",
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      {
        error: true,
        status: 502,
        message: "Upstream service unavailable.",
        data: null,
      },
      { status: 502 },
    );
  }

  const resHeaders = new Headers();
  const upstreamType = upstream.headers.get("content-type");
  const location = upstream.headers.get("location");

  if (upstreamType) resHeaders.set("content-type", upstreamType);
  if (location) resHeaders.set("location", location);
  resHeaders.set("cache-control", "no-store");

  const isLocalHttp = request.nextUrl.protocol === "http:";
  const setCookies = upstream.headers.getSetCookie?.() || [];
  for (const cookie of setCookies) {
    resHeaders.append(
      "set-cookie",
      adaptCookieForLocalHttp(cookie, isLocalHttp),
    );
  }

  const payload = await upstream.arrayBuffer();
  return new NextResponse(payload, {
    status: upstream.status,
    headers: resHeaders,
  });
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;