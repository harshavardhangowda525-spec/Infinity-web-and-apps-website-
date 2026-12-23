import type { Metadata } from "next";
import Link from "next/link";
import { InnerPage } from "@/components/InnerPage";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <InnerPage
      title="This page got tangled."
      lead="The address may have changed, or it was typed slightly wrong."
      actions={
        <Link href="/" className="button">
          Go to the home page
        </Link>
      }
    />
  );
}
