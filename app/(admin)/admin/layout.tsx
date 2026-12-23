import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { backendOn } from "@/lib/server/env";
import "./admin.css";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, description: null, robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#f2eee5", colorScheme: "light" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!backendOn()) notFound();
  return <div className="admin ground-bone">{children}</div>;
}
