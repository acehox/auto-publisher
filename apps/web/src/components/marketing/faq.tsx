import { config, isPublicInstance } from '@ap/config';
import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { links } from '@/lib/constants';
import { guidePath } from '@/lib/guides';
import { SplitSection } from './split-section';

const linkClass = 'text-blue-400 underline-offset-2 hover:text-blue-300 hover:underline';

interface Faq {
  question: string;
  answer: ReactNode;
}

/**
 * Only questions the rest of the page leaves open: setup and limits are answered above, and
 * missing permissions are shown wherever a channel is enabled.
 */
const faqs: Faq[] = [
  {
    question: 'Does Auto Publisher post its own messages?',
    answer:
      'No. It only publishes messages that are already posted in the channel, by you, another bot or a webhook.',
  },
  {
    question: 'Why was a message not published?',
    answer: (
      <>
        Run <code className="text-slate-200">/ap overview</code> in your server. It lists your
        enabled channels and what to fix in each. The usual causes are a missing permission, a
        channel that is not enabled, a filter that skipped the message, or Discord&apos;s hourly
        limit.
        {/* Guides 404 on a self-host. */}
        {isPublicInstance && (
          <>
            {' '}
            <Link href={guidePath('announcement-not-publishing')} className={linkClass}>
              Go through the full checklist
            </Link>
            .
          </>
        )}
      </>
    ),
  },
  // A self-host has no plans, so no channel limit to ask about.
  ...(isPublicInstance
    ? [
        {
          question: 'How many channels can I enable?',
          answer: (
            <>
              Up to {config.limits.freeChannelsPerGuild} on the Free plan. Premium has no channel
              limit.{' '}
              <Link href="/premium" className={linkClass}>
                Compare the plans
              </Link>
              .
            </>
          ),
        },
      ]
    : []),
  {
    question: 'Can I self-host the bot?',
    answer: (
      <>
        Yes, for servers you run yourself. The full source is published on{' '}
        <a href={links.githubRepo} target="_blank" rel="noreferrer" className={linkClass}>
          GitHub
        </a>{' '}
        under a source-available license, so you are welcome to read it, learn from it, and run your
        own copy. Hosting an instance for other people is not covered by that license. There is no
        need to, since adding the public bot is free. Auto Publisher is built to run at scale across
        many servers, and we do not provide support for self-hosted instances, so treat those as a
        project for tinkering.
      </>
    ),
  },
];

export function FAQ() {
  return (
    <SplitSection
      id="faq"
      title="Questions"
      intro={
        <>
          <p>Not covered here? Ask in the support server.</p>
          <Button asChild>
            <Link href={links.discordSupportServer} target="_blank">
              Join the support server
            </Link>
          </Button>
        </>
      }
    >
      <Accordion
        type="single"
        collapsible
        defaultValue="item-0"
        className="rounded-2xl border border-slate-800 bg-slate-900"
      >
        {faqs.map((faq, index) => (
          <AccordionItem key={faq.question} value={`item-${index}`} className="border-slate-800">
            <AccordionTrigger className="px-5 py-5 text-base text-white hover:no-underline sm:px-6 [&>svg]:text-slate-400">
              {faq.question}
            </AccordionTrigger>
            {/* Radix renders a closed answer's text only once opened; crawlers need every answer. */}
            <AccordionContent
              forceMount
              className="px-5 pb-5 text-base text-slate-400 leading-relaxed sm:px-6"
            >
              {faq.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </SplitSection>
  );
}
