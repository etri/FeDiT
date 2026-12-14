'use client';

import { useTheme } from 'next-themes';

import { EmbeddedApp } from '@/components/embedded/EmbeddedApp';
import { useRuntimeConfig } from '@/components/providers/RuntimeConfigProvider';

export default function Page() {
  const { resolvedTheme } = useTheme();
  const { predictorUrl } = useRuntimeConfig();

  return (
    <EmbeddedApp
      appId="predictor"
      url={predictorUrl || undefined}
      title="predictor"
      params={{ theme: resolvedTheme ?? '' }}
    />
  );
}
