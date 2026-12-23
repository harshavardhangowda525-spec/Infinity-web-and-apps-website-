import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TwoFactorSetup } from "@/components/admin/TwoFactorSetup";
import { visitor } from "@/lib/server/owner";

export const metadata: Metadata = { title: "Set up two-factor" };

export default async function TwoFactorPage() {
  const user = await visitor();
  if (user?.role !== "owner") redirect("/admin/sign-in");
  if (user.twoFactorEnabled) redirect("/admin");
  return (
    <main className="mx-auto max-w-[28rem] px-5 py-16">
      <h1>One more lock</h1>
      <p className="mt-4">
        Your clients&apos; phone numbers are in here, so a password alone is not enough. You need an authenticator app, such as Google
        Authenticator.
      </p>
      <TwoFactorSetup />
    </main>
  );
}
