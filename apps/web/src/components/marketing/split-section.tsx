import type { ReactNode } from 'react';

/**
 * The reference half of /how-it-works: heading and intro in the first column, the content in the
 * other two. One shape for every section there, so the page reads as one document, not a stack of
 * differently built blocks.
 */
export function SplitSection({
  id,
  title,
  intro,
  children,
}: {
  id?: string;
  title: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="mx-auto max-w-7xl scroll-mt-24 px-4 sm:px-6 lg:px-8">
      <div className="grid gap-8 border-slate-800 border-t py-16 lg:grid-cols-3 lg:gap-16 lg:py-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="font-bold text-2xl text-white tracking-[-0.02em] sm:text-3xl">{title}</h2>
          <div className="mt-4 space-y-4 text-lg text-slate-400">{intro}</div>
        </div>
        <div className="lg:col-span-2">{children}</div>
      </div>
    </section>
  );
}
