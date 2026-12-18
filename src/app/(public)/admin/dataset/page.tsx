import { AdminDatasetView } from "@/features/admin/dataset/containers/AdminDatasetView";
import { WorkspaceShell } from "@/shared/components/WorkspaceShell";

export default function AdminDatasetPage() {
  return (
    <WorkspaceShell
      breadcrumb="Workspace  /  Dataset"
      activeNav="admin-dataset"
      role="admin"
    >
      <AdminDatasetView />
    </WorkspaceShell>
  );
}
