"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import type { BuildSettings, Deployment, Domain, LogLine, DeployProject, Repo } from "@/lib/deploy-types";

export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
const fail = (r: { ok: false; error: string }) => ({ ok: false as const, error: r.error });
const enc = encodeURIComponent;

// ---------- GitHub ----------
export async function connectGitHub() {
  const res = await api<{ url: string }>("/api/github/install", { method: "POST" });
  if (!res.ok) redirect(`/dashboard/github?error=${enc(res.error)}`);
  redirect(res.data.url);
}

export async function disconnectGitHub() {
  await api("/api/github", { method: "DELETE" });
  revalidatePath("/dashboard/github");
}

export async function listRepos(q: string): Promise<Result<{ repos: Repo[] }>> {
  const res = await api<{ repos: Repo[] }>(`/api/github/repos?q=${enc(q)}`);
  return res.ok ? { ok: true, repos: res.data.repos } : fail(res);
}

export async function repoBranches(repo: string): Promise<Result<{ branches: string[]; defaultBranch: string }>> {
  const res = await api<{ branches: string[]; defaultBranch: string }>(`/api/github/branches?repo=${enc(repo)}`);
  return res.ok ? { ok: true, ...res.data } : fail(res);
}

export async function detectSettings(repo: string, branch: string, root: string): Promise<Result<{ settings: BuildSettings }>> {
  const res = await api<{ settings: BuildSettings }>(`/api/github/detect?repo=${enc(repo)}&branch=${enc(branch)}&root=${enc(root)}`);
  return res.ok ? { ok: true, settings: res.data.settings } : fail(res);
}

// ---------- projects & deployments ----------
export type ImportInput = BuildSettings & {
  name: string;
  repo: string;
  branch: string;
  rootDirectory: string;
  env: { key: string; value: string; targets: string[] }[];
};

export async function importAndDeploy(input: ImportInput): Promise<Result<{ deploymentId: string }>> {
  const res = await api<{ deployment: Deployment }>("/api/projects", { method: "POST", body: { ...input, deploy: true } });
  if (!res.ok) return fail(res);
  revalidatePath("/dashboard", "layout");
  return { ok: true, deploymentId: res.data.deployment.id };
}

export async function pollDeployment(id: string, after: number, stream: "build" | "runtime" = "build") {
  const res = await api<{ deployment: Deployment; project: DeployProject; logs: LogLine[] }>(
    `/api/deployments/${enc(id)}?after=${after}${stream === "runtime" ? "&stream=runtime" : ""}`,
  );
  return res.ok ? { ok: true as const, ...res.data } : fail(res);
}

export async function cancelDeployment(id: string): Promise<Result> {
  const res = await api(`/api/deployments/${enc(id)}/cancel`, { method: "POST" });
  return res.ok ? { ok: true } : fail(res);
}

export async function redeploy(id: string): Promise<Result<{ deploymentId: string }>> {
  const res = await api<{ deployment: Deployment }>(`/api/deployments/${enc(id)}/redeploy`, { method: "POST" });
  return res.ok ? { ok: true, deploymentId: res.data.deployment.id } : fail(res);
}

export async function promote(id: string): Promise<Result> {
  const res = await api(`/api/deployments/${enc(id)}/promote`, { method: "POST" });
  revalidatePath("/dashboard/projects", "layout");
  return res.ok ? { ok: true } : fail(res);
}

export async function deployBranch(projectId: string, branch?: string): Promise<Result<{ deploymentId: string }>> {
  const res = await api<{ deployment: Deployment }>(`/api/projects/${enc(projectId)}/deployments`, { method: "POST", body: branch ? { branch } : {} });
  return res.ok ? { ok: true, deploymentId: res.data.deployment.id } : fail(res);
}

export async function updateProject(projectId: string, data: Record<string, unknown>): Promise<Result> {
  const res = await api(`/api/projects/${enc(projectId)}`, { method: "PATCH", body: data });
  revalidatePath(`/dashboard/projects/${projectId}`);
  return res.ok ? { ok: true } : fail(res);
}

export async function removeProject(projectId: string, confirmName: string, expected: string): Promise<Result> {
  if (confirmName.trim() !== expected) return { ok: false, error: "Type the project name exactly to confirm" };
  const res = await api(`/api/projects/${enc(projectId)}`, { method: "DELETE" });
  if (!res.ok) return fail(res);
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/projects");
}

// ---------- environment variables ----------
export async function saveEnv(projectId: string, vars: { key: string; value: string; targets: string[] }[]): Promise<Result> {
  const res = await api(`/api/projects/${enc(projectId)}/env`, { method: "POST", body: vars });
  revalidatePath(`/dashboard/projects/${projectId}`);
  return res.ok ? { ok: true } : fail(res);
}

export async function deleteEnv(projectId: string, envId: string): Promise<Result> {
  const res = await api(`/api/projects/${enc(projectId)}/env/${enc(envId)}`, { method: "DELETE" });
  revalidatePath(`/dashboard/projects/${projectId}`);
  return res.ok ? { ok: true } : fail(res);
}

// ---------- domains ----------
export async function addDomain(projectId: string, hostname: string): Promise<Result<{ domain: Domain }>> {
  const res = await api<{ domain: Domain }>(`/api/projects/${enc(projectId)}/domains`, { method: "POST", body: { hostname } });
  revalidatePath(`/dashboard/projects/${projectId}`);
  return res.ok ? { ok: true, domain: res.data.domain } : fail(res);
}

export async function verifyDomain(projectId: string, domainId: string): Promise<Result> {
  const res = await api(`/api/projects/${enc(projectId)}/domains/${enc(domainId)}/verify`, { method: "POST" });
  revalidatePath(`/dashboard/projects/${projectId}`);
  return res.ok ? { ok: true } : fail(res);
}

export async function removeDomain(projectId: string, domainId: string): Promise<Result> {
  const res = await api(`/api/projects/${enc(projectId)}/domains/${enc(domainId)}`, { method: "DELETE" });
  revalidatePath(`/dashboard/projects/${projectId}`);
  return res.ok ? { ok: true } : fail(res);
}
