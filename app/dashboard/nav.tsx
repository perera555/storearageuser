"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconBolt, IconBox, IconCard, IconDb, IconFolder, IconGit, IconGlobe, IconGrid, IconShield } from "@/components/icons";

const LINKS = [
  { href: "/dashboard", label: "Overview", icon: IconGrid },
  { href: "/dashboard/projects", label: "Projects", icon: IconFolder },
  { href: "/dashboard/deployments", label: "Deployments", icon: IconBolt },
  { href: "/dashboard/github", label: "GitHub", icon: IconGit },
  { href: "/dashboard/storage", label: "Storage", icon: IconBox },
  { href: "/dashboard/team", label: "Team", icon: IconGlobe },
  { href: "/dashboard/billing", label: "Plans & Billing", icon: IconCard },
  { href: "/dashboard/settings", label: "Security", icon: IconShield },
] as const;
const SOON = [
  { label: "Databases", icon: IconDb },
  { label: "Analytics", icon: IconGlobe },
] as const;

export function DashboardNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              active ? "bg-gradient-to-r from-blue-500/15 to-teal-400/10 text-white ring-1 ring-blue-400/25" : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
            }`}
          >
            <Icon className={`size-4 ${active ? "text-teal-300" : ""}`} />
            <span className="whitespace-nowrap">{label}</span>
          </Link>
        );
      })}
      {SOON.map(({ label, icon: Icon }) => (
        <span key={label} className="hidden items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 lg:flex" title="Coming soon">
          <Icon className="size-4" />
          <span className="whitespace-nowrap">{label}</span>
          <span className="ml-auto rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-500">Soon</span>
        </span>
      ))}
    </nav>
  );
}
