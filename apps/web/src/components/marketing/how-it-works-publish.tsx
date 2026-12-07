'use client';

import { Rss } from 'lucide-react';
import { motion, useInView, useReducedMotion, type Variants } from 'motion/react';
import { type ReactNode, type RefObject, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const servers = ['Pixel Forge', 'Night Owls', 'Retro Club'];

// Seconds. The lines leave once the message has landed, and each server lights as its line arrives.
const LINES_START = 0.6;
const LINE_STAGGER = 0.15;
const LINE_DURATION = 0.5;
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

// The lines fill the 80px gap left of the server list, in the 240px-tall card: from the message's
// middle to each avatar's centre (28px avatars, 24px apart, centred).
const LINE_START_Y = 120;
const LINE_END_YS = [68, 120, 172];

// Going back to `hidden` happens off screen, right after hydration, so it must not animate.
const instant = { duration: 0 };

const messageVariants: Variants = {
  hidden: { opacity: 0, x: -16, transition: instant },
  shown: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE_OUT_EXPO } },
};

const lineVariants: Variants = {
  hidden: { pathLength: 0, transition: instant },
  shown: (index: number) => ({
    pathLength: 1,
    transition: {
      delay: LINES_START + index * LINE_STAGGER,
      duration: LINE_DURATION,
      ease: 'easeOut',
    },
  }),
};

const litVariants: Variants = {
  hidden: { opacity: 0, transition: instant },
  shown: (index: number) => ({
    opacity: 1,
    transition: { delay: LINES_START + index * LINE_STAGGER + LINE_DURATION, duration: 0.3 },
  }),
};

/**
 * Steps 3 and 4 in one picture: a message lands in the channel, then goes out to every server
 * that follows it. Plays once, the first time it is on screen.
 */
export function PublishVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const played = usePlayedInView(ref);

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={played ? 'shown' : 'hidden'}
      className="relative grid h-full md:grid-cols-2"
    >
      <StepBadge className="absolute top-3 left-3">3</StepBadge>
      <StepBadge className="absolute top-3 left-[calc(50%+0.75rem)] max-md:hidden">4</StepBadge>

      <div className="flex items-center px-5 pt-12 pb-5 md:py-0 md:pr-0 md:pl-6">
        <motion.div
          variants={messageVariants}
          className="relative w-full rounded-lg border border-slate-800 bg-slate-950 p-3.5"
        >
          <div className="flex gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-800 text-slate-300">
              <Rss className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[13px]">
                <span className="font-semibold text-white">Release Notes</span>
                <span className="rounded-sm bg-brand-deep px-1 font-semibold text-[9px] text-white leading-4">
                  APP
                </span>
              </p>
              <p className="mt-1 text-[13px] text-slate-300 leading-snug">
                Version 2.8.0 is out: faster sync and a new settings page.
              </p>
            </div>
          </div>
          <span className="absolute top-1/2 -right-[5px] size-2.5 -translate-y-1/2 rounded-full bg-brand-light max-md:hidden" />
        </motion.div>
      </div>

      <div className="relative flex items-start gap-4 border-slate-800 border-t p-5 md:items-center md:border-t-0 md:py-0 md:pl-20">
        <svg
          aria-hidden
          viewBox={`0 0 80 ${LINE_START_Y * 2}`}
          fill="none"
          className="absolute inset-y-0 left-0 h-full w-20 max-md:hidden"
        >
          {LINE_END_YS.map((endY, index) => (
            <motion.path
              key={endY}
              custom={index}
              variants={lineVariants}
              d={`M0 ${LINE_START_Y} C40 ${LINE_START_Y} 40 ${endY} 80 ${endY}`}
              strokeWidth={1.5}
              className="stroke-brand"
            />
          ))}
        </svg>

        <StepBadge className="md:hidden">4</StepBadge>
        <ul className="space-y-4 text-sm text-white md:space-y-6">
          {servers.map((name, index) => (
            <li key={name} className="flex items-center gap-2.5">
              <span className="relative flex size-7 items-center justify-center rounded-full bg-slate-800 font-semibold text-[11px] text-slate-400">
                {name.charAt(0)}
                <motion.span
                  custom={index}
                  variants={litVariants}
                  className="absolute inset-0 flex items-center justify-center rounded-full bg-brand-deep text-white"
                >
                  {name.charAt(0)}
                </motion.span>
              </span>
              {name}
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

function StepBadge({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'flex size-6 shrink-0 items-center justify-center rounded-full border border-slate-700 font-display font-semibold text-[11px] text-slate-400',
        className
      )}
    >
      {children}
    </span>
  );
}

/**
 * False only from hydration until half the element is first on screen, so the server render,
 * no-JS and reduced motion all show the finished picture.
 */
function usePlayedInView(ref: RefObject<Element | null>): boolean {
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reducedMotion = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  return !hydrated || reducedMotion === true || inView;
}
