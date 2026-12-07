'use client';

import { ArrowRight, Tag, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSiteConfig } from '@/components/site-config-context';
import { promoDeadlineShort, promoHeadline } from '@/lib/promo';

const dismissedKey = (code: string) => `promo-dismissed:${code}`;

/**
 * The current promo as a bar above the navbar, in the page flow so it scrolls away. The whole
 * bar links to `/premium`, where the code and its conditions are. The navbar is sticky, so it
 * starts under the bar and docks at the top once the bar has scrolled off. A dismissal is
 * remembered per code in this browser only; a new code shows again.
 */
export function PromoTopBanner() {
  const { promo } = useSiteConfig();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!promo) return;
    try {
      setVisible(localStorage.getItem(dismissedKey(promo.code)) === null);
    } catch {
      setVisible(true);
    }
  }, [promo]);

  if (!promo || !visible) return null;

  function dismiss(code: string) {
    setVisible(false);
    try {
      localStorage.setItem(dismissedKey(code), '1');
    } catch {
      // Dismissed for this page view only.
    }
  }

  return (
    <aside
      aria-label="Promotion"
      className="relative z-40 border-b border-yellow-500/35 bg-linear-to-r from-[#1c1404] via-[#3b2b06] to-[#1c1404]"
    >
      <Link
        href="/premium"
        className="group mx-auto flex min-h-11 max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-12 py-2 text-sm text-slate-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-yellow-400"
      >
        <Tag className="size-4 shrink-0 text-yellow-500" aria-hidden="true" />
        <span>
          <span className="font-semibold text-white">{promoHeadline(promo)}</span> until{' '}
          {promoDeadlineShort(promo)}
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-amber-300 group-hover:text-amber-200">
          Get the code
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </Link>
      <button
        type="button"
        onClick={() => dismiss(promo.code)}
        aria-label="Dismiss promotion"
        className="absolute right-1 top-0 inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-slate-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400 sm:right-3"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </aside>
  );
}
