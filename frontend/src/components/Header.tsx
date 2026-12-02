import { useId } from 'react';
import type { ReactNode } from 'react';
import './Header.css';

interface HeaderProps {
  codes: string[];
  currentIndex: number;
  onPrev: () => void;
  onNext: () => void;
  tier: 'major' | 'field' | 'code';
  // Extra controls pinned inside the bar without shifting the centered arrows
  children?: ReactNode;
  // Id of extra text read after the current value, e.g. the credits a requirement needs
  describedById?: string;
}

// What each bar picks, for screen readers ("Next major", "Requirement" group, ...)
const TIER_NAMES: Record<HeaderProps['tier'], string> = {
  major: 'major',
  field: 'requirement',
  code: 'subject',
};

export function Header({ codes, currentIndex, onPrev, onNext, tier, children, describedById }: HeaderProps) {
    const code = codes[currentIndex];
    const tierName = TIER_NAMES[tier];
    const labelId = useId();
    const describedBy = describedById ? `${labelId} ${describedById}` : labelId;

  return (
    // A labelled group rather than <header>: three <header>s outside <main> became three
    // "banner" landmarks. NVDA announces the group name when focus moves into the bar.
    <div
      role='group'
      aria-label={tierName.charAt(0).toUpperCase() + tierName.slice(1)}
      className={`header-bar header-bar--${tier} flex items-center justify-center`}
    >
      {children}
      {/* Focus mode only speaks focused elements, so the current value is attached to both
          arrows as their description: "Next major, button, Arts & Sciences ...". */}
      <button
        onClick={onPrev}
        disabled={currentIndex === 0}
        aria-label={`Previous ${tierName}`}
        aria-describedby={describedBy}
        className='header-arrow'
      >
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* Polite live region: pressing an arrow keeps focus on it, so announce the new value */}
      <span id={labelId} className='header-label' title={code} aria-live='polite'>
        {code}
      </span>

      <button
        onClick={onNext}
        disabled={currentIndex >= codes.length - 1}
        aria-label={`Next ${tierName}`}
        aria-describedby={describedBy}
        className='header-arrow'
      >
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <path d="m7.5 4.5 5.5 5.5-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
