import { Suspense } from "react";
import { AppAnalyticsView } from "@/features/analyst/analisis/containers/AppAnalyticsView";
import { PublicShell } from "@/shared/components/PublicShell";

type AppDetailPageProps = {
  params: Promise<{ appId: string }>;
};

async function AppDetailContent({ params }: AppDetailPageProps) {
  const { appId } = await params;

  return (
    <PublicShell>
      <AppAnalyticsView appId={appId} />
    </PublicShell>
  );
}

export default function AppDetailPage({ params }: AppDetailPageProps) {
  return (
    <Suspense fallback={null}>
      <AppDetailContent params={params} />
    </Suspense>
  );
}
