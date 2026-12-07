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
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
