// Ultra-minimal architectural top bar: crisp geometric mark + Gonzalo Ferrero on the left, direct links to
// Work, HDMI, Venus, HiFi, Notes, (Log), CV on the right. Inherits its ground's tokens (white everywhere, obsidian on 404).
import { useSite } from '../site.tsx';

export type Current = 'home' | 'notes' | 'work-index' | 'work-case' | 'log' | 'cv' | 'other';

const directCases = new Set(['hdmi-dvi-transmitter', 'venus-rover', 'hifi-player']);

export function SiteHeader({ current, slug, entry = false, hasLog }: {
  current: Current;
  /** Active case-study slug when current === 'work-case', so HDMI / Venus / HiFi mark themselves as current. */
  slug?: string;
  /** A log entry (aria-current="true" on Log) rather than the log index ("page"). */
  entry?: boolean;
  /** Log is linked once an entry is published. */
  hasLog: boolean;
}) {
  const P = useSite().root;
  const workBase = current === 'work-case' ? '' : `${P}work/`;
  const workHref = `${workBase}index.html`;
  const page = (is: boolean) => (is ? 'page' : undefined);
  const workCurrent = current === 'work-index' ? 'page' : (current === 'work-case' && !directCases.has(slug ?? '') ? 'true' : undefined);
  return (
    <header className="head">
      <div className="head__inner">
        <a className="head__brand" href={`${P}index.html`} aria-current={page(current === 'home')}>
          <svg className="brand__mark" viewBox="0 0 20 20" aria-hidden="true">
            <rect x="1.25" y="1.25" width="17.5" height="17.5" />
            <line x1="1.25" y1="10" x2="18.75" y2="10" />
            <path d="M4.2 13.8 C7 6.2, 13 6.2, 15.8 13.8" />
          </svg>
          <span>Gonzalo Ferrero</span>
        </a>
        <nav className="head__nav" aria-label="Site">
          <a href={workHref} aria-current={workCurrent}>Work</a>
          <a href={`${workBase}hdmi-dvi-transmitter.html`} aria-current={page(slug === 'hdmi-dvi-transmitter')}>HDMI</a>
          <a href={`${workBase}venus-rover.html`} aria-current={page(slug === 'venus-rover')}>Venus</a>
          <a href={`${workBase}hifi-player.html`} aria-current={page(slug === 'hifi-player')}>HiFi</a>
          <a href={`${P}notes.html`} aria-current={page(current === 'notes')}>Notes</a>
          {hasLog && <a href={`${P}log/index.html`} aria-current={current === 'log' ? (entry ? 'true' : 'page') : undefined}>Log</a>}
          <a href={`${P}cv.html`} aria-current={page(current === 'cv')}>CV</a>
        </nav>
      </div>
    </header>
  );
}
