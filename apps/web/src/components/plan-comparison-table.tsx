import { Check, InfinityIcon, X, Zap } from 'lucide-react';
import { type PlanValue, planComparison } from '@/lib/plans';

interface PlanComparisonTableProps {
  className?: string;
  freeChannelLimit: number;
  /** Shown in the feature column's header; without it that header is screen-reader only. */
  title?: string;
}

/**
 * The row-aligned free-vs-premium comparison on /premium. Rows come from
 * `planComparison`; callers own the surrounding chrome (section heading, CTA) and
 * nothing else.
 *
 * A real <table> rather than a grid of divs: the value cells are icons, which only
 * mean something in relation to their row and column, and scope="row"/"col" is
 * what makes a screen reader announce that relation.
 */
export function PlanComparisonTable({
  className,
  freeChannelLimit,
  title,
}: PlanComparisonTableProps) {
  const rows = planComparison(freeChannelLimit);

  // Separate borders so the Premium column can round its ends; the column is one
  // panel built from its cells' shared background.
  return (
    <table className={`w-full border-separate border-spacing-0 text-left ${className ?? ''}`}>
      <thead>
        <tr>
          <th
            scope="col"
            className="border-b border-slate-800 font-bold uppercase tracking-wide text-white pt-8 pb-6 text-base sm:text-xl"
          >
            {title ?? <span className="sr-only">Feature</span>}
          </th>
          <th
            scope="col"
            className="border-b border-slate-800 text-center font-semibold text-white pt-8 pb-6 text-base sm:text-xl w-18 sm:w-40"
          >
            Free
          </th>
          <th
            scope="col"
            className="border-b border-slate-800 text-center font-semibold text-white pt-8 pb-6 text-base sm:text-xl w-28 sm:w-56 bg-slate-900 rounded-t-2xl"
          >
            <span className="inline-flex items-center gap-1.5">
              <Zap
                className="fill-yellow-500 text-yellow-500 size-4 sm:size-5"
                aria-hidden="true"
              />
              Premium
            </span>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => {
          const stripe = index % 2 === 1 ? 'bg-slate-900/50' : '';
          const last = index === rows.length - 1;
          return (
            <tr key={row.label}>
              <th scope="row" className={`font-normal py-4 pr-3 pl-4 sm:pl-6 ${stripe}`}>
                <span className="block text-slate-300 text-sm sm:text-base">{row.label}</span>
                {row.detail && (
                  <span className="block text-slate-500 mt-1 text-xs sm:text-sm">{row.detail}</span>
                )}
              </th>
              <td className={`text-center align-middle py-4 ${stripe}`}>
                <PlanValueCell value={row.free} />
              </td>
              <td
                className={`text-center align-middle py-4 bg-slate-900 ${last ? 'rounded-b-2xl' : ''}`}
              >
                <PlanValueCell value={row.premium} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** Icons carry sr-only text so a cell is never announced empty. */
function PlanValueCell({ value }: { value: PlanValue }) {
  const icon = 'mx-auto size-5';
  if (typeof value === 'number') {
    return <span className="text-base font-medium text-white">{value}</span>;
  }
  if (value === false) {
    return (
      <>
        <X className={`${icon} text-rose-400`} aria-hidden="true" />
        <span className="sr-only">Not included</span>
      </>
    );
  }
  if (value === 'unlimited') {
    return (
      <>
        <InfinityIcon className={`${icon} text-green-400`} aria-hidden="true" />
        <span className="sr-only">Unlimited</span>
      </>
    );
  }
  return (
    <>
      <Check className={`${icon} text-green-400`} aria-hidden="true" />
      <span className="sr-only">Included</span>
    </>
  );
}
