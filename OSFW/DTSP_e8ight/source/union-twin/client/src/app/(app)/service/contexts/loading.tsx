import { DelayedSpinner } from '@/components/ui/DelayedSpinner';

export default function Loading() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <DelayedSpinner className="text-muted-foreground size-6" />
    </div>
  );
}
