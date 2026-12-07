import type { Metadata } from "next";
import { api } from "@/lib/api";
import { getWorkspace } from "@/lib/session";
import type { Project } from "@/lib/types";
import { IconGit, IconTrash } from "@/components/icons";
import { deleteProject } from "@/app/actions/workspace";
import { CreateProjectForm } from "./create-form";

export const metadata: Metadata = { title: "Projects" };

const FRAMEWORK: Record<string, string> = { nextjs: "Next.js", react: "React", node: "Node.js", static: "Static" };
const STATUS: Record<string, string> = {
  READY: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/25",
  BUILDING: "bg-blue-400/10 text-blue-300 ring-blue-400/25",
  ERROR: "bg-rose-400/10 text-rose-300 ring-rose-400/25",
  PAUSED: "bg-slate-400/10 text-slate-300 ring-slate-400/25",
};

export default async function ProjectsPage() {
  const { usage } = await getWorkspace();
  const res = await api<{ projects: Project[] }>("/api/projects");
  const projects = res.ok ? res.data.projects : [];
  const full = usage.projects.used >= usage.projects.limit;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Projects</h1>
        <p className="mt-1 text-sm text-slate-400">
          {usage.projects.used} of {usage.projects.limit} projects used
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <section className="space-y-3">
          {!res.ok && <p className="text-sm text-rose-300">{res.error}</p>}
          {projects.length === 0 ? (
            <div className="card grid place-items-center px-6 py-16 text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-white/5 text-teal-300"><IconGit className="size-6" /></span>
              <h2 className="mt-4 font-semibold text-white">No projects yet</h2>
              <p className="mt-1 max-w-xs text-sm text-slate-400">Register a project now. GitHub deployments are coming soon — nothing is built or hosted yet.</p>
            </div>
          ) : (
            projects.map((p) => (
              <div key={p.id} className="card flex flex-wrap items-center gap-4 p-5 transition hover:border-blue-400/25">
                <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-blue-500/25 to-teal-400/20 text-sm font-bold text-white">
                  {p.name.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate font-semibold text-white">{p.name}</h3>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${STATUS[p.status] ?? STATUS.PAUSED}`}>{p.status.toLowerCase()}</span>
                  </div>
                  <p className="mt-0.5 truncate text-sm text-slate-400">
                    {FRAMEWORK[p.framework] ?? p.framework} · <span className="font-mono">{p.branch}</span>
                    {p.repoUrl && <> · {p.repoUrl.replace("https://github.com/", "")}</>}
                  </p>
                </div>
                <span className="font-mono text-xs text-slate-500">{p.slug}</span>
                <form action={deleteProject}>
                  <input type="hidden" name="id" value={p.id} />
                  <button className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-300" title="Delete project" aria-label={`Delete ${p.name}`}>
                    <IconTrash />
                  </button>
                </form>
              </div>
            ))
          )}
        </section>

        <aside className="card h-fit p-6">
          <h2 className="font-semibold text-white">New project</h2>
          <p className="mt-1 text-sm text-slate-400">Save a project and its repository. Deploying is coming soon.</p>
          <div className="mt-6">
            <CreateProjectForm disabled={full} />
          </div>
        </aside>
      </div>
    </div>
  );
}
