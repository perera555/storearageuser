import { Logo } from "./logo";
import { IconCheck } from "./icons";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="bg-aurora grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden border-r border-line p-12 lg:flex lg:flex-col">
        <div className="bg-grid pointer-events-none absolute inset-0" />
        <div className="relative">
          <Logo />
        </div>
        <div className="relative mt-auto max-w-md">
          <h2 className="text-4xl font-bold leading-tight text-white">
            Your apps, files and media — <span className="text-gradient">one dashboard.</span>
          </h2>
          <ul className="mt-8 space-y-3 text-slate-300">
            {["Free tier with real capacity", "Upgrade storage and transfer any time", "Clear usage meters, no surprise bills"].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="grid size-6 place-items-center rounded-full bg-teal-400/15 text-teal-300">
                  <IconCheck className="size-3.5" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative mt-12 text-xs text-slate-500">Deploy More. Store More. Scale with Confidence.</p>
      </aside>

      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-3xl font-bold text-white">{title}</h1>
          <p className="mt-2 text-sm text-slate-400">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">{message}</p>;
}
