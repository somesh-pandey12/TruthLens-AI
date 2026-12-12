import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';

export default function Footer() {
  return (
    <footer className="mt-24 bg-ink-900 text-ink-300">
      <div className="container-page grid gap-10 py-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-400">
            Claim verification against live web sources. Each assessment is produced automatically and is meant to support,
            not replace, your own judgement.
          </p>
        </div>

        <nav className="md:col-span-3 md:col-start-7" aria-label="Footer">
          <p className="label !text-ink-500">Product</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/" className="hover:text-white">Verify a claim</Link></li>
            <li><Link to="/history" className="hover:text-white">History</Link></li>
            <li><Link to="/methodology" className="hover:text-white">Methodology</Link></li>
          </ul>
        </nav>

        <div className="md:col-span-3">
          <p className="label !text-ink-500">Notice</p>
          <p className="mt-3 text-sm leading-relaxed text-ink-400">
            Automated assessments can be wrong. Always confirm important claims with primary sources.
          </p>
        </div>
      </div>
      <div className="border-t border-ink-700">
        <div className="container-page py-5 text-xs text-ink-500">© {new Date().getFullYear()} TruthLens</div>
      </div>
    </footer>
  );
}