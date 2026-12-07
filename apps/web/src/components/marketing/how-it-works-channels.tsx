import { ChannelRow } from '@/components/dashboard/channel-row';
import { Switch } from '@/components/ui/switch';

const channels = [
  { name: 'announcements', enabled: true },
  { name: 'patch-notes', enabled: true },
  { name: 'events', enabled: false },
];

/** The dashboard's Channels rows, built from its own components. */
export function ChannelsVisual() {
  return (
    // A row draws its divider above itself, and the first row has nothing above it here.
    <div className="[&>:first-child]:border-t-0">
      {channels.map(channel => (
        <ChannelRow
          key={channel.name}
          name={channel.name}
          tone={channel.enabled ? 'green' : 'slate'}
          muted={!channel.enabled}
          actions={<Switch checked={channel.enabled} />}
        />
      ))}
    </div>
  );
}
