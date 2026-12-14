import { ErrorBoundary, Suspense } from '@suspensive/react';

import { UnionTwinsContent } from '@/app/(app)/service/unite-twins/_components/UnionTwinsContent';
import { UnionTwinsContentSkeleton } from '@/app/(app)/service/unite-twins/_components/UnionTwinsContentSkeleton';
import { UnionTwinsGuide } from '@/app/(app)/service/unite-twins/_components/UnionTwinsGuide';
import { UnionTwinsHelp } from '@/app/(app)/service/unite-twins/_components/UnionTwinsHelp';
import { QueryErrorFallback } from '@/components/common/QueryErrorFallback';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';

export default function Page() {
  return (
    <PageContainer className="lg:h-full lg:overflow-hidden">
      <PageHeader title="연합트윈 객체 생성">
        <UnionTwinsHelp />
      </PageHeader>
      <div className="flex min-h-0 flex-1 flex-col gap-4">
        <UnionTwinsGuide />
        <ErrorBoundary fallback={<QueryErrorFallback />}>
          <Suspense clientOnly fallback={<UnionTwinsContentSkeleton />}>
            <UnionTwinsContent />
          </Suspense>
        </ErrorBoundary>
      </div>
    </PageContainer>
  );
}
