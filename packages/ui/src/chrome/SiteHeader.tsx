// The bar across the top of every page: the horizon mark and the name, then the site's few links. It stays where it is and
// scrolls away. Every href is relative to the page (the 404's are absolute: see Site.root).
import type { Ground } from '@portfolio/tokens';
import { useSite } from '../site.tsx';

export type Current = 'home' | 'notes' | 'work-index' | 'work-case' | 'log' | 'cv' | 'other';

/** A case study with a link of its own. `path` is from the site root. */
export interface CaseLink { label: string; path: string; current?: boolean }

/** The horizon, and a disc standing on it: the favicon, as a line drawing. */
const Mark = () => <svg className="brand__mark" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.5" /><path d="M1 12H23M7.5 16H16.5" /></svg>;

export function SiteHeader({ ground, current, cases, entry = false, hasLog }: {
  /** The ground the page opens on. */
  ground: Ground;
  current: Current;
  cases: CaseLink[];
  /** A log entry (aria-current="true" on Log) rather than the log index ("page"). */
  entry?: boolean;
  /** Log is linked once an entry is published. */
  hasLog: boolean;
}) {
  const P = useSite().root;
  // a case study without a link of its own is somewhere inside Work
  const inWork = current === 'work-case' && !cases.some((c) => c.current);
  const links: { label: string; path: string; at?: 'page' | 'true' | false }[] = [
    { label: 'Work', path: 'work/index.html', at: inWork ? 'true' : current === 'work-index' && 'page' },
    ...cases.map((c) => ({ label: c.label, path: c.path, at: c.current && ('page' as const) })),
    { label: 'Notes', path: 'notes.html', at: current === 'notes' && 'page' },
    ...(hasLog ? [{ label: 'Log', path: 'log/index.html', at: current === 'log' && (entry ? ('true' as const) : ('page' as const)) }] : []),
    { label: 'CV', path: 'cv.html', at: current === 'cv' && 'page' },
  ];
  return (
    <header className="head" data-ground={ground}>
      <a className="head__name" href={`${P}index.html`}><Mark />Gonzalo Ferrero</a>
      <nav className="head__nav" aria-label="Site">
        {links.map((l) => <a key={l.path} href={P + l.path} aria-current={l.at || undefined}>{l.label}</a>)}
      </nav>
    </header>
  );
}
