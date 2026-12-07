"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createProject } from "@/app/actions/workspace";

export function CreateProjectForm({ disabled }: { disabled: boolean }) {
  const [state, action, pending] = useActionState(createProject, undefined);

  if (disabled) {
    return (
      <div className="rounded-xl border border-amber-300/25 bg-amber-400/10 p-4 text-sm text-amber-100">
        You have reached your project limit.
        <Link href="/dashboard/billing" className="btn-primary mt-3 w-full">Upgrade plan</Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="name">Project name</label>
        <input id="name" name="name" required minLength={2} maxLength={60} className="input" placeholder="my-website" />
      </div>
      <div>
        <label className="label" htmlFor="framework">Framework</label>
        <select id="framework" name="framework" className="input" defaultValue="nextjs">
          <option value="nextjs">Next.js</option>
          <option value="react">React</option>
          <option value="node">Node.js</option>
          <option value="static">Static site</option>
        </select>
      </div>
      <div>
        <label className="label" htmlFor="repoUrl">GitHub repository (optional)</label>
        <input id="repoUrl" name="repoUrl" type="url" className="input" placeholder="https://github.com/you/repo" />
      </div>
      <div>
        <label className="label" htmlFor="branch">Branch</label>
        <input id="branch" name="branch" className="input" defaultValue="main" />
      </div>
      {state?.error && <p className="text-sm text-rose-300">{state.error}</p>}
      {state?.success && <p className="text-sm text-emerald-300">{state.success}</p>}
      <button disabled={pending} className="btn-primary h-11 w-full">{pending ? "Creating…" : "Create project"}</button>
    </form>
  );
}
