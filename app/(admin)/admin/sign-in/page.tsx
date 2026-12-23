import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignIn } from "@/components/admin/SignIn";
import { owner } from "@/lib/server/owner";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage() {
  if (await owner()) redirect("/admin");
  return (
    <main className="mx-auto max-w-[26rem] px-5 py-16 md:py-28">
      <h1>Sign in</h1>
      <SignIn />
    </main>
  );
}
