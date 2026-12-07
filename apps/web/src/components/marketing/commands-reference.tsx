import { isPublicInstance } from '@ap/config';
import { Copy } from '@ap/copy';
import { Zap } from 'lucide-react';
import { SplitSection } from './split-section';

interface Command {
  name: string;
  description: string;
  premium?: boolean;
}

// Shared with the bot's command registration: this table is a picture of what
// Discord shows in the command picker, so the two must not disagree.
const commands: Command[] = [
  { name: '/ap enable', description: Copy.commands.ap.enable },
  { name: '/ap disable', description: Copy.commands.ap.disable },
  { name: '/ap overview', description: Copy.commands.ap.overview },
  { name: '/ap filters', description: Copy.commands.ap.filters, premium: true },
  { name: '/ap rollover', description: Copy.commands.ap.rollover, premium: true },
  { name: '/help', description: Copy.commands.help },
];

export function CommandsReference() {
  return (
    <SplitSection
      id="commands"
      title="Commands"
      intro="Manage Auto Publisher with slash commands in Discord, or make the same changes in the dashboard."
    >
      <ul className="divide-y divide-slate-800 rounded-2xl border border-slate-800 bg-slate-900">
        {commands.map(command => (
          <li
            key={command.name}
            className="flex flex-col gap-1.5 px-5 py-4 sm:flex-row sm:items-center sm:gap-6 sm:px-6"
          >
            <div className="flex items-center gap-2 sm:w-52 sm:shrink-0">
              <code className="whitespace-nowrap font-mono text-blue-300 text-sm">
                {command.name}
              </code>
              {/* A self-host has no plans: every server there has every command. */}
              {command.premium && isPublicInstance && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-medium text-[11px] text-amber-300">
                  <Zap aria-hidden className="size-3" />
                  Premium
                </span>
              )}
            </div>
            <p className="text-slate-400 text-sm">{command.description}</p>
          </li>
        ))}
      </ul>
    </SplitSection>
  );
}
