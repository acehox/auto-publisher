import type { PlanPrices } from '@ap/api-types';
import { Check } from 'lucide-react';
import Link from 'next/link';
import { PlanFeatureText } from '@/components/plan-feature-text';
import { PlanPrice } from '@/components/plan-price';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CANCEL_PLAN_FEATURE, PREMIUM_PLAN_FEATURES, REFUND_PLAN_FEATURE } from '@/lib/plans';
import {
  BILLING_INTERVAL_LABELS,
  type PlanPriceDisplay,
  PREMIUM_YEARLY_SAVINGS_PERCENT,
  planPriceDisplay,
  trialDisclosure,
} from '@/lib/pricing';
import { cn } from '@/lib/utils';

const CARD_FEATURES = [REFUND_PLAN_FEATURE, ...PREMIUM_PLAN_FEATURES, CANCEL_PLAN_FEATURE];

/**
 * The public /premium pricing: the two Premium billing options, Monthly and
 * Yearly. Neither CTA checks out — checkout is guild-scoped, so both
 * funnel into /dashboard?upgrade=<interval>: the flag's presence routes a free
 * guild straight to its subscription tab, and the value (month|year) preselects
 * that interval there.
 *
 * `trialOffered` comes from the server (`premiumTrialEnabled`), never a build constant, so
 * unsetting a trial price id removes every trial claim here in the same move that stops
 * checkout issuing one. The trial is stated once, under the cards: beside the refund line, a
 * "Free for 14 days" clause on each card read as the same promise twice.
 *
 * This page is not guild-scoped, hence the `anyServer` disclosure. The per-server truth is on
 * the subscription panel, which reads `trialAvailable` for the actual guild.
 */
export function PricingPlans({
  trialOffered,
  croatianVisitor,
  eurPrices,
}: {
  trialOffered: boolean;
  croatianVisitor: boolean;
  eurPrices: PlanPrices | null;
}) {
  const trial = trialDisclosure({ kind: 'anyServer' });
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto items-stretch">
        {/* Yearly first at every width: the first card read anchors the price. */}
        <PlanCard
          band="Best Value"
          badge={`Save ${PREMIUM_YEARLY_SAVINGS_PERCENT}%`}
          price={planPriceDisplay('year', croatianVisitor, eurPrices)}
        />
        <PlanCard price={planPriceDisplay('month', croatianVisitor, eurPrices)} />
      </div>

      {/* Once, under both cards: the point of purchase, not the legal pages, is where it
          counts (see `trialDisclosure`). */}
      {trialOffered && (
        <p className="mx-auto mt-6 max-w-3xl text-pretty text-center text-sm text-slate-400">
          {trial.offer} <span className="sm:block">{trial.afterTrial}</span>
        </p>
      )}
    </>
  );
}

/** `band` marks the highlighted plan: a colored strip on top, a blue border and the brand CTA. */
function PlanCard({
  band,
  badge,
  price,
}: {
  band?: string;
  badge?: string;
  price: PlanPriceDisplay;
}) {
  const name = BILLING_INTERVAL_LABELS[price.interval];
  return (
    <Card
      className={cn(
        'gap-0 overflow-hidden py-0',
        // Same border width on both, or the lists wrap differently. md:mt-9 = the band's
        // height, so both card bodies start on one line.
        'border-2',
        band ? 'border-blue-500' : 'border-slate-800 md:mt-9'
      )}
    >
      {band && (
        <div className="bg-brand py-2.5 text-center text-xs leading-4 font-semibold tracking-widest text-white uppercase">
          {band}
        </div>
      )}
      <div className="flex flex-1 flex-col p-8">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-2xl font-bold text-white">{name}</h3>
          {badge && (
            <span className="rounded-full bg-green-500/20 px-2.5 py-1 text-xs font-semibold text-green-400">
              {badge}
            </span>
          )}
        </div>

        <div className="mt-6">
          <PlanPrice price={price} size="lg" />
        </div>

        <ul className="mt-6 mb-8 flex-1 space-y-3 text-slate-400">
          {CARD_FEATURES.map(feature => (
            <li key={feature.id} className="flex items-start gap-3">
              <Check className="mt-0.5 size-5 shrink-0 text-green-400" aria-hidden="true" />
              <PlanFeatureText feature={feature} />
            </li>
          ))}
        </ul>

        <Button
          size="lg"
          className={cn(
            'w-full border-0 text-white',
            band ? 'bg-brand hover:bg-blue-600' : 'bg-slate-800 hover:bg-slate-700'
          )}
          asChild
        >
          <Link href={`/dashboard?upgrade=${price.interval}`}>Choose {name}</Link>
        </Button>
      </div>
    </Card>
  );
}
