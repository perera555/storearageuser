import type { Metadata } from "next";
import Link from "next/link";
import { api } from "@/lib/api";
import type { GitHubStatus } from "@/lib/deploy-types";
import { connectGitHub } from "@/app/actions/deploy";
import { IconGit } from "@/components/icons";
import { ImportFlow } from "./import-flow";

export const metadata: Metadata = { title: "Add New Project" };

export default async function NewProjectPage() {
  const gh = await api<GitHubStatus>("/api/github");
  const status = gh.ok ? gh.data : null;
  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/projects" className="text-sm text-slate-400 hover:text-white">← Projects</Link>
        <h1 className="mt-2 text-3xl font-bold text-white">Add New Project</h1>
        <p className="mt-1 text-sm text-slate-400">Import a Git repository, check the detected settings, and deploy.</p>
      </div>

      {status && !status.deploymentsEnabled && (
        <p className="rounded-xl border border-amber-300/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
          Deployments are coming soon: STORLYTIC build servers are not online yet. You can explore the import flow, but nothing will be built or hosted until then.
        </p>
      )}
      {status && !status.connected && (
        <div className="card flex flex-wrap items-center gap-4 p-5">
          <span className="grid size-11 place-items-center rounded-xl bg-white/5 text-teal-300"><IconGit className="size-5" /></span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-white">Connect GitHub to import your repositories</p>
            <p className="text-sm text-slate-400">
              {status.configured
                ? "You choose which repositories STORLYTIC can read. Access tokens stay on our servers."
                : "The STORLYTIC GitHub App is not set up on this server yet, so GitHub repositories cannot be imported."}
            </p>
          </div>
          {status.configured && (
            <form action={connectGitHub}>
              <button className="btn-primary h-10">Connect GitHub</button>
            </form>
          )}
        </div>
      )}

      <ImportFlow connectedAs={status?.account?.login ?? null} />
    </div>
  );
}
