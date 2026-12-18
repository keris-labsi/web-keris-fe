import { Suspense } from "react";
import { AppAnalyticsView } from "@/features/analyst/analisis/containers/AppAnalyticsView";
import { WorkspaceShell } from "@/shared/components/WorkspaceShell";

type AnalisisPageProps = {
  searchParams: Promise<{ app?: string | string[] }>;
};

async function AnalisisContent({ searchParams }: AnalisisPageProps) {
  const { app } = await searchParams;
  const appId = Array.isArray(app) ? app[0] : app;

  return <AppAnalyticsView appId={appId} />;
}

export default function AnalisisPage({ searchParams }: AnalisisPageProps) {
  return (
    <WorkspaceShell
      breadcrumb="Workspace  /  Analisis aplikasi"
      activeNav="analytics"
    >
      <Suspense fallback={null}>
        <AnalisisContent searchParams={searchParams} />
      </Suspense>
    </WorkspaceShell>
  );
}
