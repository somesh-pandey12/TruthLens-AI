import { verdictOf } from '../lib/verdict.js';

export default function VerdictBadge({ verdict }) {
  const v = verdictOf(verdict);
  return (
    <span className={`inline-flex items-center gap-2 rounded-sm border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider ${v.tag}`}>
      <span className={`h-1.5 w-1.5 ${v.swatch}`} />
      {v.label}
    </span>
  );
}