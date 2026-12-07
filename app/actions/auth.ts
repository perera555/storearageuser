"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, SESSION_COOKIE } from "@/lib/api";

export type FormState = { error?: string } | undefined;

async function startSession(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const res = await api<{ token: string }>("/api/auth/login", {
    method: "POST",
    auth: false,
    body: { email: String(formData.get("email") ?? ""), password: String(formData.get("password") ?? ""), audience: "user" },
  });
  if (!res.ok) return { error: res.error };
  await startSession(res.data.token);
  redirect("/dashboard");
}

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  if (password !== String(formData.get("confirm") ?? "")) return { error: "Passwords do not match" };
  const res = await api<{ token: string }>("/api/auth/register", {
    method: "POST",
    auth: false,
    body: { name: String(formData.get("name") ?? ""), email: String(formData.get("email") ?? ""), password },
  });
  if (!res.ok) return { error: res.error };
  await startSession(res.data.token);
  redirect("/dashboard");
}

export async function logout() {
  await api("/api/auth/logout", { method: "POST" }); // ends the session on the server too
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}

export type ActionResult = { ok?: string; error?: string } | undefined;

export async function forgotPassword(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const res = await api<{ message: string }>("/api/auth/password/forgot", {
    method: "POST",
    auth: false,
    body: { email: String(formData.get("email") ?? "") },
  });
  return res.ok ? { ok: res.data.message } : { error: res.error };
}

export async function resetPassword(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const password = String(formData.get("password") ?? "");
  if (password !== String(formData.get("confirm") ?? "")) return { error: "Passwords do not match" };
  const res = await api("/api/auth/password/reset", {
    method: "POST",
    auth: false,
    body: { token: String(formData.get("token") ?? ""), password },
  });
  if (!res.ok) return { error: res.error };
  (await cookies()).delete(SESSION_COOKIE);
  return { ok: "Your password was changed and all devices were signed out. You can sign in now." };
}

export async function confirmEmail(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const res = await api("/api/auth/verify-email/confirm", { method: "POST", auth: false, body: { token: String(formData.get("token") ?? "") } });
  return res.ok ? { ok: "Your email address is verified." } : { error: res.error };
}

export async function resendVerification(): Promise<ActionResult> {
  const res = await api("/api/auth/verify-email/request", { method: "POST" });
  return res.ok ? { ok: "We sent a new link. Check your inbox." } : { error: res.error };
}

export async function acceptInvite(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const res = await api<{ workspace: { name: string } }>("/api/invites/accept", { method: "POST", body: { token: String(formData.get("token") ?? "") } });
  return res.ok ? { ok: `You joined ${res.data.workspace.name}.` } : { error: res.error };
}
