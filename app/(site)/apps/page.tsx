import type { Metadata } from "next";
import Link from "next/link";
import { InnerPage, Row } from "@/components/InnerPage";

export const metadata: Metadata = {
  title: "Mobile apps for iPhone and Android",
  description: "One app for iPhone and Android: bookings, orders and memberships. And an honest answer about whether you need one.",
};

export default function Apps() {
  return (
    <InnerPage
      title="Mobile apps"
      lead="One app for iPhone and Android: bookings, orders, memberships, whatever your customers keep asking for."
    >
      <Row title="You may not need an app">
        <p>
          An app is worth it when the same people come back often: members, regulars, patients on a plan. If most people
          visit you once after a search, a good website reaches them sooner and costs less.
        </p>
        <Link href="/websites" className="link mt-2">
          See websites
        </Link>
      </Row>
      <Row title="What it costs">
        <p>Every app is different, so you get a fixed quote after one call, before any work starts.</p>
      </Row>
    </InnerPage>
  );
}
