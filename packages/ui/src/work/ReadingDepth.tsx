// CSS-only zero-JS reading-depth switcher (Short | Full) for case studies.
// Selecting "Short" hides `.depth-full` detail blocks and reveals `.depth-banner` using pure CSS `:has()`,
// working natively with JavaScript completely disabled. `site.js` optionally syncs `?depth=short`.
import type { ReactNode } from 'react';

export function ReadingDepth({ id = 'depth' }: { id?: string }) {
  return (
    <fieldset className="depth-ctrl col-full">
      <legend className="vh">Case study reading depth</legend>
      <span className="depth-ctrl__label" aria-hidden="true">Reading depth</span>
      <div className="depth-ctrl__seg">
        <input className="vh" type="radio" name={id} id={`${id}-short`} value="short" />
        <label htmlFor={`${id}-short`}>Short</label>
        <input className="vh" type="radio" name={id} id={`${id}-full`} value="full" defaultChecked />
        <label htmlFor={`${id}-full`}>Full</label>
      </div>
    </fieldset>
  );
}

/** Notice shown automatically in Short mode; clicking its label switches back to Full with zero JavaScript. */
export function DepthBanner({ summary, id = 'depth' }: { summary: string; id?: string }) {
  return (
    <div className="depth-banner col-full">
      <span>{summary}</span>
      <label className="depth-banner__btn" htmlFor={`${id}-full`}>Switch to Full</label>
    </div>
  );
}

/** Marks deeper narrative blocks hidden when the reader chooses Short mode. */
export function DepthFull({ children }: { children: ReactNode }) {
  return <div className="depth-full col-full">{children}</div>;
}
