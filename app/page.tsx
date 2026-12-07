import Link from "next/link";
import { cookies } from "next/headers";
import { Logo } from "@/components/logo";
import { IconBolt, IconBox, IconCheck, IconDb, IconGift, IconGit, IconGlobe, IconShield } from "@/components/icons";
import { api, SESSION_COOKIE } from "@/lib/api";
import { formatGb, type Plan } from "@/lib/types";
import { ADMIN_URL, SITE_URL } from "@/lib/site";

// Only features marked "available" exist today. Everything else is labelled "Coming soon"
// on the page and must not be described as available until it is built and tested.
type Feature = { icon: typeof IconBox; title: string; body: string; available: boolean };
const FEATURES: Feature[] = [
  { icon: IconBox, title: "Private file storage", body: "Upload, download and manage files from your dashboard. Files are private and shared only through short-lived signed links.", available: true },
  { icon: IconBolt, title: "Clear storage limits", body: "A live storage meter on your dashboard, with warnings at 70%, 85% and 95%. Hard limits — no overage charges.", available: true },
  { icon: IconGift, title: "Buy more storage", body: "Stay on your plan and add +100 GB storage blocks, or move to a larger plan, when you need more.", available: true },
  { icon: IconShield, title: "Workspace isolation", body: "Every account has its own workspace. Files and projects of one customer are never visible to another.", available: true },
  { icon: IconGit, title: "GitHub deployments", body: "Connect a GitHub repository and deploy previews and production from every push.", available: false },
  { icon: IconGlobe, title: "Image and video delivery", body: "Serve media through a global CDN with image resizing.", available: false },
  { icon: IconDb, title: "Managed PostgreSQL", body: "Databases with backups, next to your apps.", available: false },
  { icon: IconCheck, title: "Custom domains and SSL", body: "Use your own domain with automatic certificates.", available: false },
];

// Only rows that can be checked against Vercel's published Hobby limits
// (vercel.com/docs/limits, checked December 2026) and that STORLYTIC provides today.
const COMPARE: { label: string; ours: (f: Plan) => string; vercel: string }[] = [
  { label: "File (object) storage", ours: (f) => formatGb(f.storageGb), vercel: "1 GB (Vercel Blob)" },
  { label: "Card required to start", ours: () => "No", vercel: "No" },
];

