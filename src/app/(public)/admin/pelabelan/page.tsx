import { AdminLabelingView } from "@/features/admin/pelabelan/containers/AdminLabelingView";
import { WorkspaceShell } from "@/shared/components/WorkspaceShell";

export default function AdminPelabelanPage() {
  return (
    <WorkspaceShell
      breadcrumb="Workspace  /  Pelabelan data"
      activeNav="admin-labeling"
      role="admin"
    >
      <AdminLabelingView />
    </WorkspaceShell>
  );
}
