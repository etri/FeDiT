'use client';

import { useErrorBoundaryFallbackProps } from '@suspensive/react';
import { useQueryErrorResetBoundary } from '@tanstack/react-query';

import { RegionError } from '@/components/common/RegionError';

interface QueryErrorFallbackProps {
  title?: string;
  className?: string;
}

export function QueryErrorFallback({
  title,
  className,
}: QueryErrorFallbackProps) {
  const { error, reset } = useErrorBoundaryFallbackProps();
  const { reset: resetQuery } = useQueryErrorResetBoundary();

  function handleRetry() {
    resetQuery();
    reset();
  }

  return (
    <RegionError
      error={error}
      onRetry={handleRetry}
      title={title}
      className={className}
    />
  );
}
