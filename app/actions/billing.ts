"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";

type Result<T> = { ok: true; data: T } | { ok: false; error: string };

export async function openBillingPortal(): Promise<Result<{ url: string }>> {
  const res = await api<{ url: string }>("/api/billing/portal", { method: "POST" });
  return res.ok ? { ok: true, data: res.data } : { ok: false, error: res.error };
}

export async function switchPlan(plan: string): Promise<Result<null>> {
  const res = await api("/api/billing/change-plan", { method: "POST", body: { plan } });
  revalidatePath("/dashboard", "layout");
  return res.ok ? { ok: true, data: null } : { ok: false, error: res.error };
}

export type AddonResult =
  | { mode: "checkout"; items: { priceId: string; quantity: number }[] }
  | { mode: "updated" }
  | { mode: "requested" };

export async function buyAddon(key: string, qty: number): Promise<Result<AddonResult>> {
  const res = await api<AddonResult>("/api/billing/addons", { method: "POST", body: { key, qty } });
  revalidatePath("/dashboard", "layout");
  return res.ok ? { ok: true, data: res.data } : { ok: false, error: res.error };
}
