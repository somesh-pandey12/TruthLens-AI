import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import ScoreMeter from './ScoreMeter.jsx';
import { STANCES, verdictOf } from '../lib/verdict.js';

const formatDate = (value) => {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
};

export default function ResultView({ result, saved = false, embedded = false }) {
  const [copied, setCopied] = useState(false);
  const v = verdictOf(result.verdict);
  const sources = result.sources || [];
  const redFlags = result.redFlags || [];
  const when = formatDate(result.searchedAt || result.createdAt);

  const copy = async () => {
    const lines = [
      `TruthLens: ${v.label} (credibility ${result.score}/100, confidence ${result.confidence}%)`,
      result.claim && `Claim: ${result.claim}`,
      result.summary,
      ...sources.slice(0, 3).map((s) => `• ${s.title} — ${s.url}`),
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
    }
  };

  return (
    <article className={`animate-fadeUp ${embedded ? '' : 'panel'}`}>
      <header className="flex items-center justify-between border-b border-ink-200 bg-ink-50 px-5 py-2.5">
        <span className="label">Assessment report</span>
        {when && <span className="font-mono text-[11px] text-ink-500">{when}</span>}
      </header>

      {/* Verdict and score */}
      <section className="grid gap-8 p-5 sm:p-6 md:grid-cols-12">
        <div className={`border-l-4 pl-5 md:col-span-7 ${v.edge}`}>
          <p className="label">Verdict</p>
          <h3 className={`mt-1 font-serif text-4xl font-semibold leading-tight ${v.text}`}>{v.label}</h3>
          <p className="mt-2 text-sm text-ink-600">
            Based on {sources.length} {sources.length === 1 ? 'source' : 'sources'} retrieved from the live web.
          </p>
        </div>

        <div className="md:col-span-5">
          <ScoreMeter score={result.score} barClass={v.bar} />
          <div className="mt-5">
            <p className="flex justify-between font-mono text-xs text-ink-600">
              <span className="uppercase tracking-wider">Confidence</span>
              <span className="tabular-nums">{result.confidence}%</span>
            </p>
            <div className="mt-1.5 h-1 bg-ink-100">
              <div className="h-full bg-ink-500" style={{ width: `${Math.max(0, Math.min(100, result.confidence || 0))}%` }} />
            </div>
          </div>
        </div>
      </section>

      {/* Claim and summary */}
      {result.claim && (
        <section className="border-t border-ink-200 px-5 py-5 sm:px-6">
          <p className="label">Claim reviewed</p>
          <blockquote className="mt-2 border-l-2 border-ink-300 pl-4 font-serif text-lg leading-snug text-ink-900">
            {result.claim}
          </blockquote>
        </section>
      )}

      <section className="border-t border-ink-200 px-5 py-5 sm:px-6">
        <p className="label">Summary</p>
        <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-ink-700">{result.summary}</p>
      </section>

      {/* Content signals */}
      <section className="grid gap-6 border-t border-ink-200 px-5 py-5 sm:grid-cols-2 sm:px-6">
        <div>
          <p className="label">Language of the content</p>
          <p className="mt-2 text-sm text-ink-700">
            Tone: <span className="font-medium capitalize text-ink-900">{result.tone}</span>
          </p>
          {result.usedArticle && <p className="mt-1 text-xs text-ink-500">The linked article was read as part of the check.</p>}
        </div>
        <div>
          <p className="label">Red flags</p>
          {redFlags.length ? (
            <ul className="mt-2 space-y-2">
              {redFlags.map((f, i) => (
                <li key={i} className="flex gap-2.5 text-sm text-ink-700">
                  <span className="mt-[9px] h-1.5 w-1.5 shrink-0 bg-verdict-false" /> {f}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-ink-700">None detected.</p>
          )}
        </div>
      </section>

      {/* Evidence */}
      <section className="border-t border-ink-200 px-5 py-5 sm:px-6">
        <p className="label">Evidence ({sources.length})</p>
        {sources.length ? (
          <ol className="mt-3 divide-y divide-ink-100 border-y border-ink-100">
            {sources.map((s, i) => {
              const st = STANCES[s.stance] || STANCES.neutral;
              return (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="group grid grid-cols-[2rem_1fr_auto] items-center gap-3 py-3">
                    <span className="font-mono text-xs text-ink-400">{String(i + 1).padStart(2, '0')}</span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-ink-900 group-hover:text-brand-700 group-hover:underline">{s.title}</span>
                      <span className="block truncate font-mono text-xs text-ink-500">{s.domain}</span>
                    </span>
                    <span className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${st.cls}`}>{st.label}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="mt-2 text-sm text-ink-600">No matching web sources were found for this claim.</p>
        )}
      </section>

      <footer className="flex flex-col gap-3 border-t border-ink-200 bg-ink-50 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-xs text-ink-500">
          Automated assessment based on live web results. Confirm important claims with primary sources.
          {saved && ' Saved to your history.'}
        </p>
        <button onClick={copy} className="btn-secondary shrink-0 !px-3 !py-1.5 text-xs">
          {copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy summary</>}
        </button>
      </footer>
    </article>
  );
}