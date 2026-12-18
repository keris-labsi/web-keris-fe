import { ServiceQueueView } from "@/features/cs/antrean-layanan/containers/ServiceQueueView";
import { WorkspaceShell } from "@/shared/components/WorkspaceShell";

export default function AntreanLayananPage() {
  return (
    <WorkspaceShell
      breadcrumb="Workspace  /  Antrean layanan"
      activeNav="cs-queue"
      role="cs"
    >
      <ServiceQueueView />
    </WorkspaceShell>
  );
}
