import { AdminKamusDataView } from "@/features/admin/kamus-data/containers/AdminKamusDataView";
import { WorkspaceShell } from "@/shared/components/WorkspaceShell";

export default function AdminKamusDataPage() {
  return (
    <WorkspaceShell
      breadcrumb="Workspace  /  Kamus data"
      activeNav="admin-kamus-data"
      role="admin"
    >
      <AdminKamusDataView />
    </WorkspaceShell>
  );
}
