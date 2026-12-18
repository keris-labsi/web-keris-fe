import { EvaluationView } from "@/features/analyst/evaluasi/containers/EvaluationView";
import { WorkspaceShell } from "@/shared/components/WorkspaceShell";

export default function EvaluasiPage() {
  return (
    <WorkspaceShell
      breadcrumb="Workspace  /  Evaluasi seluruh data"
      activeNav="evaluation"
    >
      <EvaluationView />
    </WorkspaceShell>
  );
}
