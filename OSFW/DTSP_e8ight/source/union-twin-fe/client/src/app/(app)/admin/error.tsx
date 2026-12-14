'use client';

import { useTransition } from 'react';

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@e8ight/ui/components/ui/empty';
import { TriangleAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { PendingButton } from '@/components/ui/PendingButton';

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const [isRetrying, startTransition] = useTransition();

  function handleRetry() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <Empty className="h-64">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <TriangleAlert />
        </EmptyMedia>
        <EmptyTitle>관리 페이지를 불러오지 못했습니다</EmptyTitle>
        <EmptyDescription>
          일시적인 문제일 수 있습니다. 다시 시도해 주세요. 계속 실패하면
          페이지를 새로고침해 주세요.
        </EmptyDescription>
      </EmptyHeader>
      <PendingButton
        variant="outline"
        pending={isRetrying}
        onClick={handleRetry}
      >
        다시 시도
      </PendingButton>
    </Empty>
  );
}
