import Link from "next/link";
import { loginAction } from "@/app/account-actions";
import { ActionForm } from "@/components/ActionForm";
import { Heading } from "@/components/Shared";
import { safeCallback } from "@/lib/callback";

export const metadata = { title: "Sign in" };

export default async function Login({ searchParams }: {
  searchParams: Promise<{ callbackUrl?: string; registered?: string }>;
}) {
  const query = await searchParams;
  const callbackUrl = safeCallback(query.callbackUrl);
  return (
    <>
      <Heading label="Safar account" title="Sign in" />
      <ActionForm action={loginAction} submit="Sign in" className="panel grid max-w-lg gap-4">
        {query.registered === "1" && <p role="status">Account created. Sign in to continue.</p>}
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <label className="field">Email <input name="email" type="email" autoComplete="email" required /></label>
        <label className="field">Password <input name="password" type="password" autoComplete="current-password" required /></label>
      </ActionForm>
      <p className="mt-5">
        New to Safar? <Link className="underline" href={"/register?callbackUrl=" + encodeURIComponent(callbackUrl)}>Create an account</Link>
      </p>
    </>
  );
}
