import { AdminAuditLogView } from "@/features/admin/log/containers/AdminAuditLogView";
import { AdminShell } from "@/shared/components/AdminShell";

export default function ActivityLogPage() {
  return (
    <AdminShell breadcrumb="Admin  /  Log aktivitas" activeNav="admin-audit">
      <AdminAuditLogView />
    </AdminShell>
  );
}
