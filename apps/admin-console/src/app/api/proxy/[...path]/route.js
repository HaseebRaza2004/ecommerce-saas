import { NextResponse } from "next/server";
import {
  adaptCookieForLocalHttp,
  isAllowedProxyPath,
  resolveBackendBaseUrl,
} from "@/lib/proxyCookies";

const FORWARD_HEADERS = [
  "cookie",
  "content-type",
  "x-requested-with",
  "x-store-domain",
  "x-merchant-id",
  "accept-language",
  "user-agent",
];

function appendCookies(upstream, response, isLocalHttp) {
  for (const cookie of upstream.headers.getSetCookie()) {
    response.headers.append(
      "set-cookie",
      adaptCookieForLocalHttp(cookie, isLocalHttp),
    );
  }
}

async function handleProxy(request, context) {
  const { path } = await context.params;
  if (!isAllowedProxyPath(path)) {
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

  const targetUrl = `${resolveBackendBaseUrl()}/${path.join("/")}${request.nextUrl.search}`;
  const headers = new Headers();
  for (const key of FORWARD_HEADERS) {
    const val = request.headers.get(key);
    if (val) headers.set(key, val);
  }
  if (!headers.has("x-requested-with"))
    headers.set("x-requested-with", "XMLHttpRequest");

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const body = hasBody ? await request.arrayBuffer() : undefined;
  const isLocalHttp = request.nextUrl.protocol === "http:";

  try {
    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers,
      body: hasBody && body.byteLength > 0 ? body : undefined,
      redirect: "manual",
      cache: "no-store",
    });

    const location = upstream.headers.get("location");
    if (upstream.status >= 300 && upstream.status < 400 && location) {
      const redirectRes = NextResponse.redirect(location, upstream.status);
      appendCookies(upstream, redirectRes, isLocalHttp);
      return redirectRes;
    }

    const res = new NextResponse(await upstream.text(), {
      status: upstream.status,
      headers: {
        "content-type":
          upstream.headers.get("content-type") || "application/json",
        "cache-control": "no-store",
      },
    });
    appendCookies(upstream, res, isLocalHttp);
    return res;
  } catch {
    return NextResponse.json(
      {
        error: true,
        status: 503,
        message: "Backend server unreachable.",
        data: null,
      },
      { status: 503 },
    );
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;