import { Copy } from '@ap/copy';
import { cn } from '@/lib/utils';
import { Published, Row } from './picture';

const filteredPosts = [
  { text: 'Patch 2.4 is live', published: true },
  { text: 'gm everyone', published: false },
  { text: 'Patch 2.5 notes', published: true },
];

export function FilterPicture() {
  return (
    <div className="p-5 sm:p-8">
      <p className="flex flex-wrap items-center gap-2 text-slate-400">
        Publish when
        <span className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1 text-white">
          {Copy.filters.fields.labels.keyword}
        </span>
        {Copy.filters.operators.label('keyword', false)}
        <span className="rounded-lg border border-blue-500/50 bg-blue-950 px-3 py-1 text-blue-300">
          patch
        </span>
      </p>
      <div className="mt-6 divide-y divide-slate-800 rounded-xl border border-slate-800">
        {filteredPosts.map(post => (
          <Row key={post.text} className="justify-between sm:px-6 sm:py-4">
            <span className={post.published ? 'text-white' : 'text-slate-500'}>{post.text}</span>
            {post.published ? <Published /> : <span className="text-slate-500">Skipped</span>}
          </Row>
        ))}
      </div>
    </div>
  );
}

const publishedThisHour = Array.from({ length: 10 }, (_, i) => i + 1);
const publishedAfterReset = [11, 12, 13, 14];

const chipClass =
  'flex aspect-square items-center justify-center rounded-sm font-semibold text-sm sm:rounded-lg';

export function RolloverPicture() {
  return (
    <div className="p-5 sm:p-10">
      <div className="grid grid-cols-[repeat(10,1fr)_auto_repeat(4,1fr)] items-center gap-1 sm:gap-2">
        {publishedThisHour.map(n => (
          <span key={n} className={cn(chipClass, 'bg-blue-500 text-white')}>
            <span className="hidden sm:inline">{n}</span>
          </span>
        ))}
        <span className="mx-0.5 h-7 w-px bg-slate-600 sm:mx-2 sm:h-14" />
        {publishedAfterReset.map(n => (
          <span
            key={n}
            className={cn(chipClass, 'border border-amber-400 text-amber-300 sm:border-2')}
          >
            <span className="hidden sm:inline">{n}</span>
          </span>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-x-10 gap-y-3 text-slate-300">
        <span className="flex items-center gap-2.5">
          <span className="size-3 rounded bg-blue-500" />
          Published this hour
        </span>
        <span className="flex items-center gap-2.5">
          <span className="size-3 rounded border-2 border-amber-400" />
          Published after the limit resets
        </span>
      </div>
    </div>
  );
}
