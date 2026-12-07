import { ArrowRight, BadgeCheck, InfinityIcon, type LucideIcon } from 'lucide-react';
import { PREMIUM_FEATURES } from '@/lib/plans';

interface Perk {
  icon: LucideIcon;
  title: string;
  free: string;
  premium: string;
  body: string;
}

function PerkCard({ icon: Icon, title, free, premium, body }: Perk) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
      <div className="mb-5 flex items-center gap-3">
        <Icon aria-hidden className="size-5 text-brand-light" />
        <h3 className="text-xl font-semibold text-white">{title}</h3>
      </div>
      <p className="mb-3 flex flex-wrap items-center gap-2 text-lg font-semibold">
        <span className="text-slate-500">{free}</span>
        <ArrowRight className="size-4 text-slate-600" aria-label="becomes" />
        <span className="text-blue-300">{premium}</span>
      </p>
      <p className="text-slate-400">{body}</p>
    </div>
  );
}

const { channels, support } = PREMIUM_FEATURES;

export function PremiumPerks({ freeChannelLimit }: { freeChannelLimit: number }) {
  return (
    <section aria-label="More with Premium" className="grid gap-6 md:grid-cols-2">
      <PerkCard
        icon={InfinityIcon}
        title={channels.label}
        free={`Up to ${freeChannelLimit}`}
        premium="Unlimited"
        body={channels.body}
      />
      <PerkCard
        icon={BadgeCheck}
        title={support.label}
        free="Standard"
        premium="Priority"
        body={support.body}
      />
    </section>
  );
}
