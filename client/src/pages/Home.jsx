import { Link } from 'react-router-dom';
import Analyzer from '../components/Analyzer.jsx';
import GoogleSignIn from '../components/GoogleSignIn.jsx';
import { VERDICTS } from '../lib/verdict.js';
import { useAuth } from '../context/AuthContext.jsx';

const CONTENTS = [
  { title: 'Verdict', text: 'Likely true, likely false, misleading or unverified.' },
  { title: 'Credibility score', text: 'A score from 0 to 100, with the confidence of the assessment.' },
  { title: 'Evidence', text: 'Up to eight live sources, each marked as supporting, contradicting or related.' },
  { title: 'Content signals', text: 'The tone of the text and any red flags found in it.' },
];

const STEPS = [
  { title: 'Submit', text: 'Paste a claim, headline or forwarded message, or add a link. If you add a link, the article text is read as well.' },
  { title: 'Search', text: 'The claim is searched against the live web and up to eight distinct sources are collected as evidence.' },
  { title: 'Assess', text: 'An AI model weighs only that evidence and returns a verdict, a credibility score and the stance of each source.' },
];

const READING = [
  { key: 'TRUE', text: 'Independent, reputable sources report the same facts.' },
  { key: 'FALSE', text: 'The retrieved evidence directly contradicts the claim.' },
  { key: 'MISLEADING', text: 'Partly accurate, but exaggerated, out of date or missing important context.' },
  { key: 'UNVERIFIED', text: 'The retrieved evidence does not settle the claim. Scores are held between 35 and 65.' },
];

export default function Home() {
  const { user, loading } = useAuth();

  return (
    <>
      {/* Hero */}
      <section className="border-b border-ink-200">
        <div className="container-page grid gap-12 py-16 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-7">
            <p className="label">Claim verification</p>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.4rem]">
              Check a claim against live sources before you share it.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-600">
              Paste a headline, a forwarded message or a news link. TruthLens searches the web, weighs what it finds and
              returns a sourced assessment with a credibility score.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a href="#verify" className="btn-primary">Start a verification</a>
              <Link to="/methodology" className="link text-sm font-medium">Read the methodology</Link>
            </div>
          </div>

          <aside className="lg:col-span-5" aria-label="What each report contains">
            <div className="panel">
              <p className="label border-b border-ink-200 bg-ink-50 px-5 py-2.5">Each report contains</p>
              <ol className="divide-y divide-ink-100">
                {CONTENTS.map((c, i) => (
                  <li key={c.title} className="grid grid-cols-[2rem_1fr] gap-3 px-5 py-4">
                    <span className="font-mono text-xs text-ink-400">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <p className="text-sm font-semibold text-ink-900">{c.title}</p>
                      <p className="mt-0.5 text-sm text-ink-600">{c.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </section>

      {/* Workspace */}
      <section id="verify" className="container-page scroll-mt-20 py-16">
        <div className="mb-8 max-w-2xl">
          <p className="label">Verify</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">Submit a claim</h2>
          <p className="mt-2 text-ink-600">Results are saved to your history so you can return to them later.</p>
        </div>

        <div className="max-w-3xl">
          {loading ? (
            <p className="panel px-6 py-10 text-sm text-ink-500">Loading…</p>
          ) : user ? (
            <Analyzer />
          ) : (
            <div className="panel p-6 sm:p-8">
              <h3 className="text-xl font-semibold">Sign in to run a verification</h3>
              <p className="mt-2 max-w-md text-sm text-ink-600">
                A Google account is required so that each assessment can be saved to your personal history.
              </p>
              <div className="mt-6"><GoogleSignIn /></div>
            </div>
          )}
        </div>
      </section>

      {/* Process */}
      <section className="border-y border-ink-200 bg-white">
        <div className="container-page py-16">
          <p className="label">Process</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">How an assessment is produced</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-t-2 border-ink-900 pt-4">
                <p className="font-mono text-xs text-ink-500">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-2 text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Reading the result */}
      <section className="container-page py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="label">Reference</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Reading a verdict</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">
              The verdict describes how well the retrieved evidence supports the claim. It is not a judgement of the author&apos;s intent.
            </p>
          </div>
          <dl className="divide-y divide-ink-200 border-y border-ink-200 lg:col-span-8">
            {READING.map((r) => (
              <div key={r.key} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="flex items-center gap-2.5 text-sm font-semibold text-ink-900">
                  <span className={`h-2.5 w-2.5 ${VERDICTS[r.key].swatch}`} />
                  {VERDICTS[r.key].label}
                </dt>
                <dd className="text-sm text-ink-600">{r.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}