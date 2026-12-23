"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const pages = [
  ["/admin", "Today"],
  ["/admin/enquiries", "Enquiries"],
  ["/admin/calendar", "Calendar"],
  ["/admin/content", "Content"],
  ["/admin/numbers", "Numbers"],
] as const;

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="admin-nav">
      <ul>
        {pages.map(([href, label]) => (
          <li key={href}>
            <Link href={href} aria-current={path === href || (href !== "/admin" && path.startsWith(`${href}/`)) ? "page" : undefined}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
