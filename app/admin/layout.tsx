import { AdminShell } from "@/features/admin/components/admin-shell";
import { getAdminContext } from "@/features/admin/lib/get-admin-context";
import { buildAdminNotifications } from "@/features/admin/lib/notifications";
import { requireAdminSession } from "@/services/auth/session";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminSession("/admin");
  const context = await getAdminContext();
  const notifications = context
    ? buildAdminNotifications(context.store, context.orders)
    : [];

  return (
    <AdminShell session={session} notifications={notifications}>
      {children}
    </AdminShell>
  );
}
