
export const VERDICTS = {
  TRUE: {
    label: 'Likely true',
    text: 'text-verdict-true',
    bar: 'bg-verdict-true',
    edge: 'border-verdict-true',
    swatch: 'bg-verdict-true',
    tag: 'border-verdict-true/30 bg-verdict-true-tint text-verdict-true',
  },
  FALSE: {
    label: 'Likely false',
    text: 'text-verdict-false',
    bar: 'bg-verdict-false',
    edge: 'border-verdict-false',
    swatch: 'bg-verdict-false',
    tag: 'border-verdict-false/30 bg-verdict-false-tint text-verdict-false',
  },
  MISLEADING: {
    label: 'Misleading',
    text: 'text-verdict-mixed',
    bar: 'bg-verdict-mixed',
    edge: 'border-verdict-mixed',
    swatch: 'bg-verdict-mixed',
    tag: 'border-verdict-mixed/30 bg-verdict-mixed-tint text-verdict-mixed',
  },
  UNVERIFIED: {
    label: 'Unverified',
    text: 'text-verdict-unknown',
    bar: 'bg-verdict-unknown',
    edge: 'border-verdict-unknown',
    swatch: 'bg-verdict-unknown',
    tag: 'border-verdict-unknown/30 bg-verdict-unknown-tint text-verdict-unknown',
  },
};

export const verdictOf = (v) => VERDICTS[v] || VERDICTS.UNVERIFIED;

export const STANCES = {
  supports: { label: 'Supports', cls: 'border-verdict-true/30 bg-verdict-true-tint text-verdict-true' },
  contradicts: { label: 'Contradicts', cls: 'border-verdict-false/30 bg-verdict-false-tint text-verdict-false' },
  neutral: { label: 'Related', cls: 'border-ink-200 bg-ink-50 text-ink-600' },
};