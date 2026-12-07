import Link from "next/link";

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient id="stl-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#2dd4bf" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#stl-g)" />
      <path d="M9 11.5c0-1.4 3.1-2.5 7-2.5s7 1.1 7 2.5-3.1 2.5-7 2.5-7-1.1-7-2.5Z" fill="#06101f" opacity=".9" />
      <path d="M9 16c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5M9 20.5c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5M9 11.5v9M23 11.5v9" stroke="#06101f" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity=".9" />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5">
      <LogoMark />
      <span className="text-[15px] font-bold tracking-[0.14em] text-white">
        STORLYTIC<span className="ml-1.5 font-medium tracking-normal text-slate-400">Cloud</span>
      </span>
    </Link>
  );
}
