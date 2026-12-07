import Link from "next/link";
import { cookies } from "next/headers";
import { Logo } from "@/components/logo";
import { IconBolt, IconBox, IconCheck, IconDb, IconGift, IconGit, IconGlobe, IconShield } from "@/components/icons";
import { api, SESSION_COOKIE } from "@/lib/api";
import { formatGb, type Plan } from "@/lib/types";

const FEATURES = [
  { icon: IconGit, title: "Git-based deploys", body: "Connect a GitHub repository and ship preview and production deployments from every push." },
  { icon: IconBox, title: "Expandable storage", body: "Object storage with clear quotas. Add capacity in one click when your project grows." },
  { icon: IconGlobe, title: "Global media delivery", body: "Serve images and files through a CDN, with image optimisation built in." },
  { icon: IconDb, title: "Managed PostgreSQL", body: "Provision databases with backups and restore workflows alongside your apps." },
  { icon: IconBolt, title: "Transparent usage", body: "Live meters for storage, transfer, projects and build minutes, with alerts at 70%, 85% and 95%." },
  { icon: IconShield, title: "Secure by default", body: "Private buckets, signed URLs, isolated builds and workspace-level tenant isolation." },
];

export default async function Home() {
  const signedIn = (await cookies()).has(SESSION_COOKIE);
  const res = await api<{ plans: Plan[] }>("/api/plans", { auth: false });
  const plans = res.ok ? res.data.plans : [];
  const free = plans.find((p) => p.tier === "FREE");

  return (
    <div className="bg-aurora relative min-h-screen overflow-hidden">
      <div className="bg-grid pointer-events-none absolute inset-0 h-[720px]" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
          <a href="#features" className="hover:text-white">Features</a>
          <a href="#pricing" className="hover:text-white">Pricing</a>
        </nav>
        <div className="flex items-center gap-3">
          {signedIn ? (
            <Link href="/dashboard" className="btn-primary">Open dashboard</Link>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">Sign in</Link>
              <Link href="/register" className="btn-primary">Start free</Link>
            </>
          )}
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-24 pt-16 text-center md:pt-24">
        <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-3.5 py-1 text-xs font-medium text-teal-200">
          <IconGift className="size-3.5" /> Generous free tier — no card required
        </span>
        <h1 className="mx-auto mt-7 max-w-4xl text-5xl font-bold leading-[1.05] tracking-tight text-white md:text-7xl">
          Deploy more. Store more.
          <br />
          <span className="text-gradient">Scale with confidence.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-400">
          One platform to deploy websites and apps, store files and media, and grow capacity with clear, upgradeable
          quotas — no surprise bills.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link href={signedIn ? "/dashboard" : "/register"} className="btn-primary h-12 px-6 text-base">
            {signedIn ? "Go to dashboard" : "Create free account"}
          </Link>
          <a href="#pricing" className="btn-ghost h-12 px-6 text-base">See plans</a>
        </div>

        {free && (
          <div className="mx-auto mt-16 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
            {[
              [formatGb(free.storageGb), "storage free"],
              [formatGb(free.transferGb), "transfer / month"],
              [String(free.projectLimit), "projects"],
              [free.buildMinutes.toLocaleString(), "build minutes"],
            ].map(([v, l]) => (
              <div key={l} className="bg-navy/90 px-4 py-6">
                <div className="text-2xl font-semibold text-white">{v}</div>
                <div className="mt-1 text-xs uppercase tracking-wider text-slate-500">{l}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section id="features" className="relative z-10 mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold text-white md:text-4xl">Everything to ship and grow</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-slate-400">Hosting, storage, delivery and data in one account.</p>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="card p-6 transition hover:border-blue-400/30">
              <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-blue-500/20 to-teal-400/20 text-teal-300">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-5 font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="relative z-10 mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold text-white md:text-4xl">Simple, upgradeable plans</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-slate-400">
          Start free. Upgrade only when you need more — every limit is published.
        </p>
        {plans.length === 0 ? (
          <p className="mt-12 text-center text-slate-500">Pricing is loading — please refresh shortly.</p>
        ) : (
          <div className="mt-12 grid gap-4 md:grid-cols-3 lg:grid-cols-5">
            {plans.map((p) => {
              const featured = p.tier === "GROWTH";
              return (
                <div
                  key={p.tier}
                  className={`card relative flex flex-col p-6 ${featured ? "border-blue-400/50 bg-gradient-to-b from-blue-500/10 to-panel/70 shadow-2xl shadow-blue-500/10" : ""}`}
                >
                  {featured && (
                    <span className="absolute -top-3 left-6 rounded-full bg-gradient-to-r from-blue-500 to-teal-400 px-2.5 py-0.5 text-[11px] font-bold text-slate-950">
                      POPULAR
                    </span>
                  )}
                  <h3 className="font-semibold text-white">{p.name}</h3>
                  <p className="mt-1 min-h-10 text-xs text-slate-500">{p.bestFor}</p>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-white">${p.priceUsd}</span>
                    <span className="text-sm text-slate-500">/mo</span>
                  </div>
                  <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-300">
                    {[
                      `${formatGb(p.storageGb)} storage`,
                      `${formatGb(p.transferGb)} transfer / month`,
                      `${p.projectLimit} projects`,
                      `${p.buildMinutes.toLocaleString()} build minutes`,
                    ].map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <IconCheck className="size-4 shrink-0 text-teal-400" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Link href={signedIn ? "/dashboard/billing" : "/register"} className={`${featured ? "btn-primary" : "btn-ghost"} mt-6 w-full`}>
                    {p.priceUsd === 0 ? "Start free" : "Choose " + p.name}
                  </Link>
                </div>
              );
            })}
          </div>
        )}
        <p className="mt-6 text-center text-xs text-slate-500">
          Need more? Enterprise capacity is available on request. Prices in USD, excluding applicable taxes.
        </p>
      </section>

      <footer className="relative z-10 border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-slate-500 md:flex-row">
          <Logo />
          <p>© {new Date().getFullYear()} STORLYTIC Cloud. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
