"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconBox, IconCard, IconFolder, IconGrid, IconShield } from "@/components/icons";

const LINKS = [
  { href: "/dashboard", label: "Overview", icon: IconGrid },
  { href: "/dashboard/projects", label: "Projects", icon: IconFolder },
  { href: "/dashboard/storage", label: "Storage", icon: IconBox },
  { href: "/dashboard/billing", label: "Plans & Billing", icon: IconCard },
  { href: "/dashboard/settings", label: "Security", icon: IconShield },
] as const;

export function DashboardNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 lg:flex-col">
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
    </nav>
  );
}
