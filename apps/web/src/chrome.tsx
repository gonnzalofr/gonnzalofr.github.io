// The chrome every page shares, fed from @portfolio/content: the header and the Contact footer. Document.astro renders
// both around the page.
import type { Ground } from '@portfolio/tokens';
import { SiteProvider, SiteHeader, Footer, Inline, Name, type Current, type Site } from '@portfolio/ui';
import { person, fullName, projects, views } from '@portfolio/content';

export function Header({ site, ground, current, slug, entry, hasLog }: { site: Site; ground: Ground; current: Current; slug?: string; entry?: boolean; hasLog: boolean }) {
  const cases = projects.flatMap((p) => (p.nav ? [{ label: p.nav, path: `work/${p.slug}.html`, current: p.slug === slug }] : []));
  return <SiteProvider site={site}><SiteHeader ground={ground} current={current} cases={cases} entry={entry} hasLog={hasLog} /></SiteProvider>;
}

/** `full`: every fact in the ledger, on the home page. The other pages keep to what a reader there may still need. */
export function SiteFooter({ site, full, horizon }: { site: Site; full: boolean; horizon: boolean }) {
  const short = ['Study', 'Now', 'Work auth'];
  const facts = views.introFacts().filter((f) => full || short.includes(f.label));
  return (
    <SiteProvider site={site}>
      <Footer
        name={<Name {...person.name} />}
        contact={<Inline html={person.contact} />}
        email={person.email}
        cv={{ path: 'cv.html', label: 'CV' }}
        links={person.links.map((l) => ({ href: l.href, label: l.name }))}
        facts={facts.map((f) => ({ label: f.label, value: <Inline html={f.value} /> }))}
        colophon={{ year: person.revised.slice(0, 4), name: fullName, city: person.city, revised: views.revised }}
        horizon={horizon}
      />
    </SiteProvider>
  );
}
