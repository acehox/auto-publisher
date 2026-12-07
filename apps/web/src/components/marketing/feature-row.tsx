import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Picture } from './picture';

type Layout = 'picture-right' | 'picture-left' | 'stacked';

const row = {
  root: 'scroll-mt-28 gap-8 lg:grid-cols-3 lg:items-center lg:gap-16',
  eyebrow: 'mb-4',
  title: 'text-2xl leading-[1.1] tracking-[-0.02em] sm:text-[32px]',
  body: 'mt-4 text-lg',
  picture: 'lg:col-span-2',
};

/** `stacked` spans two rows of its parent's grid, so side by side the titles and pictures line up. */
const layouts: Record<Layout, typeof row> = {
  'picture-right': row,
  'picture-left': { ...row, picture: `${row.picture} lg:order-first` },
  stacked: {
    root: 'gap-6 lg:row-span-2 lg:grid-rows-subgrid',
    eyebrow: 'mb-3',
    title: 'text-balance text-xl',
    body: 'mt-2 max-w-[65ch]',
    picture: 'flex flex-col justify-center',
  },
};

/**
 * One claim and its picture. Text first in the DOM, so a phone reads the claim before its
 * picture; from `lg` a row gives the picture two of three columns.
 *
 * With an `id` it is a `<section>` headed by an `h2` and a scroll target; without one it is a
 * list item headed by an `h3`.
 */
export function FeatureRow({
  id,
  layout = 'picture-right',
  eyebrow,
  title,
  body,
  points,
  picture,
}: {
  id?: string;
  layout?: Layout;
  eyebrow?: ReactNode;
  title: ReactNode;
  body: ReactNode;
  points?: readonly string[];
  picture: ReactNode;
}) {
  const Tag = id ? 'section' : 'li';
  const Heading = id ? 'h2' : 'h3';
  const titleId = id && `${id}-title`;
  const style = layouts[layout];
  return (
    <Tag id={id} aria-labelledby={titleId} className={cn('grid', style.root)}>
      <div>
        {eyebrow && (
          <p
            className={cn(
              'flex items-center gap-2 font-semibold text-slate-400 text-sm uppercase tracking-wide',
              style.eyebrow
            )}
          >
            {eyebrow}
          </p>
        )}
        <Heading id={titleId} className={cn('font-bold text-white', style.title)}>
          {title}
        </Heading>
        <p className={cn('text-slate-400', style.body)}>{body}</p>
        {points && (
          <ul className="mt-6 space-y-3">
            {points.map(point => (
              <li key={point} className="flex items-start gap-3 text-slate-300">
                <Check aria-hidden className="mt-1 size-4 shrink-0 text-blue-400" />
                {point}
              </li>
            ))}
          </ul>
        )}
      </div>
      <Picture className={cn('rounded-2xl', style.picture)}>{picture}</Picture>
    </Tag>
  );
}
