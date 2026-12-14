import type { ComponentProps } from 'react';

import { Spinner } from '@e8ight/ui/components/ui/spinner';

export function DelayedSpinner(props: ComponentProps<typeof Spinner>) {
  return (
    <span className="animate-in fade-in fill-mode-backwards inline-flex delay-200 duration-150">
      <Spinner aria-label="불러오는 중" {...props} />
    </span>
  );
}
