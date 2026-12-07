import { ChevronDown, MousePointer2 } from 'lucide-react';
import Image from 'next/image';

/** Discord's add-app dialog, reduced to the two choices the invite asks for. */
export function InviteVisual() {
  return (
    <div className="w-full max-w-56">
      <div className="flex items-center gap-3">
        <Image
          src="/auto-publisher.png"
          alt=""
          width={40}
          height={40}
          className="size-10 rounded-xl"
        />
        <div>
          <p className="font-semibold text-sm text-white">Auto Publisher</p>
          <p className="text-slate-400 text-xs">wants to join a server</p>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200 text-sm">
        <span className="flex size-5 items-center justify-center rounded-full bg-slate-700 font-semibold text-[10px] text-slate-200">
          P
        </span>
        Pixel Forge
        <ChevronDown className="ml-auto size-4 text-slate-400" />
      </div>

      <div className="relative mt-3 rounded-lg bg-brand-deep py-2 text-center font-medium text-sm text-white">
        Authorize
        <MousePointer2 className="absolute -bottom-2 right-8 size-5 fill-white stroke-slate-950" />
      </div>
    </div>
  );
}
