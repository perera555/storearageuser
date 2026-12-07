import { cookies, headers as requestHeaders } from "next/headers";

export const SESSION_COOKIE = "stl_user";
const BACKEND_URL = (process.env.BACKEND_URL ?? "http://localhost:4000").replace(/\/$/, "");

export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

/** Server-side call to the STORLYTIC backend, forwarding the user's session token. */
export async function api<T>(
  path: string,
  init: { method?: string; body?: unknown; token?: string | null; auth?: boolean } = {},
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = { Accept: "application/json" };
  let token = init.token;
  if (token === undefined && init.auth !== false) token = (await cookies()).get(SESSION_COOKIE)?.value ?? null;
  if (token) headers.Authorization = `Bearer ${token}`;
  // Forward the visitor's IP (signed with the shared PROXY_SECRET) so the backend can rate-limit per visitor.
  if (process.env.PROXY_SECRET) {
    const h = await requestHeaders();
    const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (ip) {
      headers["x-client-ip"] = ip;
      headers["x-proxy-secret"] = process.env.PROXY_SECRET;
    }
    const ua = h.get("user-agent");
    if (ua) headers["x-client-user-agent"] = ua.slice(0, 300);
  }
  if (init.body !== undefined) headers["Content-Type"] = "application/json";

  try {
    const res = await fetch(`${BACKEND_URL}${path}`, {
      method: init.method ?? "GET",
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, status: res.status, error: data?.error ?? `Request failed (${res.status})` };
    return { ok: true, data: data as T };
  } catch {
    return { ok: false, status: 503, error: "Cannot reach the STORLYTIC service. Please try again shortly." };
  }
}
