import Link from 'next/link';

/** The quiet in-sentence link that closes a "part of Premium" line. */
export function PremiumLink() {
  return (
    <Link
      href="/premium"
      className="underline decoration-slate-600 underline-offset-4 transition-colors hover:text-slate-300 hover:decoration-slate-400"
    >
      Premium
    </Link>
  );
}
