import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { ActionForm } from "@/components/action-form";
import { confirmEmail } from "@/app/actions/auth";

export const metadata: Metadata = { title: "Verify email", robots: { index: false } };

// Verification happens on a button press (POST), never on page load, so link scanners cannot use up the token.
export default async function VerifyEmailPage({ searchParams }: PageProps<"/verify-email">) {
  const { token } = await searchParams;
  return (
    <AuthShell title="Verify your email" subtitle="Confirm your email address to finish setting up your account.">
      {typeof token !== "string" ? (
        <p className="text-sm text-rose-200">This link is incomplete. Send a new one from your dashboard.</p>
      ) : (
        <ActionForm action={confirmEmail} submit="Verify my email" pendingLabel="Verifying…" hideOnSuccess>
          <input type="hidden" name="token" value={token} />
        </ActionForm>
      )}
      <p className="mt-6 text-center text-sm text-slate-400">
        <Link href="/dashboard" className="font-medium text-teal-300 hover:text-teal-200">Go to dashboard</Link>
      </p>
    </AuthShell>
  );
}
