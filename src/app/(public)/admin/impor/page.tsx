import { AdminUploadView } from "@/features/admin/impor/containers/AdminUploadView";
import { WorkspaceShell } from "@/shared/components/WorkspaceShell";

export default function AdminImporPage() {
  return (
    <WorkspaceShell
      breadcrumb="Workspace  /  Impor CSV"
      activeNav="admin-upload"
      role="admin"
    >
      <AdminUploadView />
    </WorkspaceShell>
  );
}
