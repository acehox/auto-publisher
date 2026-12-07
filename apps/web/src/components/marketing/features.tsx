import { isPublicInstance } from '@ap/config';
import { Copy } from '@ap/copy';
import { Moon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { StatusDot } from '@/components/dashboard/notice-strip';
import { Switch } from '@/components/ui/switch';
import { FILTER_FIELDS, HOURLY_LIMIT, PREMIUM_FEATURES } from '@/lib/plans';
import { channelLabel, cn } from '@/lib/utils';
import { FeatureRow } from './feature-row';
import { Published, Row } from './picture';
import { FilterPicture, RolloverPicture } from './premium-pictures';

/** The picture alternates sides from `lg`, so each row is met on its own while scrolling. */
const features: { id: string; title: ReactNode; body: ReactNode; picture: ReactNode }[] = [
  {
    id: 'setup',
    title: (
      <>
        Turn it on once.
        <br />
        It keeps publishing.
      </>
    ),
    body: (
      <>
        Pick a channel in the dashboard, or type <Command>/ap enable</Command> in Discord. That is
        the setup.
      </>
    ),
    picture: <ChannelsPicture />,
  },
  {
    id: 'reliable',
    title: (
      <>
        Keeps publishing
        <br />
        while you sleep.
      </>
    ),
    body: 'Posts from feeds and other bots publish at any hour. Nobody needs to be online.',
    picture: <NightPicture />,
  },
  {
    id: 'filters',
    title: (
      <>
        Publish only the posts
        <br />
        you choose.
      </>
    ),
    body: (
      <>
        Set conditions on {FILTER_FIELDS}. In the dashboard or with <Command>/ap filters</Command>.
      </>
    ),
    picture: <FilterPicture />,
  },
  {
    id: 'rollover',
    title: (
      <>
        Busy hour?
        <br />
        The rest publish later.
      </>
    ),
    body: `Discord publishes at most ${HOURLY_LIMIT} messages per channel each hour. ${PREMIUM_FEATURES.rollover.name} publishes the rest after the limit resets, in the order they were posted.`,
    picture: <RolloverPicture />,
  },
];

export function Features() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-28 sm:px-6 lg:px-8">
      <h2 className="max-w-3xl text-balance font-bold text-4xl text-white leading-[1.05] tracking-[-0.03em] sm:text-5xl">
        One job, <span className="text-brand-gradient">done well.</span>
      </h2>
      <p className="mt-5 max-w-xl text-lg text-slate-400 sm:text-xl">
        Auto Publisher publishes your announcements. Here is how it does that.
      </p>

      <ul className="mt-16 space-y-20 lg:mt-20 lg:space-y-32">
        {features.map((feature, index) => (
          <FeatureRow
            key={feature.id}
            layout={index % 2 === 0 ? 'picture-left' : 'picture-right'}
            title={feature.title}
            body={feature.body}
            picture={feature.picture}
          />
        ))}
      </ul>

      {isPublicInstance && (
        <p className="mt-20 text-slate-500 text-sm lg:mt-24">
          {PREMIUM_FEATURES.filters.name} and {PREMIUM_FEATURES.rollover.name} are part of{' '}
          <Link
            href="/premium"
            className="underline decoration-slate-600 underline-offset-4 transition-colors hover:text-slate-300 hover:decoration-slate-400"
          >
            Premium
          </Link>
          .
        </p>
      )}
    </section>
  );
}

function Command({ children }: { children: ReactNode }) {
  return (
    <code className="whitespace-nowrap rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[0.9em] text-white">
      {children}
    </code>
  );
}

const channels = [
  { name: 'announcements', enabled: true },
  { name: 'patch-notes', enabled: true },
  { name: 'events', enabled: false },
];

function ChannelsPicture() {
  return (
    <div className="divide-y divide-slate-800">
      {channels.map(channel => (
        <Row key={channel.name} className={cn('sm:py-6', !channel.enabled && 'opacity-60')}>
          <div className="flex-1">
            <p className="font-semibold text-lg text-white sm:text-xl">
              {channelLabel(channel.name)}
            </p>
            {channel.enabled && (
              <p className="mt-1 flex items-center gap-2 text-slate-400">
                <StatusDot tone="green" />
                {Copy.channels.status.publishing}
              </p>
            )}
          </div>
          <Switch checked={channel.enabled} className="origin-right scale-125" />
        </Row>
      ))}
    </div>
  );
}

const nightPosts = [
  { time: '02:14', text: 'New blog post: Devlog 42' },
  { time: '03:40', text: 'New video is live' },
  { time: '05:05', text: 'Store sale starts today' },
];

function NightPicture() {
  return (
    <>
      <Row className="justify-between border-slate-800 border-b">
        <span className="font-semibold text-lg text-white">{channelLabel('news')}</span>
        <span className="flex items-center gap-2 text-slate-400">
          <Moon aria-hidden className="size-4" />
          Everyone offline
        </span>
      </Row>
      <div className="divide-y divide-slate-800">
        {nightPosts.map(post => (
          <Row key={post.time} className="sm:gap-6">
            <span className="hidden font-mono text-slate-500 sm:inline">{post.time}</span>
            <span className="min-w-0 flex-1 truncate text-white sm:text-lg">{post.text}</span>
            <Published />
          </Row>
        ))}
      </div>
    </>
  );
}
