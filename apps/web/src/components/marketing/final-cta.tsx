import { values } from '@/lib/constants';
import { formatNumberFull } from '@/lib/utils';
import { InviteBotButton } from './invite-bot-button';

/**
 * Closing CTA on the homepage — a single, centered invite card.
 */
export function FinalCta() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 px-6 py-12 text-center sm:px-10 sm:py-20">
        <h2 className="font-bold text-2xl text-white tracking-[-0.02em] lg:text-3xl">
          Ready to automate your announcements?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-slate-400">
          Join {formatNumberFull(values.activeServers)} servers already publishing on autopilot.
        </p>

        <InviteBotButton
          size="xl"
          className="relative z-10 mt-10 rounded-xl px-8"
          showDashboardNudge
        >
          Invite Auto Publisher
        </InviteBotButton>

        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-[radial-gradient(ellipse_at_bottom,color-mix(in_oklch,var(--color-brand-deep)_40%,transparent),transparent_70%)]"
        />
      </div>
    </section>
  );
}
