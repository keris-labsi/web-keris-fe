import { ReviewsExplorerView } from "@/features/analyst/reviews/containers/ReviewsExplorerView";
import { WorkspaceShell } from "@/shared/components/WorkspaceShell";

export default function ReviewsPage() {
  return (
    <WorkspaceShell
      breadcrumb="Workspace  /  Review explorer"
      activeNav="reviews"
    >
      <ReviewsExplorerView />
    </WorkspaceShell>
  );
}
