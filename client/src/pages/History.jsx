import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Trash2 } from 'lucide-react';
import { deleteAnalysis, getHistory } from '../lib/api.js';
import VerdictBadge from '../components/VerdictBadge.jsx';
import ResultView from '../components/ResultView.jsx';

export default function History() {
  const [data, setData] = useState({ items: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(null);

  const load = useCallback(async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      setData(await getHistory(page));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(1); }, [load]);

  const remove = async (id) => {
    if (!window.confirm('Delete this analysis?')) return;
    try {
      await deleteAnalysis(id);
      load(data.page);
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="container-page py-12">
      <div className="max-w-3xl">
        <p className="label">History</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Your verifications</h1>
        <p className="mt-1 text-sm text-ink-600">
          {data.total} saved {data.total === 1 ? 'assessment' : 'assessments'}
        </p>
      </div>

      <div className="mt-8 max-w-3xl">
        {error && <p role="alert" className="alert-error mb-4">{error}</p>}

        {loading && (
          <ul className="panel divide-y divide-ink-100" aria-busy="true" aria-label="Loading history">
            {[0, 1, 2].map((i) => (
              <li key={i} className="flex items-center gap-4 px-5 py-4">
                <span className="h-5 w-24 bg-ink-100" />
                <span className="h-4 flex-1 bg-ink-100" />
              </li>
            ))}
          </ul>
        )}

        {!loading && !data.items.length && !error && (
          <div className="panel px-6 py-12 text-center">
            <p className="font-serif text-xl font-semibold text-ink-900">No saved assessments yet</p>
            <p className="mt-2 text-sm text-ink-600">Run a verification and it will appear here.</p>
            <Link to="/" className="btn-primary mt-6">Verify a claim</Link>
          </div>
        )}

        {!loading && data.items.length > 0 && (
          <ul className="panel divide-y divide-ink-200">
            {data.items.map((it) => (
              <li key={it._id}>
                <div className="flex items-center gap-2 pr-3">
                  <button
                    onClick={() => setOpen(open === it._id ? null : it._id)}
                    aria-expanded={open === it._id}
                    className="flex min-w-0 flex-1 items-center gap-4 px-5 py-4 text-left hover:bg-ink-50"
                  >
                    <span className="hidden w-32 shrink-0 sm:block"><VerdictBadge verdict={it.verdict} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block sm:hidden"><VerdictBadge verdict={it.verdict} /></span>
                      <span className="mt-1.5 block truncate text-sm font-medium text-ink-900 sm:mt-0">{it.claim || it.inputText || it.sourceUrl}</span>
                      <span className="mt-0.5 block font-mono text-xs text-ink-500">
                        {new Date(it.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })} · Score {it.score}
                      </span>
                    </span>
                    <ChevronDown size={16} className={`shrink-0 text-ink-400 transition-transform ${open === it._id ? 'rotate-180' : ''}`} />
                  </button>
                  <button
                    onClick={() => remove(it._id)}
                    className="rounded p-2 text-ink-400 hover:bg-verdict-false-tint hover:text-verdict-false"
                    title="Delete" aria-label="Delete this assessment"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                {open === it._id && (
                  <div className="border-t border-ink-200 bg-paper p-4 sm:p-5">
                    <ResultView result={{ ...it, sources: it.sources || [], redFlags: it.redFlags || [] }} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        {data.pages > 1 && (
          <div className="mt-6 flex items-center justify-between text-sm">
            <button className="btn-secondary !py-1.5" disabled={data.page <= 1} onClick={() => load(data.page - 1)}>Previous</button>
            <span className="font-mono text-xs text-ink-500">Page {data.page} of {data.pages}</span>
            <button className="btn-secondary !py-1.5" disabled={data.page >= data.pages} onClick={() => load(data.page + 1)}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}