export default async function Home() {
  const signedIn = (await cookies()).has(SESSION_COOKIE);
  const res = await api<{ plans: Plan[] }>("/api/plans", { auth: false });
  const plans = res.ok ? res.data.plans : [];
  const free = plans.find((p) => p.tier === "FREE");

  // Structured data helps search engines understand the site and its main pages.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: "STORLYTIC Cloud", url: `${SITE_URL}/` },
      { "@type": "WebSite", "@id": `${SITE_URL}/#site`, name: "STORLYTIC Cloud", url: `${SITE_URL}/`, publisher: { "@id": `${SITE_URL}/#org` } },
      ...[
        ["Sign in", "/login"],
        ["Create free account", "/register"],
        ["Pricing", "/#pricing"],
        ["Compare free plans", "/#compare"],
      ].map(([name, path]) => ({ "@type": "SiteNavigationElement", name, url: `${SITE_URL}${path}` })),
      ...(free
        ? [
            {
              "@type": "Product",
              name: "STORLYTIC Cloud",
              brand: { "@id": `${SITE_URL}/#org` },
              offers: plans.map((p) => ({ "@type": "Offer", name: p.name, price: p.priceUsd, priceCurrency: "USD", url: `${SITE_URL}/register` })),
            },
          ]
        : []),
    ],
  };

  return (
    <div className="bg-aurora relative min-h-screen overflow-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="bg-grid pointer-events-none absolute inset-0 h-[720px]" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
          <a href="#features" className="hover:text-white">Features</a>
          <a href="#compare" className="hover:text-white">Compare</a>
          <a href="#pricing" className="hover:text-white">Pricing</a>
          <a href={`${ADMIN_URL}/login`} className="hover:text-white">Admin</a>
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
          <IconGift className="size-3.5" /> 15 GB free file storage — no card required
        </span>
        <h1 className="mx-auto mt-7 max-w-4xl text-5xl font-bold leading-[1.05] tracking-tight text-white md:text-7xl">
          Deploy more. Store more.
          <br />
          <span className="text-gradient">Scale with confidence.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-400">
          Store your files privately today with clear, upgradeable limits — no surprise bills. App hosting, GitHub
          deployments and media delivery are coming soon.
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
              [formatGb(free.storageGb), "file storage free"],
              ["500 MB", "per file"],
              ["Private", "signed links only"],
              ["$0", "no card required"],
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
        <h2 className="text-center text-3xl font-bold text-white md:text-4xl">What you get</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-slate-400">
          File storage is available now. Hosting, deployments, media delivery and databases are being built.
        </p>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body, available }) => (
            <div key={title} className={`card p-6 transition hover:border-blue-400/30 ${available ? "" : "opacity-70"}`}>
              <div className="flex items-start justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-blue-500/20 to-teal-400/20 text-teal-300">
                  <Icon className="size-5" />
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${
                    available ? "bg-emerald-400/10 text-emerald-300 ring-emerald-400/25" : "bg-white/5 text-slate-400 ring-white/10"
                  }`}
                >
                  {available ? "Available now" : "Coming soon"}
                </span>
              </div>
              <h3 className="mt-5 font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {free && (
        <section id="compare" className="relative z-10 mx-auto max-w-4xl px-6 py-20">
          <h2 className="text-center text-3xl font-bold text-white md:text-4xl">
            More free <span className="text-gradient">file storage</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-slate-400">
            Register and store files free. When you need more, upgrade your plan or add storage.
          </p>
          <div className="card mt-10 overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-white/[0.02] text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-medium">Free plan</th>
                  <th className="px-5 py-4 font-semibold text-teal-300">STORLYTIC Free</th>
                  <th className="px-5 py-4 font-medium">Vercel Hobby</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {COMPARE.map((row) => (
                  <tr key={row.label}>
                    <td className="px-5 py-3.5 text-slate-400">{row.label}</td>
                    <td className="px-5 py-3.5 font-semibold text-white">{row.ours(free)}</td>
                    <td className="px-5 py-3.5 text-slate-500">{row.vercel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-center text-xs text-slate-500">
            Vercel Hobby figures are from Vercel&apos;s published limits (vercel.com/docs/limits, checked December 2026) and may
            change. Vercel is a trademark of Vercel Inc.
          </p>
        </section>
      )}

      <section id="pricing"className="relative z-10 mx-auto max-w-6xl px-6 py-20">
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
                    <li className="flex items-center gap-2">
                      <IconCheck className="size-4 shrink-0 text-teal-400" /> {formatGb(p.storageGb)} file storage
                    </li>
                  </ul>
                  <p className="mt-4 text-[11px] leading-5 text-slate-500">
                    With hosting (coming soon): {formatGb(p.transferGb)} transfer / mo, {p.projectLimit} projects,{" "}
                    {p.buildMinutes.toLocaleString()} build min
                  </p>
                  <Link href={signedIn ? "/dashboard/billing" : "/register"} className={`${featured ? "btn-primary" : "btn-ghost"} mt-6 w-full`}>
                    {p.priceUsd === 0 ? "Start free" : "Choose " + p.name}
                  </Link>
                </div>
              );
            })}
          </div>
        )}
        <p className="mt-6 text-center text-xs text-slate-500">
          Prices in USD, excluding applicable taxes. Card payment is not live yet — paid upgrades are requested from your
          dashboard and confirmed by our team. Hosting limits apply once hosting launches.
        </p>
      </section>

      <footer className="relative z-10 border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-slate-500 md:flex-row">
          <Logo />
          <div className="flex items-center gap-5">
            <Link href="/login" className="hover:text-white">Customer sign in</Link>
            <a href={`${ADMIN_URL}/login`} className="inline-flex items-center gap-1.5 hover:text-white">
              <IconShield className="size-4" /> Admin portal
            </a>
          </div>
          <p>© {new Date().getFullYear()} STORLYTIC Cloud. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
