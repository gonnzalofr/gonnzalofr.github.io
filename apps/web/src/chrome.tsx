// The chrome every page shares, fed from @portfolio/content: the top bar and the quiet Swiss Contact footer.
import { SiteProvider, SiteHeader, Footer, Inline, type Current, type Site } from '@portfolio/ui';
import { person, fullName, views } from '@portfolio/content';

export function Header({ site, current, slug, entry, hasLog }: { site: Site; current: Current; slug?: string; entry?: boolean; hasLog: boolean }) {
  return <SiteProvider site={site}><SiteHeader current={current} slug={slug} entry={entry} hasLog={hasLog} /></SiteProvider>;
}

export function SiteFooter({ site }: { site: Site }) {
  return (
    <SiteProvider site={site}>
      <Footer
        contact={<Inline html={person.contact} />}
        email={person.email}
        cv={person.cvPdf}
        links={person.links}
        study={<Inline html={views.footerStudy} />}
        facts={person.facts.map((f) => ({ label: f.label, value: <Inline html={f.value} /> }))}
        colophon={{ year: person.revised.slice(0, 4), name: fullName, city: person.city, revised: views.revised }}
      />
    </SiteProvider>
  );
}
