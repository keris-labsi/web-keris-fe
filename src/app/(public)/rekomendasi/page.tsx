import { Suspense } from "react";
import { RecommendationsView } from "@/features/analyst/rekomendasi/containers/RecommendationsView";
import { WorkspaceShell } from "@/shared/components/WorkspaceShell";

type RekomendasiPageProps = {
  searchParams: Promise<{ mode?: string | string[] }>;
};

async function RekomendasiContent({ searchParams }: RekomendasiPageProps) {
  const { mode } = await searchParams;
  const modeValue = Array.isArray(mode) ? mode[0] : mode;

  return <RecommendationsView initialExportMode={modeValue === "export"} />;
}

export default function RekomendasiPage({
  searchParams,
}: RekomendasiPageProps) {
  return (
    <WorkspaceShell
      breadcrumb="Workspace  /  Rekomendasi tindakan"
      activeNav="recommendations"
    >
      <Suspense fallback={null}>
        <RekomendasiContent searchParams={searchParams} />
      </Suspense>
    </WorkspaceShell>
  );
}
