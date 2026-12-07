'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { useSiteConfig } from '@/components/site-config-context';
import { links, PRODUCT_SUMMARY, PUBLIC_BOT_ID, values } from '@/lib/constants';
import { cn, formatNumberFull } from '@/lib/utils';
import { GravityStars } from '../animate-ui/components/backgrounds/gravity-stars';
import { Button } from '../ui/button';
import { HeroDemo } from './hero-demo';
import { HeroNetwork } from './hero-network';
import { InviteBotButton } from './invite-bot-button';

// The background repeats this frame and grid, so the network's origin lands on the mock-up at every
// width without measuring it.
const frameClass = 'mx-auto max-w-7xl px-4 pt-32 pb-24 sm:px-6 lg:px-8 lg:pt-40';
const gridClass = 'grid gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-16';

const secondaryCtaClass =
  'rounded-lg border-slate-700 bg-transparent px-6 text-slate-200 hover:bg-slate-800 hover:text-white';

/**
 * The server count lives here and nowhere else on the page: a quantified claim has to be one we
 * can evidence (UCPD Art 6), and Discord's developer terms prohibit misrepresenting the app.
 * Nothing measures uptime or published messages, so neither can be claimed.
 */
export function Hero() {
  // The top.gg page belongs to the public bot, so a differently-configured copy does not link it.
  const showVote = useSiteConfig().botId === PUBLIC_BOT_ID;
  const headingEndRef = useRef<HTMLSpanElement>(null);

  return (
    <section id="home" className="relative isolate">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {/* Masked off the copy, where a passing star reads as a stray mark in the text. */}
        <GravityStars className="absolute inset-0 text-slate-400 [mask-image:linear-gradient(to_bottom,transparent_45%,black_75%)] lg:[mask-image:linear-gradient(to_right,transparent_30%,black_60%)]" />
        {/* Below lg the mock-up stacks under the copy, where the curves would cross the text. */}
        <div className={cn(frameClass, gridClass, 'hidden h-full lg:grid')}>
          <div className="relative col-start-2">
            <HeroNetwork source={headingEndRef} />
          </div>
        </div>
      </div>

      <div className={cn(frameClass, gridClass, 'items-center')}>
        <div>
          <h1 className="text-balance font-bold text-[2.75rem] text-white leading-[1.08] tracking-[-0.02em] sm:text-6xl lg:text-[4.25rem]">
            Your announcements,{' '}
            <span ref={headingEndRef} className="text-brand-gradient">
              published automatically.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-lg text-slate-300 leading-relaxed sm:text-xl">
            {PRODUCT_SUMMARY} Publish everything, or only what matches your filters.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <InviteBotButton size="xl" className="rounded-lg px-8" showDashboardNudge>
              Invite Bot
            </InviteBotButton>
            {showVote && (
              <Button variant="outline" size="xl" className={secondaryCtaClass} asChild>
                <Link href={links.topggVote} target="_blank" rel="noopener noreferrer">
                  Vote
                </Link>
              </Button>
            )}
            <Button variant="outline" size="xl" className={secondaryCtaClass} asChild>
              <Link href={links.githubRepo} target="_blank" rel="noopener noreferrer">
                Star on GitHub
              </Link>
            </Button>
          </div>

          <p className="mt-10 text-slate-400 text-sm">
            Trusted by{' '}
            <span className="font-semibold text-white">
              {formatNumberFull(values.activeServers)}
            </span>{' '}
            servers.{' '}
            <Link
              href={links.discordSupportServer}
              target="_blank"
              className="text-slate-300 underline decoration-slate-600 underline-offset-4 transition-colors hover:text-white hover:decoration-slate-300"
            >
              Need help? Join our support server
            </Link>
          </p>
        </div>

        <HeroDemo />
      </div>
    </section>
  );
}
