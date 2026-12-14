import type { ComponentProps } from 'react';

interface StaleRegionProps extends ComponentProps<'div'> {
  stale: boolean;
}

export function StaleRegion({ stale, ...props }: StaleRegionProps) {
  return <div data-stale={stale} aria-busy={stale || undefined} {...props} />;
}
