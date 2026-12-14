import { Suspense } from 'react';

import { Separator } from '@e8ight/ui/components/ui/separator';
import { ErrorBoundary } from '@suspensive/react';

import { ContextStructure } from '@/app/(app)/service/contexts/_components/ContextStructure';
import { ContextStructureSkeleton } from '@/app/(app)/service/contexts/_components/ContextStructureSkeleton';
import { PanelPlaceholder } from '@/components/common/PanelPlaceholder';
import { QueryErrorFallback } from '@/components/common/QueryErrorFallback';

export default async function Page({
  params,
}: {
  params: Promise<{ contextId?: string[] }>;
}) {
  const { contextId: ctxSlug } = await params;
  const routeContextId = ctxSlug?.[0]
    ? decodeURIComponent(ctxSlug[0])
    : undefined;

  if (!routeContextId) {
    return (
      <PanelPlaceholder
        title="Context panel is ready"
        description="Select a context from the side panel to view its structure, or add a new one."
      />
    );
  }

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      <header className="flex shrink-0 flex-col px-6 pt-4 pb-3">
        <h1 className="text-foreground text-xl font-semibold">
          Context Manage
        </h1>
      </header>
      <Separator />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden px-6 pt-4 pb-6">
        <ErrorBoundary
          resetKeys={[routeContextId]}
          fallback={<QueryErrorFallback />}
        >
          <Suspense fallback={<ContextStructureSkeleton />}>
            <ContextStructure />
          </Suspense>
        </ErrorBoundary>
      </div>
    </div>
  );
}
