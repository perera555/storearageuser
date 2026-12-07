import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { AuthShell } from "@/components/auth-shell";
import { ActionForm } from "@/components/action-form";
import { acceptInvite } from "@/app/actions/auth";
import { SESSION_COOKIE } from "@/lib/api";

export const metadata: Metadata = { title: "Workspace invitation", robots: { index: false } };

export default async function InvitePage({ searchParams }: PageProps<"/invite">) {
  const { token } = await searchParams;
  const signedIn = (await cookies()).has(SESSION_COOKIE);
  return (
    <AuthShell title="Join a workspace" subtitle="Accept the invitation with the account for the invited email address.">
      {typeof token !== "string" ? (
        <p className="text-sm text-rose-200">This invitation link is incomplete.</p>
      ) : signedIn ? (
        <ActionForm action={acceptInvite} submit="Accept invitation" pendingLabel="Joining…" hideOnSuccess>
          <input type="hidden" name="token" value={token} />
        </ActionForm>
      ) : (
        <div className="space-y-3 text-sm text-slate-300">
          <p>Sign in (or create a free account) with the invited email, then open this link again.</p>
          <div className="flex gap-3">
            <Link href="/login" className="btn-primary flex-1">Sign in</Link>
            <Link href="/register" className="btn-ghost flex-1">Create account</Link>
          </div>
        </div>
      )}
    </AuthShell>
  );
}
