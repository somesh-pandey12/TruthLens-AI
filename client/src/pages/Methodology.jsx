import { VERDICTS } from '../lib/verdict.js';

function Block({ n, title, children }) {
  return (
    <section className="border-t border-ink-200 pt-6">
      <p className="font-mono text-xs text-ink-400">{n}</p>
      <h2 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-ink-700">{children}</div>
    </section>
  );
}

const VERDICT_TEXT = {
  TRUE: 'The retrieved evidence supports the claim, ideally from several independent, reputable outlets.',
  FALSE: 'The retrieved evidence directly contradicts the claim.',
  MISLEADING: 'The claim is partly true but exaggerated, out of date or missing important context.',
  UNVERIFIED: 'The retrieved evidence does not cover or settle the claim.',
};

export default function Methodology() {
  return (
    <div className="container-page py-14">
      <div className="grid gap-12 lg:grid-cols-12">
        <header className="lg:col-span-4">
          <p className="label">Methodology</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight">How TruthLens reaches an assessment</h1>
          <p className="mt-4 text-ink-600">
            This page describes what happens to a submission, what the results mean and where the method falls short.
          </p>
        </header>

        <div className="space-y-10 lg:col-span-8">
          <Block n="01" title="What happens to a submission">
            <p>
              You can submit up to 5,000 characters of text, a link to a news article, or both. When a link is provided, the
              text of the article is retrieved so that it can be checked along with your submission.
            </p>
            <p>
              The claim is then searched against the live web. Up to eight distinct sources are collected as evidence. Results
              from the same website as a submitted link are treated as proof that the article exists, not as independent
              confirmation.
            </p>
            <p>
              An AI language model reads the submission together with this evidence and is instructed to judge only from what
              was retrieved. If the evidence does not cover the claim, the result is Unverified.
            </p>
          </Block>

          <Block n="02" title="What the report contains">
            <dl className="divide-y divide-ink-200 border-y border-ink-200 bg-white">
              {Object.entries(VERDICTS).map(([key, v]) => (
                <div key={key} className="grid gap-1 px-4 py-3.5 sm:grid-cols-[10rem_1fr] sm:gap-6">
                  <dt className="flex items-center gap-2.5 text-sm font-semibold text-ink-900">
                    <span className={`h-2.5 w-2.5 ${v.swatch}`} /> {v.label}
                  </dt>
                  <dd className="text-sm text-ink-600">{VERDICT_TEXT[key]}</dd>
                </div>
              ))}
            </dl>
            <p>
              <strong className="font-semibold text-ink-900">Credibility score.</strong> A number from 0 to 100, where 0 means
              the claim is almost certainly false and 100 means it is almost certainly true. For Unverified results the score
              is kept between 35 and 65, because the evidence does not point either way.
            </p>
            <p>
              <strong className="font-semibold text-ink-900">Confidence.</strong> How sure the model is of its own verdict.
              When little evidence is found, confidence is limited accordingly.
            </p>
            <p>
              <strong className="font-semibold text-ink-900">Source stance.</strong> Each source is marked as supporting,
              contradicting or related to the claim.
            </p>
            <p>
              <strong className="font-semibold text-ink-900">Content signals.</strong> The tone of the submitted text
              (neutral, emotional, sensational or promotional) and up to four red flags found in the text itself.
            </p>
          </Block>

          <Block n="03" title="Limitations">
            <ul className="list-disc space-y-2 pl-5">
              <li>Assessments are produced automatically. There is no human review, and the AI model can make mistakes.</li>
              <li>The result is only as good as the sources that were retrieved. Search results can be incomplete, outdated or biased.</li>
              <li>Opinions, predictions, satire and personal experiences cannot be verified as true or false.</li>
              <li>Very recent events may not yet be covered by reliable sources and will often be marked Unverified.</li>
              <li>A score is an indication, not a measurement. Treat it as a starting point for your own checking.</li>
            </ul>
            <p>For anything important, read the listed sources and confirm the claim with primary sources.</p>
          </Block>

          <Block n="04" title="Your data">
            <p>
              Signing in with Google gives TruthLens your name, email address and profile photo. For each verification, the
              text or link you submit and the resulting report are saved to your history. You can delete any saved assessment
              from the History page.
            </p>
          </Block>
        </div>
      </div>
    </div>
  );
}