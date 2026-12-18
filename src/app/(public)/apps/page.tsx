import { AppDirectoryView } from "@/features/analyst/apps/containers/AppDirectoryView";
import { PublicShell } from "@/shared/components/PublicShell";

export default function AppsPage() {
  return (
    <PublicShell>
      <AppDirectoryView />
    </PublicShell>
  );
}
