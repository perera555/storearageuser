import type { Metadata } from "next";
import { api } from "@/lib/api";
import { getWorkspace } from "@/lib/session";
import { ActionForm } from "@/components/action-form";
import { changePassword, revokeSession, signOutEverywhere, signOutOthers } from "@/app/actions/account";

export const metadata: Metadata = { title: "Account & security" };

type SessionRow = { id: string; audience: string; createdAt: string; lastSeenAt: string; ip: string | null; userAgent: string | null; current: boolean };

function device(ua: string | null) {
  if (!ua) return "Unknown device";
  const browser = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
  return [browser, os].filter(Boolean).join(" on ");
}

export default async function SettingsPage() {
  const { user } = await getWorkspace();
  const res = await api<{ sessions: SessionRow[] }>("/api/auth/sessions");
  const sessions = res.ok ? res.data.sessions : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Account & security</h1>
        <p className="mt-1 text-sm text-slate-400">
          {user.email} · {user.emailVerified ? <span className="text-emerald-300">email verified</span> : <span className="text-amber-300">email not verified</span>}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="font-semibold text-white">Change password</h2>
          <p className="mt-1 text-sm text-slate-400">Your other devices are signed out when you change it.</p>
          <div className="mt-5">
            <ActionForm action={changePassword} submit="Change password" pendingLabel="Saving…">
              <div>
                <label className="label" htmlFor="currentPassword">Current password</label>
                <input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" required className="input" />
              </div>
              <div>
                <label className="label" htmlFor="newPassword">New password</label>
                <input id="newPassword" name="newPassword" type="password" autoComplete="new-password" minLength={8} required className="input" />
              </div>
              <div>
                <label className="label" htmlFor="confirm">Repeat new password</label>
                <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required className="input" />
              </div>
            </ActionForm>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-semibold text-white">Signed-in devices</h2>
          <p className="mt-1 text-sm text-slate-400">Sign out anything you do not recognise.</p>
          <ul className="mt-5 divide-y divide-line">
            {sessions.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-white">
                    {device(s.userAgent)}
                    {s.current && <span className="ml-2 rounded-full bg-teal-400/15 px-2 py-0.5 text-[11px] font-semibold text-teal-200">This device</span>}
                    {s.audience === "admin" && <span className="ml-2 rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-slate-300">Admin panel</span>}
                  </p>
                  <p className="text-xs text-slate-500">
                    {s.ip ?? "unknown IP"} · last active {new Date(s.lastSeenAt).toLocaleString()}
                  </p>
                </div>
                {!s.current && (
                  <form action={revokeSession}>
                    <input type="hidden" name="id" value={s.id} />
                    <button className="btn-ghost h-9 px-3">Sign out</button>
                  </form>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <ActionForm action={signOutOthers} submit="Sign out other devices" pendingLabel="Signing out…" className="space-y-2" />
            <form action={signOutEverywhere}>
              <button className="btn-danger h-11 w-full">Sign out everywhere</button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
