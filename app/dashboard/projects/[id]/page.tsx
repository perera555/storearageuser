import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { FRAMEWORKS, ago, duration, type Deployment, type DeployProject, type Domain, type EnvVar } from "@/lib/deploy-types";
import { DeploymentRow, StatusBadge } from "@/components/deploy-ui";
import { DangerZone, DeployButton, DomainsPanel, EnvPanel, SettingsForm } from "./panels";

export const metadata: Metadata = { title: "Project" };

const TABS = [
  ["overview", "Overview"],
  ["deployments", "Deployments"],
  ["env", "Environment Variables"],
  ["domains", "Domains"],
  ["settings", "Settings"],
] as const;

export default async function ProjectPage({ params, searchParams }: PageProps<"/dashboard/projects/[id]">) {
  const { id } = await params;
  const tab = String((await searchParams).tab ?? "overview");
  const res = await api<{ project: DeployProject; production: Deployment | null; deployments: Deployment[] }>(`/api/projects/${encodeURIComponent(id)}`);
  if (!res.ok) notFound();
  const { project, production, deployments } = res.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <Link href="/dashboard/projects" className="text-sm text-slate-400 hover:text-white">← Projects</Link>
          <h1 className="mt-2 truncate text-3xl font-bold text-white">{project.name}</h1>
          {project.url ? (
            <a href={project.url} target="_blank" rel="noreferrer" className="text-sm text-teal-300 hover:underline">{project.hostname} ↗</a>
          ) : (
            <p className="text-sm text-slate-500">{project.repoFullName ? "Not live yet" : "No repository connected"}</p>
          )}
        </div>
        <div className="flex gap-2">
          {project.url && <a href={project.url} target="_blank" rel="noreferrer" className="btn-ghost">Visit</a>}
          {project.repoFullName && <DeployButton projectId={project.id} />}
        </div>
      </div>

      {project.repoFullName && project.gitStatus && project.gitStatus !== "CONNECTED" && (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm">
          <p className="font-semibold text-rose-100">GitHub {project.gitStatus === "SUSPENDED" ? "access suspended" : "disconnected"}: deployments are paused</p>
          <p className="mt-1 text-rose-100/80">{project.gitStatusReason}</p>
          <p className="mt-1 text-xs text-rose-100/60">Give the STORLYTIC GitHub App access to this repository again (GitHub page → Manage repositories), or reconnect GitHub.</p>
        </div>
      )}

      <nav className="flex gap-1 overflow-x-auto border-b border-line text-sm">
        {TABS.map(([k, label]) => (
          <Link key={k} href={`?tab=${k}`} className={`whitespace-nowrap px-4 py-2.5 ${tab === k ? "border-b-2 border-teal-300 text-white" : "text-slate-400 hover:text-white"}`}>{label}</Link>
        ))}
      </nav>

      {tab === "overview" && (
        <div className="space-y-6">
          <section className="card grid gap-6 p-6 md:grid-cols-[1fr_1fr]">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500">Production deployment</p>
              {production ? (
                <div className="mt-2 space-y-1">
                  <div className="flex items-center gap-2"><StatusBadge status={production.status} /> <span className="text-sm text-slate-300">{ago(production.createdAt)}</span></div>
                  <p className="truncate text-sm text-white">{production.commitMessage || "Manual deployment"}</p>
                  <Link href={`/dashboard/deployments/${production.id}`} className="text-sm text-teal-300 hover:underline">View build logs</Link>
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-400">No successful production deployment yet.</p>
              )}
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <dt className="text-slate-500">Repository</dt>
              <dd className="truncate text-white">{project.repoUrl ? <a href={project.repoUrl} target="_blank" rel="noreferrer" className="hover:underline">{project.repoFullName}</a> : project.repoFullName ?? "—"}</dd>
              <dt className="text-slate-500">GitHub connection</dt>
              <dd className={project.gitStatus && project.gitStatus !== "CONNECTED" ? "text-rose-300" : "text-emerald-300"}>
                {!project.repoFullName ? "—" : project.gitStatus === "SUSPENDED" ? "Suspended" : project.gitStatus === "DISCONNECTED" ? "Disconnected" : "Connected"}
              </dd>
              <dt className="text-slate-500">Production branch</dt>
              <dd className="font-mono text-white">{project.branch}</dd>
              <dt className="text-slate-500">Framework</dt>
              <dd className="text-white">{FRAMEWORKS[project.framework] ?? project.framework}</dd>
              <dt className="text-slate-500">Automatic deploys</dt>
              <dd className="text-white">{project.autoDeploy ? "On every push" : "Off"}</dd>
              <dt className="text-slate-500">Last build time</dt>
              <dd className="text-white">{duration(deployments.find((d) => d.buildDurationMs)?.buildDurationMs ?? null)}</dd>
            </dl>
          </section>
          <section className="card overflow-hidden">
            <h2 className="border-b border-line px-5 py-3 font-semibold text-white">Recent deployments</h2>
            <div className="divide-y divide-line">
              {deployments.length ? deployments.slice(0, 5).map((d) => <DeploymentRow key={d.id} d={d} />) : <p className="px-5 py-8 text-sm text-slate-400">No deployments yet.</p>}
            </div>
          </section>
          <section className="grid gap-4 md:grid-cols-2">
            <div className="card p-5 text-sm text-slate-400"><p className="font-semibold text-white">Analytics</p>Traffic and request statistics are coming soon. No numbers are shown until they are really measured.</div>
            <div className="card p-5 text-sm text-slate-400"><p className="font-semibold text-white">Runtime logs</p>Open a deployment and choose “Runtime logs” to see output from a running server app.</div>
          </section>
        </div>
      )}

      {tab === "deployments" && (
        <section className="card divide-y divide-line overflow-hidden">
          {deployments.length ? deployments.map((d) => <DeploymentRow key={d.id} d={d} />) : <p className="px-5 py-8 text-sm text-slate-400">No deployments yet.</p>}
        </section>
      )}

      {tab === "env" && <EnvTab projectId={project.id} />}
      {tab === "domains" && <DomainsTab project={project} />}
      {tab === "settings" && (
        <div className="space-y-6">
          <SettingsForm project={project} />
          <DangerZone projectId={project.id} name={project.name} />
        </div>
      )}
    </div>
  );
}

async function EnvTab({ projectId }: { projectId: string }) {
  const res = await api<{ env: EnvVar[] }>(`/api/projects/${encodeURIComponent(projectId)}/env`);
  return <EnvPanel projectId={projectId} vars={res.ok ? res.data.env : []} />;
}

async function DomainsTab({ project }: { project: DeployProject }) {
  const res = await api<{ domains: Domain[]; cnameTarget: string }>(`/api/projects/${encodeURIComponent(project.id)}/domains`);
  return <DomainsPanel projectId={project.id} hostname={project.hostname} domains={res.ok ? res.data.domains : []} />;
}
