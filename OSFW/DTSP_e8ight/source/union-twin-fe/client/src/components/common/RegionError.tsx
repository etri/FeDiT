'use client';

import { Button } from '@e8ight/ui/components/ui/button';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@e8ight/ui/components/ui/empty';
import { cn } from 'cn';
import {
  AlertTriangle,
  FileSearch,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';

import { getErrorMessage, getErrorStatus } from '@/lib/api-error';

interface RegionErrorProps {
  error: unknown;
  onRetry: () => void;
  title?: string;
  className?: string;
}

export function RegionError({
  error,
  onRetry,
  title = '데이터를 불러오지 못했습니다',
  className,
}: RegionErrorProps) {
  const status = getErrorStatus(error);

  if (status === 404) {
    return (
      <Empty className={cn('size-full', className)}>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileSearch />
          </EmptyMedia>
          <EmptyTitle>요청한 항목을 찾을 수 없습니다</EmptyTitle>
          <EmptyDescription>
            삭제되었거나 주소가 바뀌었을 수 있습니다. 목록에서 다시 선택해
            주세요.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  if (status === 403) {
    return (
      <Empty className={cn('size-full', className)}>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ShieldAlert />
          </EmptyMedia>
          <EmptyTitle>이 데이터를 볼 권한이 없습니다</EmptyTitle>
          <EmptyDescription>관리자에게 권한을 요청해 주세요.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const message = getErrorMessage(error);

  return (
    <Empty className={cn('size-full', className)}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <AlertTriangle className="text-destructive" />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>
          잠시 후 다시 시도해 주세요.
          {message && (
            <span className="text-muted-foreground mt-1 block text-xs">
              {status ? `${message} (HTTP ${status})` : message}
            </span>
          )}
        </EmptyDescription>
      </EmptyHeader>
      <Button variant="outline" size="sm" onClick={onRetry}>
        <RefreshCw />
        다시 시도
      </Button>
    </Empty>
  );
}
