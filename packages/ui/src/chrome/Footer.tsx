// Calm Swiss gallery footer: profile & contact on the left, structured TU/e & availability facts on the right.
import { Fragment, type ReactNode } from 'react';
import { SpecLedger } from '../home/HomeGallery.tsx';
import { useSite } from '../site.tsx';
import type { Labeled } from '../text/Lists.tsx';

export function Footer({ contact, email, cv, links, study, facts, colophon }: {
  contact: ReactNode;
  email: string;
  /** The CV PDF: a path from the site root. */
  cv: { path: string; label: string };
  links: { href: string; label: string }[];
  study: ReactNode;
  facts?: Labeled[];
  colophon: { year: string; name: string; city: string; revised: string };
}) {
  const P = useSite().root;
  const ledger: Labeled[] = [
    { label: 'Study', value: study },
    ...(facts ?? []),
    { label: 'CV', value: <a href={`${P}${cv.path}`}>{cv.label}</a> },
    { label: 'Links', value: links.map((l, i) => <Fragment key={l.href}>{i > 0 && ' · '}<a href={l.href} rel="noopener">{l.label}</a></Fragment>) },
  ];
  return (
    <footer className="foot" id="contact">
      <div className="wrap">
        <div className="foot__grid">
          <div>
            <p className="kicker foot__kicker">Profile &amp; Contact</p>
            <h2 className="foot__h">{colophon.name}</h2>
            <p className="foot__lead">{contact}</p>
            <div className="foot__actions">
              <a className="btn-solid btn-sm" href={`mailto:${email}`}>{email}</a>
              <a className="btn-outline btn-sm" href={`${P}cv.html`}>Studio CV</a>
              <a className="btn-outline btn-outline--quiet btn-sm" href={`${P}${cv.path}`}>A4 PDF</a>
              {links.map((l) => (
                <a className="btn-outline btn-outline--quiet btn-sm" key={l.href} href={l.href} rel="noopener">
                  {l.label.includes('github') ? 'GitHub' : l.label.includes('linkedin') ? 'LinkedIn' : l.label}
                </a>
              ))}
            </div>
          </div>
          <SpecLedger items={ledger} />
        </div>
        <p className="foot__colophon">
          <span>{`© ${colophon.year} ${colophon.name} · ${colophon.city}`}</span>
          <span>{`Last revised ${colophon.revised}`}</span>
        </p>
      </div>
    </footer>
  );
}
