import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Illustrations only: the text beside or under them carries the meaning. */
export function Picture({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      aria-hidden
      inert
      className={cn('rounded-xl border border-slate-800 bg-slate-900', className)}
    >
      {children}
    </div>
  );
}

export function Row({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn('flex items-center gap-4 px-5 py-4 sm:px-8 sm:py-5', className)}>
      {children}
    </div>
  );
}

export function Published() {
  return (
    <span className="flex shrink-0 items-center gap-2 text-green-400">
      <Check aria-hidden className="size-4" />
      Published
    </span>
  );
}
