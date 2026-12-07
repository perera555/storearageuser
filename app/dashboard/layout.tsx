import { Logo } from "@/components/logo";
import { IconGift, IconLogout } from "@/components/icons";
import { logout } from "@/app/actions/auth";
import { getWorkspace } from "@/lib/session";
import { DashboardNav } from "./nav";
import { VerifyBanner } from "./verify-banner";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const data = await getWorkspace();
  const initials = data.user.name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="bg-aurora min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 z-20 flex flex-col gap-6 border-b border-line bg-ink/80 p-4 backdrop-blur lg:h-screen lg:border-b-0 lg:border-r lg:p-5">
        <div className="flex items-center justify-between">
          <Logo href="/dashboard" />
          <form action={logout} className="lg:hidden">
            <button className="btn-ghost h-9 px-3" aria-label="Sign out"><IconLogout /></button>
          </form>
        </div>
        <DashboardNav />

        <div className="mt-auto hidden space-y-4 lg:block">
          {data.grant ? (
            <div className="rounded-xl border border-amber-300/25 bg-gradient-to-br from-amber-400/15 to-amber-500/5 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
                <IconGift /> Free capacity active
              </div>
              <p className="mt-1 text-xs text-amber-100/70">Granted by STORLYTIC — {data.grant.label}</p>
            </div>
          ) : (
            <div className="rounded-xl border border-line bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">Current plan</p>
              <p className="mt-1 font-semibold text-white">{data.workspace.planDetails.name}</p>
            </div>
          )}
          <div className="flex items-center gap-3 rounded-xl border border-line p-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-500 to-teal-400 text-xs font-bold text-slate-950">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{data.user.name}</p>
              <p className="truncate text-xs text-slate-500">{data.user.email}</p>
            </div>
            <form action={logout}>
              <button className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white" aria-label="Sign out" title="Sign out">
                <IconLogout />
              </button>
            </form>
          </div>
        </div>
      </aside>

      <main className="mx-auto w-full max-w-6xl px-5 py-8 lg:px-10 lg:py-10">
        {!data.user.emailVerified && data.user.verificationRequired && <VerifyBanner email={data.user.email} />}
        {children}
      </main>
    </div>
  );
}
