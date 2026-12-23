import { AdminNav } from "@/components/admin/AdminNav";
import { requireOwner } from "@/lib/server/owner";

/** The menu. This is not the lock: every function that reads or changes data checks for itself. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireOwner();
  return (
    <>
      <AdminNav />
      <main className="admin-main">{children}</main>
    </>
  );
}
