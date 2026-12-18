import { AdminImportsView } from "@/features/admin/imports/containers/AdminImportsView";
import { AdminShell } from "@/shared/components/AdminShell";

export default function AdminImportsPage() {
  return (
    <AdminShell breadcrumb="Admin  /  Imports" activeNav="admin-imports">
      <AdminImportsView />
    </AdminShell>
  );
}
