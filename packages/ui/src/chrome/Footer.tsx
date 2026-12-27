// Contact: the footer of every page, back on obsidian. The confirmed internship line (`contact`) appears here, once per page.
import type { ReactNode } from 'react';
import { openingGround } from '@portfolio/tokens';
import { HorizonBand } from '../layout/HorizonBand.tsx';
import { Page } from '../layout/Page.tsx';
import { Actions, Arrow, Button } from '../text/Button.tsx';
import { Facts, type Labeled } from '../text/Lists.tsx';
import { Kicker } from '../text/Voice.tsx';
import { useSite } from '../site.tsx';

export function Footer({ name, contact, email, cv, links, facts, colophon, horizon = true }: {
  name: ReactNode;
  contact: ReactNode;
  email: string;
  /** The CV: a path from the site root. */
  cv: { path: string; label: string };
  links: { href: string; label: string }[];
  facts: Labeled[];
  colophon: { year: string; name: string; city: string; revised: string };
  /** The horizon the footer sinks under; false on a page that is already on obsidian. */
  horizon?: boolean;
}) {
  const P = useSite().root;
  return (
    <footer className="foot" id="contact">
      {horizon && <HorizonBand size="foot" />}
      <div data-ground={openingGround}>
        <Page as="div" hook="foot__in">
          <div className="foot__text">
            <Kicker>Contact</Kicker>
            <h2>{name}</h2>
            <p>{contact}</p>
            <Actions>
              <Button solid href={`mailto:${email}`}>{email}</Button>
              <Button href={`${P}${cv.path}`}>{cv.label}</Button>
              {links.map((l) => <Button key={l.href} href={l.href} rel="noopener">{l.label} <Arrow to="out" /></Button>)}
            </Actions>
          </div>
          <Facts items={facts} />
          <p className="foot__end col-full"><span>{`© ${colophon.year} ${colophon.name} · ${colophon.city}`}</span><span>{`Last revised ${colophon.revised}`}</span></p>
        </Page>
      </div>
    </footer>
  );
}
