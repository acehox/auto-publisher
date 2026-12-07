import { isPublicInstance } from '@ap/config';
import { Copy } from '@ap/copy';
import { Hourglass, Link2, ListFilter, type LucideIcon, RotateCw } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { CommandsReference } from '@/components/marketing/commands-reference';
import { FAQ } from '@/components/marketing/faq';
import { HowItWorks } from '@/components/marketing/how-it-works';
import { InviteBotButton } from '@/components/marketing/invite-bot-button';
import { SplitSection } from '@/components/marketing/split-section';
import { links } from '@/lib/constants';
import { FILTER_FIELDS, HOURLY_LIMIT, PREMIUM_FEATURES } from '@/lib/plans';

export const metadata: Metadata = {
  title: 'How It Works',
  alternates: { canonical: '/how-it-works' },
  description:
    'Everything you need to set up Auto Publisher and keep your Discord announcements flowing, from your first invite to commands, permissions, and advanced filters.',
};

const premiumLink = (
  <Link
    href="/premium"
    className="underline decoration-slate-600 underline-offset-4 transition-colors hover:text-slate-300 hover:decoration-slate-400"
  >
    Premium
  </Link>
);

/** Ordered as a message meets them. A self-host has no plans, so it gets no Premium wording. */
const afterSetup: { icon: LucideIcon; title: string; body: ReactNode }[] = [
  {
    icon: ListFilter,
    title: 'Filters pick what publishes',
    body: (
      <>
        Set conditions on {FILTER_FIELDS}. Only matching messages publish.
        {isPublicInstance && (
          <>
            {' '}
            {PREMIUM_FEATURES.filters.name} are part of {premiumLink}.
          </>
        )}
      </>
    ),
  },
  {
    icon: Link2,
    title: 'Links wait for their preview',
    body: 'A message with a link waits about 5 seconds, so it publishes with its preview.',
  },
  {
    icon: Hourglass,
    title: `${HOURLY_LIMIT} messages per hour`,
    body: Copy.publishing.overLimit.body(isPublicInstance ? 'upsell' : 'on'),
  },
  {
    icon: RotateCw,
    title: 'Queued through restarts',
    body: 'Messages wait in a queue that survives a restart of Auto Publisher.',
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-4 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">How It Works</h1>
        <p className="text-lg sm:text-xl text-slate-400 mb-8">
          Everything you need to set up Auto Publisher and keep your announcements flowing, from
          your first invite to commands, permissions, and advanced filters.
        </p>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <InviteBotButton size="lg" showDashboardNudge>
            Invite Bot
          </InviteBotButton>
          <Link
            href={links.discordSupportServer}
            target="_blank"
            className="text-sm text-slate-300 underline decoration-slate-600 underline-offset-4 transition-colors hover:text-white hover:decoration-slate-300"
          >
            Join our support server
          </Link>
        </div>
      </section>

      <HowItWorks
        title="Get started in four steps"
        description="Auto Publisher does the work for you. Set it up once. Forget about it forever."
      />

      <SplitSection
        id="after-setup"
        title="After setup"
        intro="What happens to each message posted in an enabled channel."
      >
        <ul className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
          {afterSetup.map(item => (
            <li key={item.title}>
              <item.icon aria-hidden className="size-5 text-brand-light" />
              <h3 className="mt-4 font-semibold text-lg text-white">{item.title}</h3>
              <p className="mt-2 text-slate-400 leading-relaxed">{item.body}</p>
            </li>
          ))}
        </ul>
      </SplitSection>

      <CommandsReference />

      <FAQ />
    </>
  );
}
