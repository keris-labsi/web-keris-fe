import { AdminAppsView } from "@/features/admin/apps/containers/AdminAppsView";
import { AdminShell } from "@/shared/components/AdminShell";

export default function AdminAppsPage() {
  return (
    <AdminShell breadcrumb="Admin  /  Aplikasi" activeNav="admin-apps">
      <AdminAppsView />
    </AdminShell>
  );
}
