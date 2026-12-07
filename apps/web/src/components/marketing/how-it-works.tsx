import Link from 'next/link';
import type { ReactNode } from 'react';
import { ChannelsVisual } from './how-it-works-channels';
import { InviteVisual } from './how-it-works-invite';
import { PublishVisual } from './how-it-works-publish';
import { Picture } from './picture';

/**
 * One row from `lg`: two pictures, then one wide picture shared by steps 3 and 4, with each step's
 * text under its column. Each step stays its own list item; subgrid lines the pictures and texts up
 * across items. From `md` to `lg` it is two columns, with the wide picture on a row of its own.
 */
const steps: { title: string; description: string; layout: string; picture?: ReactNode }[] = [
  {
    title: 'Invite the bot',
    description: 'Add Auto Publisher to your Discord server in two clicks.',
    layout: 'mb-12 md:row-span-2 md:grid md:grid-rows-subgrid lg:mb-0',
    picture: (
      <Picture className="flex h-60 items-center justify-center px-6">
        <InviteVisual />
      </Picture>
    ),
  },
  {
    title: 'Pick your channels',
    description: 'Choose which announcement channels should auto-publish.',
    layout: 'mb-12 md:row-span-2 md:grid md:grid-rows-subgrid lg:mb-0',
    picture: (
      <Picture className="flex h-60 flex-col justify-center">
        <ChannelsVisual />
      </Picture>
    ),
  },
  {
    title: 'We watch for messages',
    description: 'The moment a message lands in a selected channel, Auto Publisher detects it.',
    // The step text's own top margin completes the gap to step 4 on a phone.
    layout:
      'mb-3 md:col-span-2 md:col-start-1 md:row-span-2 md:row-start-3 md:mb-0 md:grid md:grid-cols-subgrid md:grid-rows-subgrid lg:col-start-3 lg:row-start-1',
    picture: (
      <Picture className="overflow-hidden md:col-span-2 md:h-60">
        <PublishVisual />
      </Picture>
    ),
  },
  {
    title: 'Auto-published',
    description: 'It reaches every server that follows the channel. No manual publishing.',
    layout: 'md:col-start-2 md:row-start-4 lg:col-start-4 lg:row-start-2',
  },
];

interface HowItWorksProps {
  title?: string;
  description?: string;
  /** Render a "Read the full guide" link below the steps (used on the homepage teaser). */
  showGuideCta?: boolean;
}

export function HowItWorks({
  title = 'How It Works',
  description = 'Getting started with Auto Publisher is simple. Follow these easy steps to automate your announcements.',
  showGuideCta = false,
}: HowItWorksProps = {}) {
  return (
    <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
        <h2 className="font-bold text-3xl text-white tracking-[-0.02em] sm:text-4xl">{title}</h2>
        {showGuideCta && (
          <Link
            href="/how-it-works"
            className="font-medium text-blue-400 underline decoration-blue-400/40 underline-offset-4 transition-colors hover:text-blue-300 hover:decoration-blue-300"
          >
            Read the full guide
          </Link>
        )}
      </div>
      <p className="mt-4 max-w-2xl text-lg text-slate-400">{description}</p>

      <ol className="mt-14 grid md:grid-cols-2 md:gap-x-6 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title} className={step.layout}>
            {step.picture}
            <div className="mt-5 flex gap-3">
              <span className="font-display font-semibold text-brand-light text-sm tabular-nums leading-7">
                {index + 1}
              </span>
              <div>
                <h3 className="font-semibold text-lg text-white">{step.title}</h3>
                <p className="mt-1 text-slate-400 leading-relaxed">{step.description}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
