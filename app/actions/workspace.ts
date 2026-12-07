"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";

export type ActionState = { error?: string; success?: string } | undefined;

export async function createProject(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const res = await api("/api/projects", {
    method: "POST",
    body: {
      name: String(formData.get("name") ?? ""),
      framework: String(formData.get("framework") ?? "nextjs"),
      repoUrl: String(formData.get("repoUrl") ?? ""),
      branch: String(formData.get("branch") ?? "main") || "main",
    },
  });
  if (!res.ok) return { error: res.error };
  revalidatePath("/dashboard", "layout");
  return { success: "Project created" };
}

export async function deleteProject(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  await api(`/api/projects/${encodeURIComponent(id)}`, { method: "DELETE" });
  revalidatePath("/dashboard", "layout");
}

export async function requestPlan(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const res = await api("/api/upgrade-requests", {
    method: "POST",
    body: {
      requestedPlan: String(formData.get("plan") ?? ""),
      message: String(formData.get("message") ?? "") || undefined,
    },
  });
  if (!res.ok) return { error: res.error };
  revalidatePath("/dashboard/billing");
  return { success: "Request sent. Our team will activate your plan after payment is confirmed." };
}
