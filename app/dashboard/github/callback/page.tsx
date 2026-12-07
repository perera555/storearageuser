import { redirect } from "next/navigation";
import { api } from "@/lib/api";

/** GitHub redirects here after the App is installed (Setup URL). The backend checks state + ownership. */
export default async function GitHubCallback({ searchParams }: PageProps<"/dashboard/github/callback">) {
  const sp = await searchParams;
  const get = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  if (get("setup_action") === "request") redirect(`/dashboard/github?error=${encodeURIComponent("Installation requested — an organization owner must approve it on GitHub first.")}`);
  const res = await api("/api/github/callback", { method: "POST", body: { installationId: get("installation_id"), state: get("state"), code: get("code") } });
  redirect(res.ok ? "/dashboard/github?connected=1" : `/dashboard/github?error=${encodeURIComponent(res.error)}`);
}
