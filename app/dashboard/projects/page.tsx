import type { Metadata } from "next";
import Link from "next/link";
import { api } from "@/lib/api";
import { getWorkspace } from "@/lib/session";
import { FRAMEWORKS, ago, type DeployProject } from "@/lib/deploy-types";
import { IconGit } from "@/components/icons";
import { StatusBadge } from "@/components/deploy-ui";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const { usage } = await getWorkspace();
  const res = await api<{ projects: DeployProject[] }>("/api/projects");
  const projects = res.ok ? res.data.projects : [];
  const full = usage.projects.used >= usage.projects.limit;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Projects</h1>
          <p className="mt-1 text-sm text-slate-400">{usage.projects.used} of {usage.projects.limit} projects used</p>
        </div>
        {full ? (
          <Link href="/dashboard/billing" className="btn-ghost">Project limit reached — upgrade</Link>
        ) : (
          <Link href="/dashboard/new" className="btn-primary">Add New Project</Link>
        )}
      </div>

      {!res.ok && <p className="text-sm text-rose-300">{res.error}</p>}
      {projects.length === 0 ? (
        <div className="card grid place-items-center px-6 py-16 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-white/5 text-teal-300"><IconGit className="size-6" /></span>
          <h2 className="mt-4 font-semibold text-white">No projects yet</h2>
          <p className="mt-1 max-w-sm text-sm text-slate-400">Import a Git repository: STORLYTIC detects the framework, builds it and gives you a live address.</p>
          <Link href="/dashboard/new" className="btn-primary mt-6">Import Git Repository</Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => {
            const d = p.latestDeployment;
            return (
              <Link key={p.id} href={`/dashboard/projects/${p.id}`} className="card block p-5 transition hover:border-blue-400/30">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-blue-500/25 to-teal-400/20 text-sm font-bold text-white">{p.name.slice(0, 2).toUpperCase()}</span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-white">{p.name}</h3>
                    <p className="truncate text-xs text-slate-400">{p.hostname && p.url ? p.hostname : p.repoFullName ? "Not live yet" : "No repository"}</p>
                  </div>
                  {p.repoFullName && p.gitStatus && p.gitStatus !== "CONNECTED" ? (
                    <span className="rounded-full bg-rose-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300 ring-1 ring-rose-400/25">{p.gitStatus === "SUSPENDED" ? "Git suspended" : "Git disconnected"}</span>
                  ) : (
                    d && <StatusBadge status={d.status} />
                  )}
                </div>
                <div className="mt-4 space-y-1 text-xs text-slate-400">
                  {p.repoFullName && <p className="flex items-center gap-1.5 truncate"><IconGit className="size-3.5" /> {p.repoFullName}</p>}
                  <p>
                    {FRAMEWORKS[p.framework] ?? p.framework} · <span className="font-mono">{p.branch}</span>
                    {d && <> · {d.commitMessage ? `“${d.commitMessage.slice(0, 40)}” ` : ""}{ago(d.createdAt)}</>}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
