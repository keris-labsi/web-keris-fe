import { AppDirectoryView } from "@/features/analyst/apps/containers/AppDirectoryView";
import { WorkspaceShell } from "@/shared/components/WorkspaceShell";

export default function AnalystAppsPage() {
  return (
    <WorkspaceShell breadcrumb="Workspace  /  Semua aplikasi" activeNav="apps">
      <AppDirectoryView variant="workspace" />
    </WorkspaceShell>
  );
}
