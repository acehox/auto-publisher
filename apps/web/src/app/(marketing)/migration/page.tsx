import {
  ArrowRight,
  Bot,
  LayoutDashboard,
  ListChecks,
  MessageCircle,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { Copy } from '@ap/copy';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { LegacyTag } from '@/components/legacy-tag';
import { FeatureRow } from '@/components/marketing/feature-row';
import { InviteBotButton } from '@/components/marketing/invite-bot-button';
import { FilterPicture, RolloverPicture } from '@/components/marketing/premium-pictures';
import { Button } from '@/components/ui/button';
import { legacySunsetLabel, links } from '@/lib/constants';
import { FILTER_SOURCES, PREMIUM_FEATURES } from '@/lib/plans';
import { getSiteConfig } from '@/lib/site-config';
import { cn } from '@/lib/utils';

// MIGRATION: remove with the rest of the migration UX at sunset.

export const metadata: Metadata = {
  title: 'Migration Guide',
  alternates: { canonical: '/migration' },
  description:
    'Welcome to the New Era of Auto Publisher: near-instant publishing, a web dashboard and slash commands. Migrate your server in three steps.',
};

const PRIMARY_BUTTON =
  'bg-linear-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-0 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 group';

const steps: { title: string; description: ReactNode }[] = [
  {
    title: 'Sign in',
    description: (
      <>
        Open the{' '}
        <Link
          href="/dashboard"
          className="text-blue-400 underline underline-offset-4 hover:text-blue-300"
        >
          dashboard
        </Link>{' '}
        and sign in with Discord.
      </>
    ),
  },
  {
    title: 'Pick your server',
    description: (
      <>
        A server to migrate is marked <LegacyTag />
      </>
    ),
  },
  {
    title: 'Choose your channels',
    description: (
      <>
        Click <span className="font-medium text-slate-200">Migrate now</span> and choose the
        channels to keep.
      </>
    ),
  },
];

const improvements: {
  icon: typeof Bot;
  title: string;
  description: string;
}[] = [
  {
    icon: ShieldCheck,
    title: 'Near-instant publishing',
    description:
      'Delays are a thing of the past, and messages are no longer lost when Discord is busy.',
  },
  {
    icon: LayoutDashboard,
    title: 'A web dashboard',
    description:
      'See the status of every channel, fix a missing permission and change settings in one place.',
  },
  {
    icon: Terminal,
    title: 'Slash commands',
    description: 'Run /ap enable, /ap overview and more without leaving Discord.',
  },
  {
    icon: ListChecks,
    title: 'Your channels, your choice',
    description:
      'Auto Publisher publishes only in the channels you pick, so nothing goes out by surprise.',
  },
];

function Code({ children }: { children: ReactNode }) {
  return <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200">{children}</code>;
}

function MigrateButton() {
  return (
    <Button size="xl" className={PRIMARY_BUTTON} asChild>
      <Link href="/dashboard">
        Migrate now
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </Link>
    </Button>
  );
}

function SectionHeading({ children }: { children: ReactNode }) {
  return <h2 className="text-balance text-2xl font-bold text-white sm:text-3xl">{children}</h2>;
}

const { rollover, filters } = PREMIUM_FEATURES;

type TimelineTone = 'now' | 'current' | 'deadline';

const timelineDot: Record<TimelineTone, string> = {
  now: 'border-2 border-blue-400 bg-slate-950',
  current: 'bg-blue-500 ring-4 ring-blue-500/20',
  deadline: 'border-2 border-amber-400 bg-slate-950',
};

/** Vertical on a phone, horizontal from `md`: the line runs through the dots either way. */
function Timeline({
  items,
}: {
  items: { tone: TimelineTone; label: string; title: string; children: ReactNode }[];
}) {
  return (
    <ol className="relative grid gap-10 text-left before:absolute before:top-3 before:bottom-3 before:left-[7px] before:w-px before:bg-slate-700 md:grid-cols-3 md:gap-8 md:text-center md:before:top-2 md:before:right-[16.6%] md:before:bottom-auto md:before:left-[16.6%] md:before:h-px md:before:w-auto md:before:bg-linear-to-r md:before:from-slate-700 md:before:via-slate-700 md:before:to-amber-500/60">
      {items.map(item => (
        <li key={item.label} className="relative pl-9 md:pl-0 md:pt-10">
          <span
            aria-hidden
            className={cn(
              'absolute top-1 left-0 size-4 rounded-full md:top-0 md:left-1/2 md:-translate-x-1/2',
              timelineDot[item.tone]
            )}
          />
          <p
            className={cn(
              'font-semibold text-sm',
              item.tone === 'deadline' ? 'text-amber-300' : 'text-blue-400'
            )}
          >
            {item.label}
          </p>
          <h2 className="mt-1 font-semibold text-lg text-white">{item.title}</h2>
          <div className="mt-2 text-slate-400">{item.children}</div>
        </li>
      ))}
    </ol>
  );
}

export default async function MigrationPage() {
  const { isPublicInstance, legacySunsetDate, freeChannelLimit } = await getSiteConfig();
  const sunsetLabel = legacySunsetLabel(legacySunsetDate);
  // One bot and Premium exist only on the public instance.
  const items = isPublicInstance
    ? [
        ...improvements,
        {
          icon: Bot,
          title: 'One bot, all functionality',
          description:
            'Everything now lives in the main Auto Publisher, including what Auto Publisher 2 and Auto Publisher 3 offered.',
        },
      ]
    : improvements;

  return (
    <div className="relative">
      {/* Background glow — clip container is tall enough that the cut falls below the faded blur (no seam) */}
      <div className="absolute inset-x-0 top-0 h-160 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-240 max-w-none h-96 bg-blue-500/20 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section className="pt-32 pb-16 text-center">
          <h1 className="text-balance font-bold text-4xl text-white leading-tight sm:text-5xl lg:text-6xl">
            Welcome to the New Era
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-slate-300 sm:text-xl">
            Auto Publisher is rebuilt for near-instant publishing and easier control. Switch your
            server over before legacy mode ends on{' '}
            <span className="whitespace-nowrap font-semibold text-amber-300">{sunsetLabel}</span>.
          </p>
          <div className="mt-8 flex justify-center">
            <MigrateButton />
          </div>

          <div className="mx-auto mt-16 max-w-5xl">
            <Timeline
              items={[
                {
                  tone: 'now',
                  label: 'Today',
                  title: 'Legacy mode still publishes',
                  children:
                    'Nothing changes until you migrate. Your channels keep publishing while you do.',
                },
                {
                  tone: 'current',
                  label: 'Your turn',
                  title: 'You migrate in 3 steps',
                  children: (
                    <div className="md:mx-auto md:w-fit md:text-left">
                      <ol className="space-y-2">
                        {steps.map((step, index) => (
                          <li key={step.title} className="flex items-baseline gap-2">
                            <span className="font-semibold text-blue-400">{index + 1}.</span>
                            <span>{step.description}</span>
                          </li>
                        ))}
                      </ol>
                      <p className="mt-3">
                        Or run <Code>/ap enable</Code> in each channel you want to keep.
                      </p>
                    </div>
                  ),
                },
                {
                  tone: 'deadline',
                  label: sunsetLabel,
                  title: 'Legacy mode ends',
                  children: isPublicInstance ? (
                    <>
                      <p>
                        Auto Publisher 2 and Auto Publisher 3 retire the same day. If you use them,
                        invite the main Auto Publisher and choose its channels.
                      </p>
                      <InviteBotButton
                        variant="link"
                        showDashboardNudge
                        className="mt-2 h-auto p-0 text-base text-blue-400 hover:text-blue-300"
                      >
                        Invite Auto Publisher
                      </InviteBotButton>
                    </>
                  ) : (
                    'Migrate before then to keep publishing.'
                  ),
                },
              ]}
            />
          </div>
        </section>

        <section
          id="whats-new"
          className="grid scroll-mt-24 gap-10 border-slate-800 border-t py-16 md:grid-cols-2 lg:gap-16"
        >
          <div>
            <SectionHeading>What&apos;s new</SectionHeading>
            <p className="mt-4 max-w-[65ch] text-lg leading-relaxed text-slate-300">
              We rebuilt how publishing works, so Auto Publisher does only the work you want and
              does it reliably.
            </p>
          </div>
          <dl className="divide-y divide-slate-800">
            {items.map(improvement => (
              <div
                key={improvement.title}
                className="flex items-start gap-4 py-5 first:pt-0 last:pb-0"
              >
                <improvement.icon
                  className="mt-0.5 size-6 shrink-0 text-blue-400"
                  aria-hidden="true"
                />
                <div>
                  <dt className="mb-1 font-medium text-white">{improvement.title}</dt>
                  <dd className="text-slate-400">{improvement.description}</dd>
                </div>
              </div>
            ))}
          </dl>
        </section>

        {/* Premium does not exist on a self-host. */}
        {isPublicInstance && (
          <section aria-label={`${rollover.name} and ${filters.name}`} className="pb-16">
            {/* Two subgrid rows: the titles line up and both pictures end level. */}
            <ul className="grid gap-14 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-6">
              <FeatureRow
                layout="stacked"
                eyebrow={rollover.label}
                title="Busy channels keep publishing"
                body={`${Copy.publishing.overLimit.lead} ${rollover.name} publishes the rest once the limit resets, in the order they were posted.`}
                picture={<RolloverPicture />}
              />
              <FeatureRow
                layout="stacked"
                eyebrow={filters.label}
                title="Publish only what you choose"
                body={`Give each channel a filter. Only messages that match it are published, including embeds from ${FILTER_SOURCES}.`}
                picture={<FilterPicture />}
              />
            </ul>
            <p className="mt-8 text-slate-400 text-sm">
              {rollover.name} and {filters.name} are part of Premium. The Free plan publishes in up
              to {freeChannelLimit} channels.{' '}
              <Link
                href="/premium"
                className="text-blue-400 underline-offset-4 hover:text-blue-300 hover:underline"
              >
                See plans
              </Link>
            </p>
          </section>
        )}

        <section className="pt-6 pb-24">
          <div className="flex flex-col items-start gap-6 rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="mb-1 text-2xl font-bold text-white">Ready to migrate?</h2>
              <p className="text-slate-400">Any questions? Ask in the support server.</p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <MigrateButton />
              <Button size="xl" variant="outline" asChild>
                <Link href={links.discordSupportServer} target="_blank">
                  <MessageCircle className="w-5 h-5" />
                  Join the support server
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
