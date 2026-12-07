'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

/** The promo code as one copyable control. `compact` drops the Copy label, for a row of small text. */
export function PromoCodeButton({
  code,
  compact = false,
  className,
}: {
  code: string;
  compact?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      // The code is selectable text, so a blocked clipboard costs nothing.
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copyCode}
        aria-label={`Copy code ${code}`}
        className={cn(
          'inline-flex cursor-pointer items-center border border-dashed border-yellow-500/50 bg-slate-950/60 font-semibold text-amber-300 transition-colors hover:border-yellow-500 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400',
          compact
            ? 'min-h-8 gap-1.5 rounded-md px-2 py-1 text-[11px]'
            : 'min-h-11 gap-2.5 rounded-lg px-3 py-2 text-sm',
          className
        )}
      >
        <span className="select-all font-mono tracking-wide">{code}</span>
        <span
          className={cn(
            'inline-flex items-center gap-1.5',
            !compact && 'border-l border-yellow-500/30 pl-2.5'
          )}
        >
          {copied ? (
            <Check className={compact ? 'size-3' : 'size-4'} aria-hidden="true" />
          ) : (
            <Copy className={compact ? 'size-3' : 'size-4'} aria-hidden="true" />
          )}
          {!compact && (copied ? 'Copied' : 'Copy')}
        </span>
      </button>
      <span className="sr-only" role="status">
        {copied ? 'Code copied' : ''}
      </span>
    </>
  );
}
