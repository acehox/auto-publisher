import { Copy } from '@ap/copy';

/**
 * What each Premium feature promises, for every web surface that states it: /premium, the
 * pricing card, the subscription panel, /migration, the home rows and /how-it-works. /premium
 * and the pricing card render above checkout, and čl. 60 st. 2 makes what they say part of
 * the contract, so a page may word a claim in its own voice but takes its facts from here.
 */

/**
 * Discord's crossposts per channel per hour, which nothing in the stack counts (ADR 0001), and
 * how long Rollover keeps a message (`ROLLOVER_MAX_AGE_MS` in the proxy). `@ap/copy` states the
 * same numbers in the sentences the bot shares.
 */
export const HOURLY_LIMIT = 10;
export const ROLLOVER_MAX_HOURS = 24;

export const HOURLY_LIMIT_SENTENCE = `Discord limits each channel to ${HOURLY_LIMIT} published messages per hour.`;

const orList = (items: readonly string[]): string =>
  `${items.slice(0, -1).join(', ')} or ${items.at(-1)}`;

/** "content, author, mention or webhook", in the editor's own field order and labels. */
export const FILTER_FIELDS = orList(
  Copy.filters.fields.order.map(field => Copy.filters.fields.labels[field].toLowerCase())
);

/** Where the embed-only posts a filter reads come from. */
export const FILTER_SOURCES = 'RSS, GitHub and news bots';

/** Rendered as `before` + `emphasis` + `after`, with `emphasis` stressed. */
export interface PlanFeature {
  id: string;
  before?: string;
  emphasis: string;
  after?: string;
}

interface PremiumFeature {
  /** For running text and a list too narrow for `line`. */
  name: string;
  /** For a heading over the feature or a table row naming it. */
  label: string;
  /** The pricing card's line. */
  line: Omit<PlanFeature, 'id'>;
  body: string;
  points?: readonly string[];
}

export type PremiumFeatureId = 'rollover' | 'filters' | 'channels' | 'support';

/**
 * Rollover is best effort within 24h and the queue has no priority (ADR 0001): never
 * "instant", "guaranteed", "unlimited publishing", "bypass", or a support response time.
 * Support tracks Terms §3.5: same channels on both plans, Premium handled first.
 * Ordered as the pricing card lists them.
 */
export const PREMIUM_FEATURES = {
  rollover: {
    name: Copy.rollover.name,
    label: Copy.rollover.name,
    line: { emphasis: Copy.rollover.name, after: ": publish beyond Discord's hourly limit" },
    body: `${HOURLY_LIMIT_SENTENCE} Premium publishes the rest once the limit resets.`,
    points: ['In the order they were posted', `For up to ${ROLLOVER_MAX_HOURS} hours`],
  },
  filters: {
    name: 'Filters',
    label: 'Message filters',
    line: { before: 'Message ', emphasis: 'filters' },
    body: 'Give each channel a filter. Only messages that match it are published.',
    points: [`Match by ${FILTER_FIELDS}`, `Works on embeds from ${FILTER_SOURCES}`],
  },
  channels: {
    name: 'Unlimited channels',
    label: 'Unlimited channels',
    line: { emphasis: 'Unlimited', after: ' channels' },
    body: 'Auto-publish in as many channels as you want.',
  },
  support: {
    name: 'Priority support',
    label: 'Priority support',
    line: { emphasis: 'Priority', after: ' support' },
    body: 'Your requests are handled first, by email or in our Discord support server.',
  },
} as const satisfies Record<PremiumFeatureId, PremiumFeature>;

export interface PremiumPlanFeature extends PlanFeature {
  id: PremiumFeatureId;
  name: string;
}

export const PREMIUM_PLAN_FEATURES: readonly PremiumPlanFeature[] = (
  Object.keys(PREMIUM_FEATURES) as PremiumFeatureId[]
).map(id => ({
  id,
  name: PREMIUM_FEATURES[id].name,
  ...PREMIUM_FEATURES[id].line,
}));

/**
 * Purchase-time only, so not in PREMIUM_PLAN_FEATURES, which existing subscribers also see.
 * The window runs from conclusion, not from each charge or renewal (/refunds).
 */
export const REFUND_PLAN_FEATURE: PlanFeature = {
  id: 'refund',
  before: 'Fully ',
  emphasis: 'refundable',
  after: ' within 14 days of subscribing',
};

/** Purchase-time only, like the refund line; closes the card's list. */
export const CANCEL_PLAN_FEATURE: PlanFeature = {
  id: 'cancel',
  emphasis: 'Cancel',
  after: ' anytime',
};

/** `true` renders a tick, `false` a cross, `'unlimited'` an infinity sign, a number itself. */
export type PlanValue = boolean | number | 'unlimited';

export interface PlanComparisonRow {
  label: string;
  detail?: string;
  free: PlanValue;
  premium: PlanValue;
}

/** There is one FIFO publishing queue (ADR 0001): never claim priority, a dedicated queue or dedicated capacity. */
export const planComparison = (freeChannelLimit: number): readonly PlanComparisonRow[] => [
  {
    label: PREMIUM_FEATURES.rollover.label,
    detail: `Messages beyond Discord's limit of ${HOURLY_LIMIT} per channel per hour are published when it resets, for up to ${ROLLOVER_MAX_HOURS} hours`,
    free: false,
    premium: true,
  },
  {
    label: PREMIUM_FEATURES.filters.label,
    detail: `Publish only what matches your filter: ${FILTER_FIELDS}`,
    free: false,
    premium: true,
  },
  {
    label: 'Announcement channels',
    free: freeChannelLimit,
    premium: 'unlimited',
  },
  {
    label: PREMIUM_FEATURES.support.label,
    free: false,
    premium: true,
  },
];
