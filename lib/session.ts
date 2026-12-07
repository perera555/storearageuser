import { cache } from "react";
import { redirect } from "next/navigation";
import { api } from "./api";
import type { WorkspaceSummary } from "./types";

/** Loads the signed-in user's workspace once per request; redirects to /login if not signed in. */
export const getWorkspace = cache(async (): Promise<WorkspaceSummary> => {
  const res = await api<WorkspaceSummary>("/api/workspace");
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) redirect("/login");
    throw new Error(res.error);
  }
  return res.data;
});
