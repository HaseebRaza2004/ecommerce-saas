export class StorefrontApiError extends Error {
  constructor(message, status = 500, data = null) {
    super(message);
    this.name = "StorefrontApiError";
    this.status = status;
    this.data = data;
  }
}

export async function apiRequest(
  endpoint,
  {
    method = "GET",
    body = null,
    query = null,
    signal = null,
    headers = {},
  } = {},
) {
  let url = `/api/proxy${endpoint}`;

  if (query && typeof query === "object") {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, String(value));
      }
    }
    const qs = params.toString();
    if (qs) url += (url.includes("?") ? "&" : "?") + qs;
  }

  const res = await fetch(url, {
    method,
    credentials: "include",
    signal,
    headers: {
      "X-Requested-With": "XMLHttpRequest",
      ...(body !== null ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    ...(body !== null ? { body: JSON.stringify(body) } : {}),
  });

  const payload = await res.json().catch(() => ({
    error: true,
    status: res.status,
    message: "Unable to connect to store server.",
    data: null,
  }));

  if (!res.ok || payload?.error) {
    throw new StorefrontApiError(
      payload?.message || "Request failed.",
      payload?.status || res.status,
      payload?.data || null,
    );
  }

  return payload.data;
};