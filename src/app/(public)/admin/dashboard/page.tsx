import { AdminDashboardView } from "@/features/admin/dashboard/containers/AdminDashboardView";
import { AdminShell } from "@/shared/components/AdminShell";

export default function AdminDashboardPage() {
  return (
    <AdminShell breadcrumb="Admin  /  Dashboard" activeNav="admin-dashboard">
      <AdminDashboardView />
    </AdminShell>
  );
}
