import { useEffect, useState } from 'react';
export default function ScoreMeter({ score, barClass }) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setWidth(Math.max(0, Math.min(100, score))));
    return () => cancelAnimationFrame(id);
  }, [score]);

  return (
    <div>
      <p className="label">Credibility score</p>
      <p className="mt-1 flex items-baseline gap-1.5">
        <span className="font-mono text-4xl font-medium tabular-nums text-ink-900">{score}</span>
        <span className="font-mono text-sm text-ink-500">/ 100</span>
      </p>
      <div className="relative mt-3 h-2 bg-ink-100" role="img" aria-label={`Credibility score ${score} out of 100`}>
        <div className={`h-full transition-[width] duration-700 ease-out ${barClass}`} style={{ width: `${width}%` }} />
        {[25, 50, 75].map((t) => (
          <span key={t} className="absolute top-0 h-full w-px bg-white/70" style={{ left: `${t}%` }} />
        ))}
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-[10px] uppercase tracking-wider text-ink-400">
        <span>False</span>
        <span>True</span>
      </div>
    </div>
  );
}