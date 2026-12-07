import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a free STORLYTIC Cloud account: 15 GB storage, 150 GB transfer, 250 projects. No card required.",
  alternates: { canonical: "/register" },
};

export default function RegisterPage() {
  return (
    <AuthShell title="Create your account" subtitle="Start on the free plan. Upgrade whenever you need more capacity.">
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-slate-400">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-teal-300 hover:text-teal-200">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
