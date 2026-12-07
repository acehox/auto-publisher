import { config, isPublicInstance, premiumTrialEnabled } from '@ap/config';
import { Zap } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FeatureRow } from '@/components/marketing/feature-row';
import { PremiumPerks } from '@/components/marketing/premium/premium-perks';
import { FilterPicture, RolloverPicture } from '@/components/marketing/premium-pictures';
import { PricingPlans } from '@/components/marketing/pricing-plans';
import { PlanComparisonTable } from '@/components/plan-comparison-table';
import { PromoBanner } from '@/components/promo-banner';
import { getPriceLists } from '@/lib/api/backend';
import { values } from '@/lib/constants';
import { guidePath } from '@/lib/guides';
import { PREMIUM_FEATURES, ROLLOVER_MAX_HOURS } from '@/lib/plans';
import { getSiteConfig } from '@/lib/site-config';
import { formatNumberFull } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Premium',
  description: `Auto Publisher Premium gives your Discord server unlimited announcement channels and message filters for each channel, and publishes messages beyond Discord's hourly limit once it resets, for up to ${ROLLOVER_MAX_HOURS} hours.`,
  alternates: { canonical: '/premium' },
};

const { rollover, filters } = PREMIUM_FEATURES;

// čl. 60 st. 2 makes every sentence on this page a contract term; the claims rules are in
// `lib/plans.ts`.
export default async function PremiumPage() {
  // A self-hosted instance has no billing, so there are no plans to sell.
  if (!isPublicInstance) notFound();

  const freeChannelLimit = config.limits.freeChannelsPerGuild;
  const { croatianVisitor } = await getSiteConfig();
  // Without the backend the page still sells, in USD only, rather than failing.
  const eurPrices = croatianVisitor
    ? await getPriceLists().then(
        ([current]) => current?.prices ?? null,
        () => null
      )
    : null;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-32 pb-24 sm:px-6 lg:px-8">
      <header className="mx-auto mb-12 max-w-4xl text-center">
        <p className="mb-3 inline-flex items-center gap-2.5 text-xl font-semibold uppercase tracking-[0.2em] text-white sm:text-2xl">
          <Zap className="size-7 fill-yellow-500 text-yellow-500" aria-hidden="true" />
          Premium
        </p>
        <h1 className="mb-4 text-balance text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-[2.75rem]">
          Get more from <span className="text-brand-gradient">your announcements.</span>
        </h1>
        <p className="mx-auto max-w-xl text-base text-slate-300">
          Premium publishes the messages beyond Discord&apos;s hourly limit once it resets, and adds
          message filters, unlimited channels and priority support.
        </p>
        <p className="mt-4 text-sm text-slate-500">
          Trusted by {formatNumberFull(values.activeServers)} servers
        </p>
      </header>

      <PromoBanner className="mx-auto mb-10 max-w-4xl" />

      {/* Read on the server, so a public instance with no trial prices configured advertises
          none. */}
      <PricingPlans
        trialOffered={premiumTrialEnabled}
        croatianVisitor={croatianVisitor}
        eurPrices={eurPrices}
      />

      <div className="mx-auto mt-20 max-w-6xl space-y-28">
        <FeatureRow
          id="rollover"
          eyebrow={rollover.label}
          title="Messages past the limit wait their turn"
          body={rollover.body}
          points={rollover.points}
          picture={<RolloverPicture />}
        />

        <FeatureRow
          id="filters"
          layout="picture-left"
          eyebrow={filters.label}
          title="Publish only what you choose"
          body={
            <>
              {filters.body}{' '}
              <Link
                href={guidePath('filter-which-announcements-publish')}
                className="text-blue-400 underline-offset-4 hover:text-blue-300 hover:underline"
              >
                See how filters work
              </Link>
            </>
          }
          points={filters.points}
          picture={<FilterPicture />}
        />

        <PremiumPerks freeChannelLimit={freeChannelLimit} />
      </div>

      <section
        id="compare"
        aria-label="Plans comparison"
        className="mx-auto mt-28 max-w-5xl scroll-mt-24"
      >
        <PlanComparisonTable title="Plans comparison" freeChannelLimit={freeChannelLimit} />
      </section>
    </div>
  );
}
