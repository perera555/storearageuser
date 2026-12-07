"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";

type Result<T> = { ok: true; data: T } | { ok: false; error: string };

export async function requestUpload(name: string, sizeBytes: number, contentType: string): Promise<Result<{ uploadUrl: string; pathname: string; name: string }>> {
  const res = await api<{ uploadUrl: string; pathname: string; name: string }>("/api/files/upload-url", {
    method: "POST",
    body: { name, sizeBytes, contentType: contentType || "application/octet-stream" },
  });
  return res.ok ? { ok: true, data: res.data } : { ok: false, error: res.error };
}

export async function finishUpload(pathname: string, name: string): Promise<Result<null>> {
  const res = await api("/api/files/complete", { method: "POST", body: { pathname, name } });
  revalidatePath("/dashboard", "layout");
  return res.ok ? { ok: true, data: null } : { ok: false, error: res.error };
}

export async function downloadLink(id: string): Promise<Result<{ url: string }>> {
  const res = await api<{ url: string }>(`/api/files/${encodeURIComponent(id)}`);
  return res.ok ? { ok: true, data: { url: res.data.url } } : { ok: false, error: res.error };
}

export async function removeFile(id: string): Promise<Result<null>> {
  const res = await api(`/api/files/${encodeURIComponent(id)}`, { method: "DELETE" });
  revalidatePath("/dashboard", "layout");
  return res.ok ? { ok: true, data: null } : { ok: false, error: res.error };
}
