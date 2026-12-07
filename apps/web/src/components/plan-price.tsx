import type { PlanPriceDisplay } from '@/lib/pricing';
import { cn } from '@/lib/utils';

const sizes = {
  /** The /premium plan cards. */
  lg: {
    figure: 'gap-1.5',
    usd: 'text-brand-gradient text-4xl font-bold',
    eur: 'text-slate-400',
    unit: 'text-slate-400',
    billing: 'mt-2 text-sm',
    reference: 'mt-1',
  },
  /** The dashboard upgrade card's Price row. */
  md: {
    figure: 'flex-wrap gap-x-1.5',
    usd: 'text-2xl font-semibold tracking-tight text-white',
    eur: 'text-sm text-slate-400',
    unit: 'text-xs text-slate-400',
    billing: 'mt-1 text-xs',
    reference: 'mt-0.5',
  },
};

/** Per-month figure, the billed amount, then the Croatian reference line when it applies. */
export function PlanPrice({ price, size }: { price: PlanPriceDisplay; size: keyof typeof sizes }) {
  const style = sizes[size];
  return (
    <div>
      <p className={cn('flex items-baseline', style.figure)}>
        <span className={style.usd}>{price.perMonth.usd}</span>
        {price.perMonth.eur && <span className={style.eur}>({price.perMonth.eur})</span>}
        <span className={style.unit}>/month</span>
      </p>
      <p className={cn('text-slate-400', style.billing)}>{price.billing}</p>
      {price.reference && (
        <p className={cn('text-xs text-slate-500', style.reference)}>{price.reference}</p>
      )}
    </div>
  );
}
