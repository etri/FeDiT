import { Suspense } from 'react';

import { ErrorBoundary } from '@suspensive/react';

import DataModelDetail from '@/app/(app)/service/models/_components/dataModelDetail/DataModelDetail';
import DataModelDetailSkeleton from '@/app/(app)/service/models/_components/DataModelDetailSkeleton';
import { PanelPlaceholder } from '@/components/common/PanelPlaceholder';
import { QueryErrorFallback } from '@/components/common/QueryErrorFallback';

export default async function Page({
  params,
}: {
  params: Promise<{ modelId?: string[] }>;
}) {
  const { modelId: modelSlug } = await params;
  const modelId = modelSlug?.[0] ? decodeURIComponent(modelSlug[0]) : undefined;

  if (!modelId) {
    return (
      <PanelPlaceholder
        title="Data Model panel is ready"
        description="Select a data model from the side panel to view its details, or create a new one."
      />
    );
  }

  return (
    <ErrorBoundary resetKeys={[modelId]} fallback={<QueryErrorFallback />}>
      <Suspense fallback={<DataModelDetailSkeleton />}>
        <DataModelDetail />
      </Suspense>
    </ErrorBoundary>
  );
}
