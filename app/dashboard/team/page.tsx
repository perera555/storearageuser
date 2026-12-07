import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { getWorkspace } from "@/lib/session";

export const metadata: Metadata = { title: "Team" };

type Member = { userId: string; name: string; email: string; role: string; since: string };
type Invite = { id: string; email: string; role: string; expiresAt: string };

async function invite(formData: FormData) {
  "use server";
  await api("/api/workspace/invites", { method: "POST", body: { email: String(formData.get("email") ?? ""), role: String(formData.get("role") ?? "MEMBER") } });
  revalidatePath("/dashboard/team");
}

async function revokeInvite(formData: FormData) {
  "use server";
  await api(`/api/workspace/invites/${encodeURIComponent(String(formData.get("id")))}`, { method: "DELETE" });
  revalidatePath("/dashboard/team");
}

async function removeMember(formData: FormData) {
  "use server";
  await api(`/api/workspace/members/${encodeURIComponent(String(formData.get("userId")))}`, { method: "DELETE" });
  revalidatePath("/dashboard/team");
}

const ROLE_HELP: Record<string, string> = {
  OWNER: "Everything, including billing",
  ADMIN: "Projects, deployments, members (not billing)",
  MEMBER: "Projects, deployments and files",
  VIEWER: "Read-only",
};

export default async function TeamPage() {
  const { user } = await getWorkspace();
  const [m, i] = await Promise.all([api<{ members: Member[] }>("/api/workspace/members"), api<{ invites: Invite[] }>("/api/workspace/invites")]);
  const members = m.ok ? m.data.members : [];
  const me = members.find((x) => x.userId === user.id);
  const canManage = me?.role === "OWNER" || me?.role === "ADMIN";
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Team</h1>
        <p className="mt-1 text-sm text-slate-400">People in this workspace and what they can do.</p>
      </div>
      <section className="card overflow-hidden">
        <ul className="divide-y divide-line">
          {members.map((x) => (
            <li key={x.userId} className="flex flex-wrap items-center gap-3 px-5 py-3.5 text-sm">
              <div className="min-w-0 flex-1">
                <p className="truncate text-white">{x.name}{x.userId === user.id && <span className="text-slate-500"> (you)</span>}</p>
                <p className="truncate text-xs text-slate-500">{x.email}</p>
              </div>
              <span className="text-xs text-slate-400" title={ROLE_HELP[x.role]}>{x.role.charAt(0) + x.role.slice(1).toLowerCase()}</span>
              {canManage && x.role !== "OWNER" && x.userId !== user.id && (
                <form action={removeMember}><input type="hidden" name="userId" value={x.userId} /><button className="btn-ghost h-8 px-3 text-xs">Remove</button></form>
              )}
            </li>
          ))}
        </ul>
      </section>
      {canManage && (
        <section className="card space-y-4 p-6">
          <h2 className="font-semibold text-white">Invite someone</h2>
          <form action={invite} className="grid gap-3 md:grid-cols-[1fr_180px_auto]">
            <input name="email" type="email" required placeholder="name@company.com" className="input" aria-label="Email" />
            <select name="role" defaultValue="MEMBER" className="input" aria-label="Role">
              {me?.role === "OWNER" && <option value="ADMIN">Admin</option>}
              <option value="MEMBER">Member</option>
              <option value="VIEWER">Viewer</option>
            </select>
            <button className="btn-primary h-11 px-5">Send invite</button>
          </form>
          <p className="text-xs text-slate-500">{Object.entries(ROLE_HELP).map(([r, h]) => `${r.charAt(0) + r.slice(1).toLowerCase()}: ${h}`).join(" · ")}</p>
          {i.ok && i.data.invites.length > 0 && (
            <ul className="divide-y divide-line rounded-xl border border-line">
              {i.data.invites.map((v) => (
                <li key={v.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                  <span className="flex-1 truncate text-slate-200">{v.email}</span>
                  <span className="text-xs text-slate-400">{v.role.toLowerCase()} · expires {new Date(v.expiresAt).toLocaleDateString()}</span>
                  <form action={revokeInvite}><input type="hidden" name="id" value={v.id} /><button className="btn-ghost h-8 px-3 text-xs">Revoke</button></form>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
