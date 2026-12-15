import type { ComponentProps } from 'react';

import { Button } from '@e8ight/ui/components/ui/button';
import { Spinner } from '@e8ight/ui/components/ui/spinner';
import { cn } from 'cn';

interface PendingButtonProps extends ComponentProps<typeof Button> {
  pending?: boolean;
}

export function PendingButton({
  pending = false,
  className,
  children,
  onClick,
  ...props
}: PendingButtonProps) {
  return (
    <Button
      aria-disabled={pending || undefined}
      aria-busy={pending || undefined}
      className={cn('relative', className)}
      onClick={(event) => {
        if (pending) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      {...props}
    >
      <span
        className={cn(
          'inline-flex items-center gap-[inherit]',
          pending && 'opacity-0 transition-opacity delay-200 duration-150',
        )}
      >
        {children}
      </span>
      {pending && (
        <span className="animate-in fade-in fill-mode-backwards absolute inset-0 flex items-center justify-center delay-200 duration-150">
          <Spinner aria-label="처리 중" />
        </span>
      )}
    </Button>
  );
}
