import Link from "next/link";
import { registerAction } from "@/app/account-actions";
import { ActionForm } from "@/components/ActionForm";
import { Heading } from "@/components/Shared";
import { safeCallback } from "@/lib/callback";

export const metadata = { title: "Create an account" };

export default async function Register({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const callback = safeCallback((await searchParams).callbackUrl);
  return (
    <>
      <Heading label="Safar account" title="Create an account" />
      <ActionForm action={registerAction} submit="Create account" className="panel grid max-w-lg gap-4">
        <input type="hidden" name="callbackUrl" value={callback} />
        <label className="field">Name <input name="name" autoComplete="name" minLength={2} maxLength={80} required /></label>
        <label className="field">Email <input name="email" type="email" autoComplete="email" required /></label>
        <label className="field">Password <input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
      </ActionForm>
      <p className="mt-5">
        Have an account? <Link className="underline" href={"/login?callbackUrl=" + encodeURIComponent(callback)}>Sign in</Link>
      </p>
    </>
  );
}
