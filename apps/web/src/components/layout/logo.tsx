import Image from 'next/image';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <Image
      src="/auto-publisher.png"
      alt="Auto Publisher"
      width={32}
      height={32}
      className={cn('rounded-[10px] ring-1 ring-slate-700/60', className)}
    />
  );
}
