"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { api, SESSION_COOKIE } from "@/lib/api";
import type { ActionResult } from "./auth";

export async function changePassword(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const newPassword = String(formData.get("newPassword") ?? "");
  if (newPassword !== String(formData.get("confirm") ?? "")) return { error: "New passwords do not match" };
  const res = await api<{ revoked: number }>("/api/auth/password/change", {
    method: "POST",
    body: { currentPassword: String(formData.get("currentPassword") ?? ""), newPassword },
  });
  revalidatePath("/dashboard/settings");
  return res.ok ? { ok: `Password changed. ${res.data.revoked} other session(s) signed out.` } : { error: res.error };
}

export async function revokeSession(formData: FormData) {
  await api(`/api/auth/sessions/${encodeURIComponent(String(formData.get("id") ?? ""))}`, { method: "DELETE" });
  revalidatePath("/dashboard/settings");
}

export async function signOutOthers(): Promise<ActionResult> {
  const res = await api<{ revoked: number }>("/api/auth/sessions/revoke-all", { method: "POST", body: { keepCurrent: true } });
  revalidatePath("/dashboard/settings");
  return res.ok ? { ok: `${res.data.revoked} other session(s) signed out.` } : { error: res.error };
}

export async function signOutEverywhere() {
  await api("/api/auth/sessions/revoke-all", { method: "POST", body: { keepCurrent: false } });
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
