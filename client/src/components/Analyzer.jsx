import { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { analyze } from '../lib/api.js';
import ResultView from './ResultView.jsx';

const SAMPLES = [
  { label: 'Health claim', text: 'Drinking hot lemon water every morning completely cures cancer, doctors are hiding this.' },
  { label: 'Viral forward', text: 'BREAKING: Government will ban all UPI payments from next month. Forward this to everyone before it is deleted!' },
  { label: 'Policy news', text: 'The central government has announced a new education policy that will be applied across all states from next year.' },
];

const STEPS = ['Reading the submission', 'Searching the live web', 'Comparing sources', 'Weighing the evidence'];

export default function Analyzer() {
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!loading) return;
    setStep(0);
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 3500);
    return () => clearInterval(t);
  }, [loading]);

  const submit = async (e) => {
    e.preventDefault();
    if (loading) return;
    if (!text.trim() && !url.trim()) return setError('Enter a claim or add a news link first.');
    setError('');
    setResult(null);
    setLoading(true);
    try {
      setResult(await analyze({ text: text.trim(), url: url.trim() }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="panel">
        <div className="flex items-center justify-between border-b border-ink-200 bg-ink-50 px-5 py-2.5">
          <span className="label">New verification</span>
          <span className="font-mono text-[11px] tabular-nums text-ink-500">{text.length} / 5000</span>
        </div>

        <div className="p-5 sm:p-6">
          <label htmlFor="content" className="mb-1.5 block text-sm font-medium text-ink-900">Claim or content</label>
          <textarea
            id="content" rows={6} maxLength={5000} value={text} onChange={(e) => setText(e.target.value)}
            placeholder="Paste a headline, an article excerpt or a social media post…" className="input resize-y"
          />

          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-500">
            <span className="font-mono uppercase tracking-wider">Examples</span>
            {SAMPLES.map((s) => (
              <button
                key={s.label} type="button" onClick={() => { setText(s.text); setUrl(''); }}
                className="text-brand-700 underline underline-offset-2 hover:text-brand-900"
              >
                {s.label}
              </button>
            ))}
          </p>

          <label htmlFor="url" className="mb-1.5 mt-6 block text-sm font-medium text-ink-900">
            News link <span className="font-normal text-ink-500">(optional)</span>
          </label>
          <input
            id="url" type="url" value={url} onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/news/article" className="input"
          />

          {error && <p role="alert" className="alert-error mt-5">{error}</p>}

          <div className="mt-6 flex items-center gap-4">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? <><Loader2 size={15} className="animate-spin" /> Verifying…</> : 'Run verification'}
            </button>
            <span className="hidden text-xs text-ink-500 sm:inline">Usually takes 10–30 seconds.</span>
          </div>
        </div>
      </form>

      {loading && (
        <ol className="panel divide-y divide-ink-100" aria-live="polite" aria-label="Verification progress">
          {STEPS.map((s, i) => (
            <li key={s} className={`flex items-center gap-3 px-5 py-3 text-sm ${i > step ? 'text-ink-400' : 'text-ink-800'}`}>
              <span className="grid h-4 w-4 place-items-center">
                {i < step ? (
                  <Check size={15} className="text-verdict-true" />
                ) : i === step ? (
                  <Loader2 size={15} className="animate-spin text-brand-600" />
                ) : (
                  <span className="h-1.5 w-1.5 bg-ink-300" />
                )}
              </span>
              {s}
            </li>
          ))}
        </ol>
      )}

      {result && <ResultView result={result} saved={result.saved} />}
    </div>
  );
}