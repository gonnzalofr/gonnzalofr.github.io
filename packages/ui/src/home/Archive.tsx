// Home: everything smaller, as a numbered index. One hairline row each, which opens its paragraph on the work index.
import type { ReactNode } from 'react';
import { Page } from '../layout/Page.tsx';
import { Kicker } from '../text/Voice.tsx';

export function Archive({ id, kicker, title, range, items, note }: {
  id: string;
  kicker: ReactNode;
  title: string;
  /** "01 – 06" */
  range: ReactNode;
  items: { href: string; no: string; name: ReactNode; tags: ReactNode; line: ReactNode }[];
  /** One more thing, in a sentence: not a build of its own. */
  note: { label: ReactNode; when: ReactNode; text: ReactNode };
}) {
  return (
    <Page hook="archive" id={id} labelledBy={`${id}-h`}>
      <div className="archive__head col-full">
        <div><Kicker>{kicker}</Kicker><h2 id={`${id}-h`}>{title}</h2></div>
        <p className="kicker" aria-hidden="true">{range}</p>
      </div>
      <ol className="archive__list col-full">
        {items.map((b) => (
          <li className="archive__row" key={b.href}>
            <span className="kicker" aria-hidden="true">{b.no}</span>
            <h3 className="archive__name"><a href={b.href}>{b.name}</a></h3>
            <span className="kicker">{b.tags}</span>
            <p>{b.line}</p>
          </li>
        ))}
      </ol>
      <div className="archive__row archive__note col-full">
        <span />
        <p className="archive__name">{note.label}</p>
        <span className="kicker">{note.when}</span>
        <p>{note.text}</p>
      </div>
    </Page>
  );
}
