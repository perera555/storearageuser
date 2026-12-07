export type DeploymentStatus = "QUEUED" | "BUILDING" | "READY" | "FAILED" | "CANCELED";

export type Deployment = {
  id: string;
  projectId: string;
  projectName?: string;
  target: "PRODUCTION" | "PREVIEW";
  status: DeploymentStatus;
  trigger: string;
  branch: string;
  commitSha: string | null;
  commitMessage: string | null;
  alias: string;
  framework: string;
  errorMessage: string | null;
  cancelRequested: boolean;
  createdAt: string;
  startedAt: string | null;
  readyAt: string | null;
  finishedAt: string | null;
  buildDurationMs: number | null;
  url: string | null;
  isProduction: boolean;
};

export type DeployProject = {
  id: string;
  name: string;
  slug: string;
  framework: string;
  branch: string;
  status: string;
  repoFullName: string | null;
  repoUrl: string | null;
  subdomain: string | null;
  hostname: string | null;
  url: string | null;
  rootDirectory: string;
  packageManager: string;
  installCommand: string | null;
  buildCommand: string | null;
  outputDirectory: string | null;
  startCommand: string | null;
  nodeVersion: string;
  autoDeploy: boolean;
  productionDeploymentId: string | null;
  gitStatus?: "CONNECTED" | "DISCONNECTED" | "SUSPENDED";
  gitStatusReason?: string | null;
  createdAt: string;
  latestDeployment?: Deployment | null;
};

export type BuildSettings = {
  framework: string;
  packageManager: string;
  installCommand: string | null;
  buildCommand: string | null;
  outputDirectory: string | null;
  startCommand: string | null;
  nodeVersion: string;
  detected?: boolean;
};

export type Repo = { id: string; fullName: string; private: boolean; defaultBranch: string; pushedAt: string | null };
export type LogLine = { id: number; createdAt: string; stream: string; line: string };
export type EnvVar = { id: string; key: string; targets: string[]; updatedAt: string; value: string };
export type Domain = { id: string; hostname: string; verified: boolean; dns: { type: string; name: string; value: string }[] };
export type GitHubStatus = { configured: boolean; deploymentsEnabled?: boolean; connected: boolean; suspended?: boolean; account: { login: string; type: string } | null; manageUrl: string | null };

export const FRAMEWORKS: Record<string, string> = { nextjs: "Next.js", vite: "Vite", react: "React", node: "Node.js", static: "Static website" };
export const TERMINAL: DeploymentStatus[] = ["READY", "FAILED", "CANCELED"];

export const STATUS_STYLE: Record<string, string> = {
  READY: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/25",
  BUILDING: "bg-blue-400/10 text-blue-300 ring-blue-400/25",
  QUEUED: "bg-slate-400/10 text-slate-300 ring-slate-400/25",
  FAILED: "bg-rose-400/10 text-rose-300 ring-rose-400/25",
  ERROR: "bg-rose-400/10 text-rose-300 ring-rose-400/25",
  CANCELED: "bg-slate-400/10 text-slate-400 ring-slate-400/20",
};

export function ago(iso: string) {
  const s = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
}

export const duration = (ms: number | null) => (ms == null ? "—" : ms < 60_000 ? `${Math.round(ms / 1000)}s` : `${Math.floor(ms / 60_000)}m ${Math.round((ms % 60_000) / 1000)}s`);
