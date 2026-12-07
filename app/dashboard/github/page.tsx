import type { Metadata } from "next";
import { api } from "@/lib/api";
import type { GitHubStatus } from "@/lib/deploy-types";
import { connectGitHub, disconnectGitHub } from "@/app/actions/deploy";
import { IconGit } from "@/components/icons";

export const metadata: Metadata = { title: "GitHub" };

export default async function GitHubPage({ searchParams }: PageProps<"/dashboard/github">) {
  const sp = await searchParams;
  const res = await api<GitHubStatus>("/api/github");
  const s = res.ok ? res.data : null;
  const error = typeof sp.error === "string" ? sp.error : null;
  const connected = typeof sp.connected === "string";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">GitHub</h1>
        <p className="mt-1 text-sm text-slate-400">Connect GitHub to import repositories and deploy automatically on every push.</p>
      </div>
      {error && <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</p>}
      {connected && <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">GitHub connected.</p>}

      <section className="card flex flex-wrap items-center gap-4 p-6">
        <span className="grid size-12 place-items-center rounded-2xl bg-white/5 text-teal-300"><IconGit className="size-6" /></span>
        <div className="min-w-0 flex-1">
          {s?.connected ? (
            <>
              <p className="font-semibold text-white">
                Connected to {s.account?.login}
                {s.suspended && <span className="ml-2 rounded-full bg-rose-400/10 px-2 py-0.5 text-xs text-rose-300">Suspended on GitHub</span>}
              </p>
              <p className="text-sm text-slate-400">{s.account?.type === "Organization" ? "Organization" : "Personal account"} · choose which repositories STORLYTIC can access on GitHub.</p>
            </>
          ) : (
            <>
              <p className="font-semibold text-white">Not connected</p>
              <p className="text-sm text-slate-400">
                {s?.configured ? "Install the STORLYTIC GitHub App and pick the repositories to share." : "The GitHub App is not configured on this server yet."}
              </p>
            </>
          )}
        </div>
        {s?.connected ? (
          <div className="flex gap-2">
            {s.manageUrl && <a href={s.manageUrl} target="_blank" rel="noreferrer" className="btn-ghost h-10">Manage repositories ↗</a>}
            <form action={disconnectGitHub}><button className="btn-danger h-10">Disconnect</button></form>
          </div>
        ) : (
          s?.configured && <form action={connectGitHub}><button className="btn-primary h-10">Connect GitHub</button></form>
        )}
      </section>

      <section className="card p-6 text-sm text-slate-400">
        <h2 className="font-semibold text-white">How access works</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>STORLYTIC only reads the repositories you select in GitHub, and can never push code.</li>
          <li>Short-lived access tokens are created on our servers for each build and are never sent to your browser or stored.</li>
          <li>Every push webhook is signature-checked before a deployment starts.</li>
        </ul>
      </section>
    </div>
  );
}
